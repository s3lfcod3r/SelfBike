package de.selfcoder.selfbike

import android.app.Activity
import android.app.AlertDialog
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.usb.UsbConstants
import android.hardware.usb.UsbDevice
import android.hardware.usb.UsbDeviceConnection
import android.hardware.usb.UsbEndpoint
import android.hardware.usb.UsbInterface
import android.hardware.usb.UsbManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executors

/**
 * Native USB-Brücke für die SelfBike-Webseite.
 * - WebUSB-Teil: Bosch Smart System (Bedieneinheit als Vendor-Gerät, Control- + Bulk-Transfers).
 * - WebHID-Teil: Bosch BES2 (Kiox/Nyon/Intuvia als HID-Gerät, 64-Byte-Reports über Interrupt-Endpunkte).
 * Nur Geräte mit Bosch-Kennung (VID 0x108C) sind erreichbar. Was gesendet wird, entscheidet weiter
 * die Webseite (dort liegen die Schreibsperren); die App reicht nur durch.
 */
class UsbBridge(private val activity: Activity, private val emit: (String) -> Unit) {

    companion object {
        const val BOSCH_VID = 0x108C
        private const val ACTION_PERMISSION = "de.selfcoder.selfbike.USB_PERMISSION"
        private const val TIMEOUT_MS = 3000
        private const val MAX_CHUNK = 16384
    }

    private val usb = activity.getSystemService(Context.USB_SERVICE) as UsbManager
    private val main = Handler(Looper.getMainLooper())
    private val io = Executors.newSingleThreadExecutor()

    private class Open(val device: UsbDevice, val conn: UsbDeviceConnection) {
        val claimed = mutableMapOf<Int, UsbInterface>()
        // HID
        var hidIface: UsbInterface? = null
        var hidIn: UsbEndpoint? = null
        var hidOut: UsbEndpoint? = null
        @Volatile var reading = false
        var reader: Thread? = null
    }
    private val open = mutableMapOf<String, Open>()
    private val pendingPermission = mutableMapOf<String, (Boolean) -> Unit>()

