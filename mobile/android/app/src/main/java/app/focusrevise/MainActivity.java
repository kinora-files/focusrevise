package app.focusrevise;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GoogleDrivePlugin.class);
        registerPlugin(AppUpdatePlugin.class);
        registerPlugin(PhonePlugin.class);
        super.onCreate(savedInstanceState);
        // Back closes an open box or returns to the page before (web/phone-extra.js). On the first page it leaves the app running.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript("!!(window.frBack && window.frBack())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
            }
        });
    }
}
