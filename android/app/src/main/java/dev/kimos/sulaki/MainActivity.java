package dev.kimos.sulaki;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

/** Contenedor nativo: sirve la web desde los assets y aporta voz (TTS) y permisos. */
public class MainActivity extends Activity {
    // Origen https ficticio: getUserMedia exige un contexto seguro. Nunca sale a la red.
    private static final String HOST = "sulaki.local";
    private static final Map<String, String> MIME = Map.of(
            "html", "text/html", "js", "text/javascript", "mjs", "text/javascript", "css", "text/css",
            "wasm", "application/wasm", "svg", "image/svg+xml", "woff2", "font/woff2",
            "bin", "application/octet-stream");

    // Los trabajadores web no heredan la política de la página: va en cada respuesta.
    private static final Map<String, String> SAFE = Map.of(
            "Content-Security-Policy", "default-src 'none'; script-src 'self' blob: 'wasm-unsafe-eval'; worker-src 'self' blob:; connect-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self' blob: mediastream:; base-uri 'none'; form-action 'none'",
            "X-Content-Type-Options", "nosniff");

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private PermissionRequest pendingWeb;
    private ValueCallback<Uri[]> pendingFile;
    private static long lastGone;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.fondo));
        root.addView(web);
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        root.setBackgroundColor(getColor(R.color.fondo));

        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "KimosNative");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return serve(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                // Las citas científicas se abren en el navegador del teléfono; cualquier otro destino se bloquea.
                if (r.hasGesture() && "https".equals(u.getScheme()) && "doi.org".equals(u.getHost())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
                    } catch (android.content.ActivityNotFoundException e) {
                        android.util.Log.w("Sulaki", "No hay navegador para abrir la cita");
                    }
                }
                return true;
            }

            /** Si el motor web cae, se rehace la pantalla en vez de cerrar la app; si reincide enseguida, se sale. */
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                long now = android.os.SystemClock.elapsedRealtime();
                boolean again = lastGone != 0 && now - lastGone < 60_000;
                lastGone = now;
                android.util.Log.w("Sulaki", "Motor web caído, fallo=" + d.didCrash());
                if (again) finish(); else recreate();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> askFor(r));
            }

            /** Foto del perro para reconocer su raza: el selector del sistema da acceso solo a la imagen elegida. */
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pendingFile != null) pendingFile.onReceiveValue(null);
                pendingFile = cb;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE), 2);
                } catch (android.content.ActivityNotFoundException e) {
                    pendingFile = null;
                    return false;
                }
                return true;
            }
        });
        tts = new TextToSpeech(this, s -> {
            ttsReady = s == TextToSpeech.SUCCESS;
            if (!ttsReady) return;
            Locale es = new Locale("es", Locale.getDefault().getLanguage().equals("es") ? Locale.getDefault().getCountry() : "ES");
            if (tts.setLanguage(es) < 0) tts.setLanguage(new Locale("es"));
        });
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { js("window.kimosTts&&kimosTts(" + JSONObject.quote(id) + ")"); }
            @Override public void onError(String id) { onDone(id); }
            @Override public void onStop(String id, boolean interrupted) { onDone(id); }
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private WebResourceResponse serve(Uri u) {
        String path = u.getPath() == null ? "" : u.getPath().substring(1);
        String ext = path.substring(path.lastIndexOf('.') + 1);
        if (HOST.equals(u.getHost()) && MIME.containsKey(ext)) {
            try {
                return new WebResourceResponse(MIME.get(ext), ext.equals("wasm") || ext.equals("bin") || ext.equals("woff2") ? null : "utf-8", 200, "OK", SAFE, getAssets().open(path));
            } catch (IOException e) {
                android.util.Log.w("Sulaki", "No existe " + path);
            }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new java.io.ByteArrayInputStream(new byte[0]));
    }

    private boolean has(String p) {
        return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED;
    }

    /** Traduce la petición de la web (micro o cámara) al permiso de Android. */
    private void askFor(PermissionRequest r) {
        if (!HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
        List<String> need = new ArrayList<>();
        for (String x : r.getResources()) {
            if (x.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) need.add(Manifest.permission.RECORD_AUDIO);
            else if (x.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) need.add(Manifest.permission.CAMERA);
            else { r.deny(); return; }
        }
        need.removeIf(this::has);
        if (need.isEmpty()) { r.grant(r.getResources()); return; }
        if (pendingWeb != null) pendingWeb.deny();
        pendingWeb = r;
        requestPermissions(need.toArray(new String[0]), 1);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        boolean ok = res.length > 0;
        for (int x : res) ok &= x == PackageManager.PERMISSION_GRANTED;
        if (code == 1 && pendingWeb != null) {
            if (ok) pendingWeb.grant(pendingWeb.getResources()); else pendingWeb.deny();
            pendingWeb = null;
        }
    }

    @Override
    protected void onActivityResult(int code, int res, Intent data) {
        super.onActivityResult(code, res, data);
        if (code != 2 || pendingFile == null) return;
        pendingFile.onReceiveValue(res == RESULT_OK && data != null && data.getData() != null ? new Uri[] {data.getData()} : null);
        pendingFile = null;
    }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    @Override
    protected void onDestroy() {
        tts.shutdown();
        web.destroy();
        web = null;
        super.onDestroy();
    }

    private final class Bridge {
        @JavascriptInterface
        public void speak(String text, float pitch, float rate, String id) {
            runOnUiThread(() -> {
                if (!ttsReady) { js("window.kimosTts&&kimosTts(" + JSONObject.quote(id) + ")"); return; }
                tts.setPitch(pitch);
                tts.setSpeechRate(rate);
                if (tts.speak(text, TextToSpeech.QUEUE_ADD, null, id) != TextToSpeech.SUCCESS) js("window.kimosTts&&kimosTts(" + JSONObject.quote(id) + ")");
            });
        }

        @JavascriptInterface
        public void hush() {
            runOnUiThread(() -> tts.stop());
        }
    }
}