    private val receiver = object : BroadcastReceiver() {
        override fun onReceive(ctx: Context, intent: Intent) {
            val dev = deviceExtra(intent) ?: return
            when (intent.action) {
                ACTION_PERMISSION -> {
                    val ok = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false) || usb.hasPermission(dev)
                    pendingPermission.remove(dev.deviceName)?.invoke(ok)
                }
                UsbManager.ACTION_USB_DEVICE_DETACHED -> {
                    if (dev.vendorId != BOSCH_VID) return
                    io.execute { closeDevice(dev.deviceName) }
                    emit(JSONObject().put("event", "disconnect").put("key", dev.deviceName).toString())
                }
            }
        }
    }

    fun start() {
        val f = IntentFilter().apply { addAction(ACTION_PERMISSION); addAction(UsbManager.ACTION_USB_DEVICE_DETACHED) }
        if (Build.VERSION.SDK_INT >= 33) activity.registerReceiver(receiver, f, Context.RECEIVER_NOT_EXPORTED)
        else @Suppress("UnspecifiedRegisterReceiverFlag") activity.registerReceiver(receiver, f)
    }

    fun stop() {
        try { activity.unregisterReceiver(receiver) } catch (_: Exception) { }
        io.execute { open.keys.toList().forEach { closeDevice(it) } }
    }

    @Suppress("DEPRECATION")
    private fun deviceExtra(i: Intent): UsbDevice? =
        if (Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(UsbManager.EXTRA_DEVICE, UsbDevice::class.java)
        else i.getParcelableExtra(UsbManager.EXTRA_DEVICE)

    // ---------------- Einstieg: eine Anfrage der Webseite ----------------
    fun handle(msg: JSONObject, reply: (String) -> Unit) {
        val id = msg.optInt("id")
        val ok: (Any?) -> Unit = { r -> main.post { reply(JSONObject().put("id", id).put("ok", true).put("result", r ?: JSONObject.NULL).toString()) } }
        val fail: (String, String) -> Unit = { m, n -> main.post { reply(JSONObject().put("id", id).put("ok", false).put("error", m).put("errorName", n).toString()) } }
        try {
            when (msg.getString("op")) {
                "usb.request" -> choose(msg.optJSONArray("filters"), hid = false) { d ->
                    if (d == null) ok(null) else withPermission(d) { g -> if (g) ok(info(d)) else fail("USB-Zugriff nicht erlaubt", "SecurityError") }
                }
                "hid.request" -> choose(msg.optJSONArray("filters"), hid = true) { d ->
                    if (d == null) ok(JSONArray()) else withPermission(d) { g -> if (g) ok(JSONArray().put(info(d))) else ok(JSONArray()) }
                }
                "usb.getDevices" -> ok(JSONArray().apply { boschDevices(false).filter { usb.hasPermission(it) }.forEach { put(info(it)) } })
                "hid.getDevices" -> ok(JSONArray().apply { boschDevices(true).filter { usb.hasPermission(it) }.forEach { put(info(it)) } })
                else -> io.execute {
                    try { ok(work(msg)) } catch (e: Exception) { fail(e.message ?: "USB-Fehler", "NetworkError") }
                }
            }
        } catch (e: Exception) {
            fail(e.message ?: "Fehler", "NetworkError")
        }
    }

    // ---------------- Geräte finden und auswählen ----------------
    private fun hasHid(d: UsbDevice) = (0 until d.interfaceCount).any { d.getInterface(it).interfaceClass == UsbConstants.USB_CLASS_HID }

    private fun boschDevices(hid: Boolean) = usb.deviceList.values.filter { it.vendorId == BOSCH_VID && hasHid(it) == hid }

    private fun matches(d: UsbDevice, filters: JSONArray?): Boolean {
        if (d.vendorId != BOSCH_VID) return false
        if (filters == null || filters.length() == 0) return true
        for (i in 0 until filters.length()) {
            val f = filters.optJSONObject(i) ?: continue
            if (f.has("vendorId") && f.optInt("vendorId") != d.vendorId) continue
            if (f.has("productId") && f.optInt("productId") != d.productId) continue
            return true
        }
        return false
    }

    private fun choose(filters: JSONArray?, hid: Boolean, done: (UsbDevice?) -> Unit) {
        val list = boschDevices(hid).filter { matches(it, filters) }
        main.post {
            when (list.size) {
                0 -> {
                    AlertDialog.Builder(activity)
                        .setTitle("Kein Bosch-Gerät gefunden")
                        .setMessage("Bitte das Rad einschalten und das USB-Kabel (OTG) am Handy und am Display/an der Bedieneinheit einstecken.")
                        .setPositiveButton("OK") { _, _ -> done(null) }
                        .setOnCancelListener { done(null) }
                        .show()
                }
                1 -> done(list[0])
                else -> {
                    val names = list.map { (it.productName ?: "Bosch") + " · PID 0x" + Integer.toHexString(it.productId) }.toTypedArray()
                    AlertDialog.Builder(activity)
                        .setTitle("Gerät auswählen")
                        .setItems(names) { _, w -> done(list[w]) }
                        .setOnCancelListener { done(null) }
                        .show()
                }
            }
        }
    }

    private fun withPermission(d: UsbDevice, done: (Boolean) -> Unit) {
        if (usb.hasPermission(d)) { done(true); return }
        pendingPermission[d.deviceName] = done
        val flags = if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0
        val pi = PendingIntent.getBroadcast(activity, 0, Intent(ACTION_PERMISSION).setPackage(activity.packageName), flags)
        usb.requestPermission(d, pi)
    }

    private fun info(d: UsbDevice): JSONObject = JSONObject()
        .put("key", d.deviceName)
        .put("vendorId", d.vendorId)
        .put("productId", d.productId)
        .put("productName", d.productName ?: "")
        .put("manufacturerName", d.manufacturerName ?: "")
        .put("serialNumber", "") // bewusst leer: SelfBike braucht sie nicht, Seriennummern bleiben privat
        .put("configurations", JSONArray().apply { for (i in 0 until d.configurationCount) put(d.getConfiguration(i).id) })

    // ---------------- USB-Arbeit (läuft auf dem IO-Thread) ----------------
    private fun dev(msg: JSONObject): Open = open[msg.getString("key")] ?: throw IllegalStateException("Gerät nicht geöffnet")

    private fun work(msg: JSONObject): Any? {
        val op = msg.getString("op")
        return when (op) {
            "usb.open", "hid.open" -> {
                val key = msg.getString("key")
                if (open.containsKey(key)) return JSONObject().put("configuration", 1)
                val d = usb.deviceList[key] ?: throw IllegalStateException("Gerät nicht mehr verbunden")
                if (d.vendorId != BOSCH_VID) throw SecurityException("Nur Bosch-Geräte")
                if (!usb.hasPermission(d)) throw SecurityException("USB-Zugriff nicht erlaubt")
                val c = usb.openDevice(d) ?: throw IllegalStateException("Gerät lässt sich nicht öffnen")
                val o = Open(d, c)
                open[key] = o
                if (op == "hid.open") openHid(key, o)
                JSONObject().put("configuration", 1)
            }
            "usb.close", "hid.close" -> { closeDevice(msg.getString("key")); null }
            "usb.selectConfiguration" -> {
                val o = dev(msg); val v = msg.getInt("value")
                for (i in 0 until o.device.configurationCount) {
                    val cfg = o.device.getConfiguration(i)
                    if (cfg.id == v) { o.conn.setConfiguration(cfg); break }
                }
                null
            }
            "usb.claimInterface" -> {
                val o = dev(msg); val n = msg.getInt("iface")
                val itf = (0 until o.device.interfaceCount).map { o.device.getInterface(it) }.firstOrNull { it.id == n }
                    ?: throw IllegalStateException("Schnittstelle $n fehlt")
                if (!o.conn.claimInterface(itf, true)) throw IllegalStateException("Schnittstelle $n belegt")
                o.claimed[n] = itf
                null
            }
            "usb.releaseInterface" -> {
                val o = dev(msg); val n = msg.getInt("iface")
                o.claimed.remove(n)?.let { o.conn.releaseInterface(it) }
                null
            }
            "usb.controlIn" -> {
                val o = dev(msg); val s = msg.getJSONObject("setup"); val len = msg.getInt("length")
                val buf = ByteArray(len)
                val n = o.conn.controlTransfer(reqType(s, true), s.getInt("request"), s.optInt("value"), s.optInt("index"), buf, len, TIMEOUT_MS)
                if (n < 0) JSONObject().put("status", "stall").put("data", "")
                else JSONObject().put("status", "ok").put("data", b64(buf, n))
            }
            "usb.controlOut" -> {
                val o = dev(msg); val s = msg.getJSONObject("setup"); val data = unb64(msg.optString("data"))
                val n = o.conn.controlTransfer(reqType(s, false), s.getInt("request"), s.optInt("value"), s.optInt("index"), data, data.size, TIMEOUT_MS)
                if (n < 0) JSONObject().put("status", "stall").put("bytesWritten", 0)
                else JSONObject().put("status", "ok").put("bytesWritten", n)
            }
            "usb.transferIn" -> {
                val o = dev(msg); val ep = endpoint(o, msg.getInt("ep"), UsbConstants.USB_DIR_IN)
                val want = msg.getInt("length"); val out = ByteArray(want); var got = 0
                while (got < want) {
                    val chunk = minOf(MAX_CHUNK, want - got)
                    val tmp = ByteArray(chunk)
                    val n = o.conn.bulkTransfer(ep, tmp, chunk, TIMEOUT_MS)
                    if (n < 0) { if (got == 0) return JSONObject().put("status", "stall").put("data", ""); break }
                    System.arraycopy(tmp, 0, out, got, n); got += n
                    if (n < chunk) break // kurzes Paket = Ende der Übertragung
                }
                JSONObject().put("status", "ok").put("data", b64(out, got))
            }
            "usb.transferOut" -> {
                val o = dev(msg); val ep = endpoint(o, msg.getInt("ep"), UsbConstants.USB_DIR_OUT)
                val data = unb64(msg.optString("data")); var sent = 0
                while (sent < data.size) {
                    val chunk = minOf(MAX_CHUNK, data.size - sent)
                    val n = o.conn.bulkTransfer(ep, data, sent, chunk, TIMEOUT_MS)
                    if (n < 0) break
                    sent += n
                }
                JSONObject().put("status", if (sent == data.size) "ok" else "stall").put("bytesWritten", sent)
            }
            "hid.send" -> {
                val o = dev(msg); val reportId = msg.optInt("reportId"); val payload = unb64(msg.optString("data"))
                val data = if (reportId != 0) byteArrayOf(reportId.toByte()) + payload else payload
                val outEp = o.hidOut
                val n = if (outEp != null) {
                    o.conn.bulkTransfer(outEp, data, data.size, TIMEOUT_MS)
                } else {
                    // Kein OUT-Endpunkt: Report über HID SET_REPORT (Output-Report) schicken
                    o.conn.controlTransfer(0x21, 0x09, (0x02 shl 8) or reportId, o.hidIface?.id ?: 0, data, data.size, TIMEOUT_MS)
                }
                if (n < 0) throw IllegalStateException("Senden an das Display fehlgeschlagen")
                null
            }
            else -> throw IllegalArgumentException("Unbekannter Befehl $op")
        }
    }

    private fun reqType(s: JSONObject, dirIn: Boolean): Int {
        val type = when (s.optString("requestType")) { "class" -> 1; "vendor" -> 2; else -> 0 }
        val rcp = when (s.optString("recipient")) { "interface" -> 1; "endpoint" -> 2; "other" -> 3; else -> 0 }
        return (if (dirIn) 0x80 else 0) or (type shl 5) or rcp
    }

    private fun endpoint(o: Open, num: Int, dir: Int): UsbEndpoint {
        for (itf in o.claimed.values) for (i in 0 until itf.endpointCount) {
            val e = itf.getEndpoint(i)
            if (e.endpointNumber == num && e.direction == dir) return e
        }
        throw IllegalStateException("Endpunkt $num nicht gefunden (Schnittstelle nicht beansprucht?)")
    }

    // ---------------- HID (BES2) ----------------
    private fun openHid(key: String, o: Open) {
        val itf = (0 until o.device.interfaceCount).map { o.device.getInterface(it) }
            .firstOrNull { it.interfaceClass == UsbConstants.USB_CLASS_HID }
            ?: throw IllegalStateException("Keine HID-Schnittstelle")
        if (!o.conn.claimInterface(itf, true)) throw IllegalStateException("HID-Schnittstelle belegt")
        o.hidIface = itf
        for (i in 0 until itf.endpointCount) {
            val e = itf.getEndpoint(i)
            if (e.type != UsbConstants.USB_ENDPOINT_XFER_INT) continue
            if (e.direction == UsbConstants.USB_DIR_IN) o.hidIn = e else o.hidOut = e
        }
        val inEp = o.hidIn ?: throw IllegalStateException("Kein HID-Eingang")
        o.reading = true
        o.reader = Thread({
            val buf = ByteArray(maxOf(64, inEp.maxPacketSize))
            while (o.reading) {
                val n = try { o.conn.bulkTransfer(inEp, buf, buf.size, 500) } catch (_: Exception) { -1 }
                if (!o.reading) break
                if (n > 0) {
                    emit(JSONObject().put("event", "hid-input").put("key", key).put("reportId", 0).put("data", b64(buf, n)).toString())
                }
            }
        }, "SelfBike-HID").apply { isDaemon = true; start() }
    }

    private fun closeDevice(key: String) {
        val o = open.remove(key) ?: return
        o.reading = false
        try { o.reader?.join(800) } catch (_: Exception) { }
        o.hidIface?.let { try { o.conn.releaseInterface(it) } catch (_: Exception) { } }
        o.claimed.values.forEach { try { o.conn.releaseInterface(it) } catch (_: Exception) { } }
        try { o.conn.close() } catch (_: Exception) { }
    }

    private fun b64(buf: ByteArray, n: Int) = Base64.encodeToString(buf, 0, maxOf(0, n), Base64.NO_WRAP)
    private fun unb64(s: String): ByteArray = if (s.isEmpty()) ByteArray(0) else Base64.decode(s, Base64.DEFAULT)
}
