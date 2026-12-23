package app.focusrevise;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.atomic.AtomicBoolean;

// Phone updates: downloads the new APK from the FocusRevise GitHub release and opens Android's install screen.
// Android only installs it if it is signed with the same key as this app, so nobody else's APK can replace it.
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {
    private final AtomicBoolean busy = new AtomicBoolean(false);

    private static final String FROM = "https://github.com/kinora-files/focusrevise/releases/download/";

    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith(FROM) || !url.endsWith(".apk")) { call.reject("Not a FocusRevise download"); return; }
        // First time only: Android asks the student to allow FocusRevise to install updates.
        if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
            Intent allow = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
            allow.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(allow);
            call.reject("ALLOW");
            return;
        }
        if (!busy.compareAndSet(false, true)) { call.reject("The update is already downloading"); return; } // two at once would write into the same file
        new Thread(() -> {
            try {
                File apk = new File(getContext().getCacheDir(), "update.apk");
                HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                c.setInstanceFollowRedirects(true);
                c.setConnectTimeout(20000);
                c.setReadTimeout(30000); // a dropped Wi-Fi must not leave it waiting for ever
                if (c.getResponseCode() != 200) { call.reject("Download failed (" + c.getResponseCode() + ")"); return; }
                long total = c.getContentLengthLong(), got = 0;
                int last = -1;
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(apk)) {
                    byte[] buf = new byte[65536];
                    for (int n; (n = in.read(buf)) > 0; ) {
                        out.write(buf, 0, n);
                        got += n;
                        int p = total > 0 ? (int) (got * 100 / total) : -1;
                        if (p != last) { last = p; JSObject o = new JSObject(); o.put("percent", p); notifyListeners("progress", o); }
                    }
                }
                if (total > 0 && got != total) { call.reject("Download failed: it stopped half way. Please try again."); return; }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent open = new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(open);
                call.resolve();
            } catch (Exception e) {
                call.reject("Download failed: " + e.getMessage());
            } finally {
                busy.set(false);
            }
        }).start();
    }
}
