package android.print;

import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.webkit.WebView;

/**
 * Rendert eine fertig geladene WebView über den Android-Druck-Adapter in eine echte PDF-Datei –
 * ohne System-Druckdialog.
 *
 * Bewusst im Package android.print: Die Framework-Callbacks LayoutResultCallback/WriteResultCallback
 * haben einen paket-privaten Konstruktor, den weder Kotlin noch Java aus einem fremden Package ableiten
 * darf. Aus diesem Package heraus geht es (zur Laufzeit stellt das Framework den Konstruktor bereit).
 * Nur die öffentlichen Adapter-Methoden onLayout/onWrite/onFinish werden aufgerufen.
 */
public final class SbPdfPrint {

    public interface Done { void onResult(boolean ok); }

    private SbPdfPrint() {}

    public static void write(WebView view, final ParcelFileDescriptor pfd, String jobName, final Done done) {
        final PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(jobName);
        PrintAttributes attrs = new PrintAttributes.Builder()
                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                .setResolution(new PrintAttributes.Resolution("pdf", "pdf", 300, 300))
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .build();
        try {
            adapter.onLayout(null, attrs, new CancellationSignal(),
                    new PrintDocumentAdapter.LayoutResultCallback() {
                        @Override
                        public void onLayoutFinished(PrintDocumentInfo info, boolean changed) {
                            adapter.onWrite(new PageRange[]{PageRange.ALL_PAGES}, pfd, new CancellationSignal(),
                                    new PrintDocumentAdapter.WriteResultCallback() {
                                        @Override
                                        public void onWriteFinished(PageRange[] pages) {
                                            try { adapter.onFinish(); } catch (Exception ignored) {}
                                            done.onResult(true);
                                        }

                                        @Override
                                        public void onWriteFailed(CharSequence error) {
                                            try { adapter.onFinish(); } catch (Exception ignored) {}
                                            done.onResult(false);
                                        }
                                    });
                        }

                        @Override
                        public void onLayoutFailed(CharSequence error) {
                            try { adapter.onFinish(); } catch (Exception ignored) {}
                            done.onResult(false);
                        }
                    }, null);
        } catch (Exception e) {
            done.onResult(false);
        }
    }
}
