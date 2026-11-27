package de.selfcoder.selfbike

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.MediaStore
import android.util.Base64
import android.view.WindowManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebMessageCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject

class MainActivity : ComponentActivity() {

    companion object {
        /** Nur diese Seite bekommt die USB-Brücke. */
        private val ALLOWED_ORIGINS = setOf("https://bike.selfcoder.de")
        private const val SITE_HOST = "bike.selfcoder.de"
    }

    private lateinit var web: WebView
    private lateinit var bridge: UsbBridge
    private val main = Handler(Looper.getMainLooper())

    /** Antwortkanal zur Hauptseite (für Ereignisse wie HID-Daten oder „Kabel abgezogen"). */
    private var mainProxy: JavaScriptReplyProxy? = null

    private var printView: WebView? = null
    /** Offline-Schutz: schon einmal versucht, aus dem Cache zu laden (verhindert Endlosschleife). */
    private var triedCache = false
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var pendingSave: Pair<ByteArray, () -> Unit>? = null

    private val pickFile = registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        fileCallback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        fileCallback = null
    }

    // Android 8–9: Speicherort wählen lassen (dort gibt es den Downloads-Weg ohne Zusatzrecht nicht)
    private val createDoc = registerForActivityResult(ActivityResultContracts.CreateDocument("*/*")) { uri ->
        val p = pendingSave; pendingSave = null
        if (uri != null && p != null) {
            try { contentResolver.openOutputStream(uri)?.use { it.write(p.first) }; toast("Gespeichert") } catch (e: Exception) { toast("Speichern fehlgeschlagen") }
        }
        p?.second?.invoke()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Während Auslesen/Einstellen soll das Handy nicht in den Ruhezustand gehen
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        web = WebView(this)
        setContentView(web)
        web.setBackgroundColor(0xFF080C11.toInt())

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            mediaPlaybackRequiresUserGesture = true
            userAgentString = "$userAgentString SelfBikeApp/${BuildConfig.VERSION_NAME}"
            // Offline: Mit Netz frisch aus dem Netz laden (und dabei cachen), ohne Netz aus dem Cache.
            // Zusätzlich sorgt der Service Worker der Seite dafür, dass das Smart System offline läuft.
            cacheMode = if (isOnline()) WebSettings.LOAD_DEFAULT else WebSettings.LOAD_CACHE_ELSE_NETWORK
        }

        bridge = UsbBridge(this) { json -> main.post { mainProxy?.postMessage(json) } }
        bridge.start()

        if (!installBridge()) {
            AlertDialog.Builder(this)
                .setTitle("WebView zu alt")
                .setMessage("Bitte „Android System WebView“ und Chrome im Play Store aktualisieren. Ohne Update kann die App nicht per USB mit dem Rad sprechen.")
                .setPositiveButton("OK", null)
                .show()
        }

        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean {
                val u = req.url
                if ((u.scheme == "https" || u.scheme == "http") && u.host == SITE_HOST) return false
                if (u.scheme == "blob" || u.scheme == "data" || u.scheme == "about") return false
                openExternal(u)
                return true
            }

            override fun onPageFinished(view: WebView, url: String?) {
                // Erfolgreich geladen → für den nächsten Versuch zurücksetzen.
                if (url != null && url.startsWith(BuildConfig.START_URL)) triedCache = false
            }

            override fun onReceivedError(view: WebView, req: WebResourceRequest, err: WebResourceError) {
                // Nur die Hauptseite ohne Netz abfangen. Unterressourcen bedient der Service Worker/Cache.
                if (!req.isForMainFrame || req.url.host != SITE_HOST) return
                if (!triedCache) {
                    // Einmal gezielt aus dem Cache laden (auch veraltet), falls schon mal online geladen wurde.
                    triedCache = true
                    view.settings.cacheMode = WebSettings.LOAD_CACHE_ELSE_NETWORK
                    view.loadUrl(BuildConfig.START_URL)
                } else {
                    // Nichts im Cache (noch nie mit Netz geöffnet) → freundlicher Offline-Hinweis.
                    showOffline(view)
                }
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(view: WebView, cb: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = cb
                val type = params.acceptTypes?.firstOrNull { it.contains("/") } ?: "*/*"
                try { pickFile.launch(type) } catch (_: Exception) { fileCallback = null; return false }
                return true
            }
        }
        web.setDownloadListener { url, _, _, _, _ -> if (url.startsWith("http")) openExternal(Uri.parse(url)) }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() { if (web.canGoBack()) web.goBack() else finish() }
        })

        if (savedInstanceState != null) web.restoreState(savedInstanceState) else web.loadUrl(BuildConfig.START_URL)
    }

    /** Spielt sb-bridge.js vor jedem Seitenstart ein und öffnet den Nachrichtenkanal – nur für die eigene Seite. */
    private fun installBridge(): Boolean {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return false
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) return false
        WebViewCompat.addWebMessageListener(web, "SBNative", ALLOWED_ORIGINS) { _, message: WebMessageCompat, _, isMainFrame, reply ->
            if (isMainFrame) mainProxy = reply
            val text = message.data ?: return@addWebMessageListener
            val msg = try { JSONObject(text) } catch (_: Exception) { return@addWebMessageListener }
            when (msg.optString("op")) {
                "pdf", "print" -> { savePdf(msg.optString("html"), msg.optString("name", "SelfBike")); reply.postMessage(ok(msg)) }
                "save" -> saveFile(msg.optString("name"), msg.optString("mime"), msg.optString("data")) { reply.postMessage(ok(msg)) }
                else -> bridge.handle(msg) { r -> reply.postMessage(r) }
            }
        }
        val js = assets.open("sb-bridge.js").bufferedReader().use { it.readText() }
        WebViewCompat.addDocumentStartJavaScript(web, js, ALLOWED_ORIGINS)
        return true
    }

    private fun ok(msg: JSONObject) = JSONObject().put("id", msg.optInt("id")).put("ok", true).put("result", JSONObject.NULL).toString()

    // ---------------- PDF / Drucken ----------------
    private fun printHtml(html: String, name: String) {
        val wv = WebView(this)
        wv.settings.javaScriptEnabled = false
        wv.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String?) {
                // kurz warten, bis Schriften/Bilder gezeichnet sind (sonst leere Seiten)
                main.postDelayed({
                    val pm = getSystemService(Context.PRINT_SERVICE) as PrintManager
                    val job = name.ifBlank { "SelfBike" }
                    pm.print(job, view.createPrintDocumentAdapter(job),
                        PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build())
                    printView = null
                }, 500)
            }
        }
        printView = wv // Referenz halten, bis der Druckauftrag steht
        wv.loadDataWithBaseURL(BuildConfig.START_URL, html, "text/html", "utf-8", null)
    }

    // Bericht direkt als echte PDF nach Downloads/SelfBike schreiben – ohne System-Druckdialog.
    // So bekommt man eine lesbare Datei, die auch nach dem Abstecken noch da ist (wie das Support-Paket).
    private fun savePdf(html: String, rawName: String) {
        // Android 8–9: kein direkter Downloads-Weg → wie bisher den System-Druckdialog nutzen.
        if (Build.VERSION.SDK_INT < 29) { printHtml(html, rawName); return }
        val base = rawName.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "SelfBike" }
        val name = if (base.endsWith(".pdf", true)) base else "$base.pdf"
        val wv = WebView(this)
        wv.settings.javaScriptEnabled = false
        wv.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String?) {
                // kurz warten, bis Schriften/Bilder gezeichnet sind (sonst leere Seiten)
                main.postDelayed({ writePdf(view, name) }, 500)
            }
        }
        printView = wv // Referenz halten, bis die PDF geschrieben ist
        wv.loadDataWithBaseURL(BuildConfig.START_URL, html, "text/html", "utf-8", null)
    }

    private fun writePdf(view: WebView, name: String) {
        // MediaStore-Eintrag „ausstehend" anlegen, damit nichts Halbfertiges in der Galerie auftaucht.
        val values = ContentValues().apply {
            put(MediaStore.Downloads.DISPLAY_NAME, name)
            put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
            put(MediaStore.Downloads.RELATIVE_PATH, "Download/SelfBike")
            put(MediaStore.Downloads.IS_PENDING, 1)
        }
        val uri = try { contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) } catch (_: Exception) { null }
        val pfd = uri?.let { try { contentResolver.openFileDescriptor(it, "w") } catch (_: Exception) { null } }
        if (uri == null || pfd == null) {
            if (uri != null) try { contentResolver.delete(uri, null, null) } catch (_: Exception) {}
            toast("Speichern fehlgeschlagen"); printView = null; return
        }
        // Die eigentliche Druck-Adapter-Arbeit steckt in android.print.SbPdfPrint (Java) – weder Kotlin
        // noch Java dürfen die Framework-Callbacks aus einem fremden Package ableiten (paket-privater Konstruktor).
        android.print.SbPdfPrint.write(view, pfd, name.removeSuffix(".pdf")) { ok ->
            try { pfd.close() } catch (_: Exception) {}
            if (ok) {
                try { contentResolver.update(uri, ContentValues().apply { put(MediaStore.Downloads.IS_PENDING, 0) }, null, null) } catch (_: Exception) {}
                toast("Als PDF gespeichert in Downloads/SelfBike: $name")
            } else {
                try { contentResolver.delete(uri, null, null) } catch (_: Exception) {}
                toast("PDF konnte nicht erstellt werden")
            }
            printView = null
        }
    }

    // ---------------- Dateien speichern ----------------
    private fun saveFile(rawName: String, mime: String, data: String, done: () -> Unit) {
        val bytes = try { Base64.decode(data, Base64.DEFAULT) } catch (_: Exception) { ByteArray(0) }
        val name = rawName.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "SelfBike-Datei" }
        val type = mime.ifBlank { "application/octet-stream" }
        if (Build.VERSION.SDK_INT >= 29) {
            try {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, name)
                    put(MediaStore.Downloads.MIME_TYPE, type)
                    put(MediaStore.Downloads.RELATIVE_PATH, "Download/SelfBike")
                }
                val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: throw IllegalStateException("kein Speicherplatz")
                contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                toast("Gespeichert in Downloads/SelfBike: $name")
            } catch (e: Exception) {
                toast("Speichern fehlgeschlagen")
            }
            done()
        } else {
            pendingSave = bytes to done
            try { createDoc.launch(name) } catch (_: Exception) { pendingSave = null; done() }
        }
    }

    /** Ist gerade eine Internetverbindung da? */
    private fun isOnline(): Boolean {
        return try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            val net = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(net) ?: return false
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        } catch (_: Exception) { false }
    }

    /** Offline und noch nichts gespeichert: kurzer Hinweis mit „Erneut versuchen". */
    private fun showOffline(view: WebView) {
        val retry = BuildConfig.START_URL
        val html = """
            <!doctype html><html><head><meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
              html,body{margin:0;height:100%;background:#080C11;color:#e7eef2;
                font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
                display:flex;align-items:center;justify-content:center;text-align:center}
              .box{max-width:340px;padding:28px}
              h1{font-size:20px;margin:0 0 12px;color:#43d3ad}
              p{font-size:15px;line-height:1.55;color:#aab8c2;margin:0 0 20px}
              a{display:inline-block;padding:12px 20px;border-radius:999px;border:1px solid #2aa98c;
                color:#43d3ad;text-decoration:none;font-weight:700}
            </style></head><body><div class="box">
              <h1>Keine Verbindung</h1>
              <p>SelfBike muss einmal mit Internet geöffnet werden, damit es danach offline läuft.
                 Bitte verbinde dich kurz mit dem Internet.<br><br>
                 SelfBike needs to be opened once with internet so it can then work offline.
                 Please connect to the internet briefly.</p>
              <a href="$retry">Erneut versuchen · Retry</a>
            </div></body></html>
        """.trimIndent()
        view.loadDataWithBaseURL(BuildConfig.START_URL, html, "text/html", "utf-8", BuildConfig.START_URL)
    }

    private fun openExternal(u: Uri) {
        try { startActivity(Intent(Intent.ACTION_VIEW, u)) } catch (_: ActivityNotFoundException) { toast("Kein Programm zum Öffnen gefunden") }
    }

    private fun toast(t: String) = main.post { Toast.makeText(this, t, Toast.LENGTH_LONG).show() }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    override fun onDestroy() {
        bridge.stop()
        web.destroy()
        super.onDestroy()
    }
}
