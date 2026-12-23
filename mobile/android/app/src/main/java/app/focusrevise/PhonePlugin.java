package app.focusrevise;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions;
import com.google.mlkit.vision.documentscanner.GmsDocumentScanning;
import com.google.mlkit.vision.documentscanner.GmsDocumentScanningResult;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Locale;

// What Android's app view (WebView) can't do by itself: read aloud, save or share a file, print to PDF,
// scan pages with Google's document scanner, and keep the screen on. Used by web/web-api.js and web/phone-extra.js.
@CapacitorPlugin(name = "Phone")
public class PhonePlugin extends Plugin {
    private TextToSpeech tts;
    private boolean ready = false;
    private PluginCall scanCall;
    private ActivityResultLauncher<IntentSenderRequest> scanner;
    private WebView printView; // kept until the print job has read it

    @Override
    public void load() {
        scanner = bridge.registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), this::scanned);
    }

    // ---------- Read aloud ----------
    private void tell(String id, String type, int at) {
        JSObject o = new JSObject();
        o.put("id", id); o.put("type", type); o.put("at", at);
        notifyListeners("speech", o);
    }

    private void say(PluginCall call) {
        String id = call.getString("id", "0");
        tts.setSpeechRate(call.getFloat("rate", 1f));
        int r = tts.speak(call.getString("text", ""), TextToSpeech.QUEUE_FLUSH, new Bundle(), id);
        if (r == TextToSpeech.SUCCESS) call.resolve(); else call.reject("This phone could not read it aloud");
    }

    @PluginMethod
    public void speak(PluginCall call) {
        if (ready) { say(call); return; }
        if (tts != null) tts.shutdown();
        tts = new TextToSpeech(getContext(), status -> {
            if (status != TextToSpeech.SUCCESS) { call.reject("No read-aloud voice on this phone"); return; }
            if (tts.setLanguage(Locale.UK) < TextToSpeech.LANG_AVAILABLE) tts.setLanguage(Locale.ENGLISH);
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { tell(id, "start", 0); }
                @Override public void onDone(String id) { tell(id, "end", 0); }
                @Override public void onError(String id) { tell(id, "error", 0); }
                @Override public void onRangeStart(String id, int start, int end, int frame) { tell(id, "word", start); }
            });
            ready = true;
            say(call);
        });
    }

    @PluginMethod
    public void hush(PluginCall call) { if (tts != null) tts.stop(); call.resolve(); }

    // ---------- Files ----------
    private File outFile(String name) {
        File dir = new File(getContext().getCacheDir(), "out");
        dir.mkdirs();
        return new File(dir, name.replaceAll("[\\\\/:*?\"<>|]", "_"));
    }

    // The contents are put in a temporary file first: a big backup inside the call itself would crash Android
    // when it remembers the call while the "save where?" screen is open.
    @PluginMethod
    public void put(PluginCall call) {
        try (OutputStream out = new FileOutputStream(outFile(call.getString("name", "file")), Boolean.TRUE.equals(call.getBoolean("more", false)))) {
            out.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
            call.resolve();
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void save(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType(call.getString("type", "application/octet-stream")).putExtra(Intent.EXTRA_TITLE, call.getString("name", "file"));
        startActivityForResult(call, i, "saved");
    }

    @ActivityCallback
    private void saved(PluginCall call, ActivityResult r) {
        if (call == null) return;
        Uri to = r.getData() == null ? null : r.getData().getData();
        JSObject o = new JSObject();
        o.put("saved", false);
        if (r.getResultCode() != Activity.RESULT_OK || to == null) { call.resolve(o); return; }
        try (InputStream in = new FileInputStream(outFile(call.getString("name", "file"))); OutputStream out = getContext().getContentResolver().openOutputStream(to)) {
            byte[] buf = new byte[65536];
            for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
            o.put("saved", true);
            call.resolve(o);
        } catch (Exception e) { call.reject("Could not save: " + e.getMessage()); }
    }

    @PluginMethod
    public void share(PluginCall call) {
        try {
            String name = call.getString("name", "file");
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", outFile(name));
            Intent i = new Intent(Intent.ACTION_SEND).setType(call.getString("type", "application/octet-stream"))
                .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_SUBJECT, name).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(i, name));
            call.resolve();
        } catch (Exception e) { call.reject("Could not share: " + e.getMessage()); }
    }

    // Android's own print screen, which has "Save as PDF".
    @PluginMethod
    public void print(PluginCall call) {
        String name = call.getString("name", "FocusRevise"), html = call.getString("html", "");
        getActivity().runOnUiThread(() -> {
            printView = new WebView(getActivity());
            printView.setWebViewClient(new WebViewClient() {
                @Override public void onPageFinished(WebView v, String url) {
                    PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                    pm.print(name, v.createPrintDocumentAdapter(name), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
                    call.resolve();
                }
            });
            printView.loadDataWithBaseURL("file:///android_asset/public/", html, "text/html", "UTF-8", null);
        });
    }

    // ---------- Document scanner (finds the page edges, straightens and cleans; Google Play services does the work) ----------
    @PluginMethod
    public void scan(PluginCall call) {
        if (scanCall != null) scanCall.reject("The scanner was opened again");
        scanCall = call;
        GmsDocumentScannerOptions o = new GmsDocumentScannerOptions.Builder().setGalleryImportAllowed(true)
            .setPageLimit(call.getInt("max", 6)).setResultFormats(GmsDocumentScannerOptions.RESULT_FORMAT_JPEG)
            .setScannerMode(GmsDocumentScannerOptions.SCANNER_MODE_FULL).build();
        GmsDocumentScanning.getClient(o).getStartScanIntent(getActivity())
            .addOnSuccessListener(s -> scanner.launch(new IntentSenderRequest.Builder(s).build()))
            .addOnFailureListener(e -> call.reject(String.valueOf(e.getMessage())));
    }

    private void scanned(ActivityResult r) {
        PluginCall call = scanCall;
        scanCall = null;
        if (call == null) return;
        JSObject o = new JSObject();
        GmsDocumentScanningResult got = r.getResultCode() == Activity.RESULT_OK ? GmsDocumentScanningResult.fromActivityResultIntent(r.getData()) : null;
        if (got == null || got.getPages() == null) { o.put("images", new JSArray()); call.resolve(o); return; }
        new Thread(() -> {
            try {
                JSArray out = new JSArray();
                for (GmsDocumentScanningResult.Page p : got.getPages()) out.put("data:image/jpeg;base64," + Base64.encodeToString(small(p.getImageUri()), Base64.NO_WRAP));
                o.put("images", out);
                call.resolve(o);
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
        }).start();
    }

    // Phone photos are 10+ megapixels: halve them until they are close to what the AI needs.
    private byte[] small(Uri uri) throws Exception {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        try (InputStream in = getContext().getContentResolver().openInputStream(uri)) { BitmapFactory.decodeStream(in, null, o); }
        int k = 1;
        while (Math.max(o.outWidth, o.outHeight) / (k * 2) >= 1800) k *= 2;
        o = new BitmapFactory.Options();
        o.inSampleSize = k;
        try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
            Bitmap b = BitmapFactory.decodeStream(in, null, o);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.JPEG, 88, out);
            b.recycle();
            return out.toByteArray();
        }
    }

    // ---------- Screen ----------
    @PluginMethod
    public void keepOn(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() { if (tts != null) tts.shutdown(); }
}
