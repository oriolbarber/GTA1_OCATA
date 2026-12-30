package cat.joccotxes.matriculafalsa;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** Mostra el joc, que va sencer a assets/joc, a pantalla completa. Només es connecta per al top 10. */
public class Joc extends Activity {
    // La partida es desa lligada a aquesta adreça: si es canvia, tothom la perd.
    private static final String AMFITRIO = "appassets.androidplatform.net";
    private static final String INICI = "https://" + AMFITRIO + "/joc/index.html";
    // Per sota d'aquesta versió, els menús del joc no es veuen bé (light-dark() del CSS).
    private static final int WEBVIEW_MINIM = 123;

    private WebView web;

    @Override
    protected void onCreate(Bundle estat) {
        super.onCreate(estat);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        creaWeb();
        avisaSiEsVell();
    }

    private void creaWeb() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x2a, 0x13, 0x58));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings a = web.getSettings();
        a.setJavaScriptEnabled(true);
        a.setDomStorageEnabled(true);
        a.setMediaPlaybackRequiresUserGesture(false);
        a.setUseWideViewPort(true);
        a.setSupportZoom(false);
        a.setTextZoom(100);
        a.setAllowFileAccess(false);
        a.setAllowContentAccess(false);
        web.setWebViewClient(new Client());
        web.addJavascriptInterface(new Pont(), "AppJoc");
        setContentView(web);
        // El WebView passa els botons del comandament a la Gamepad API només si té el focus
        web.requestFocus();
        web.loadUrl(INICI);
        pantallaCompleta();
    }

    @SuppressWarnings("deprecation")
    private void pantallaCompleta() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    private void avisaSiEsVell() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        if (p == null || p.versionName == null) return;
        try {
            if (Integer.parseInt(p.versionName.split("\\.")[0]) >= WEBVIEW_MINIM) return;
        } catch (NumberFormatException e) {
            return;
        }
        new AlertDialog.Builder(this)
                .setMessage("Aquest mòbil té una versió antiga d'«Android System WebView» i el joc es pot veure malament. Actualitza-la a Play Store.")
                .setPositiveButton("D'acord", null)
                .show();
    }

    @Override
    public void onWindowFocusChanged(boolean te) {
        super.onWindowFocusChanged(te);
        if (te) pantallaCompleta();
    }

    @Override
    protected void onPause() {
        // La pàgina rep visibilitychange i desa la partida
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** Enrere obre el menú o tanca el que hi hagi obert; a la portada, surt. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript(
                "(()=>{if(!window.joc||!joc.G.on)return 0;"
                        + "dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));return 1})()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String r) {
                        if (!"1".equals(r)) finish();
                    }
                });
    }

    private final class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            // El top 10 és l'única connexió: qualsevol altra adreça de fora rep un 404
            String amfitrio = r.getUrl().getHost();
            if ("https".equals(r.getUrl().getScheme())
                    && ("script.google.com".equals(amfitrio) || "script.googleusercontent.com".equals(amfitrio))) {
                return null;
            }
            String cami = r.getUrl().getPath();
            if (AMFITRIO.equals(r.getUrl().getHost()) && cami != null && cami.startsWith("/joc/")) {
                try {
                    // Dels fitxers repetits, a l'app només n'hi ha un (vegeu alleuger.py)
                    String igual = iguals().get(cami.substring(5));
                    return new WebResourceResponse(tipus(cami), "utf-8",
                            getAssets().open(igual == null ? cami.substring(1) : "joc/" + igual));
                } catch (IOException e) {
                    // no hi és: 404 a sota
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                    new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !AMFITRIO.equals(r.getUrl().getHost());
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Si el mòbil es queda sense memòria, torna a la portada en comptes de tancar-se
            web.destroy();
            creaWeb();
            return true;
        }

        private Map<String, String> iguals;

        private synchronized Map<String, String> iguals() {
            if (iguals == null) {
                iguals = new HashMap<>();
                try (BufferedReader l = new BufferedReader(
                        new InputStreamReader(getAssets().open("joc/iguals.txt"), StandardCharsets.UTF_8))) {
                    for (String s = l.readLine(); s != null; s = l.readLine()) {
                        String[] q = s.split("\t");
                        if (q.length == 2) iguals.put(q[0], q[1]);
                    }
                } catch (IOException e) {
                    // versió sencera, sense repetits trets
                }
            }
            return iguals;
        }

        private String tipus(String cami) {
            if (cami.endsWith(".html")) return "text/html";
            if (cami.endsWith(".js")) return "text/javascript";
            if (cami.endsWith(".jpg")) return "image/jpeg";
            if (cami.endsWith(".woff2")) return "font/woff2";
            return "application/octet-stream";
        }
    }

    /** El que el joc demana a l'app: el porta-retalls de «Passa la partida» i desar les selfies. */
    private final class Pont {
        private ClipboardManager porta() {
            return (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        }

        @JavascriptInterface
        public void copia(String text) {
            porta().setPrimaryClip(ClipData.newPlainText("Partida", text));
        }

        @JavascriptInterface
        public String enganxa() {
            ClipData c = porta().getPrimaryClip();
            if (c == null || c.getItemCount() == 0) return "";
            CharSequence t = c.getItemAt(0).coerceToText(Joc.this);
            return t == null ? "" : t.toString();
        }

        /** Desa una foto (JPEG en base64) a l'àlbum GTO1 de la galeria. Torna "ok", "permis" si l'acaba de demanar, o "error". */
        @JavascriptInterface
        public String desaFoto(String dades, String nom) {
            if (!nom.matches("[\\w-]+\\.jpg")) return "error";
            try {
                byte[] b = Base64.decode(dades, Base64.DEFAULT);
                if (Build.VERSION.SDK_INT >= 29) return desaGaleria(b, nom);
                // Fins a l'Android 9 cal permís per escriure a la carpeta de fotos
                if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1);
                    return "permis";
                }
                return desaCarpeta(b, nom);
            } catch (IOException | RuntimeException e) {
                return "error";
            }
        }

        private String desaGaleria(byte[] b, String nom) throws IOException {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, nom);
            v.put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg");
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/GTO1");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            if (u == null) return "error";
            try (OutputStream o = getContentResolver().openOutputStream(u)) {
                if (o == null) throw new IOException("sense sortida");
                o.write(b);
            } catch (IOException | RuntimeException e) {
                getContentResolver().delete(u, null, null);
                throw e;
            }
            v.clear();
            v.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(u, v, null, null);
            return "ok";
        }

        @SuppressWarnings("deprecation")
        private String desaCarpeta(byte[] b, String nom) throws IOException {
            File d = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "GTO1");
            if (!d.isDirectory() && !d.mkdirs()) return "error";
            File f = new File(d, nom);
            try (FileOutputStream o = new FileOutputStream(f)) {
                o.write(b);
            }
            MediaScannerConnection.scanFile(Joc.this, new String[]{f.getPath()}, new String[]{"image/jpeg"}, null);
            return "ok";
        }
    }
}
