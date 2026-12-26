package cat.joccotxes.matriculafalsa;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.os.Bundle;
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

import java.io.ByteArrayInputStream;
import java.io.IOException;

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
                    return new WebResourceResponse(tipus(cami), "utf-8", getAssets().open(cami.substring(1)));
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

        private String tipus(String cami) {
            if (cami.endsWith(".html")) return "text/html";
            if (cami.endsWith(".js")) return "text/javascript";
            if (cami.endsWith(".jpg")) return "image/jpeg";
            if (cami.endsWith(".woff2")) return "font/woff2";
            return "application/octet-stream";
        }
    }

    /** El que fa servir la pantalla «Passa la partida» del joc. */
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
    }
}
