package app.focusrevise;

import android.app.Activity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.Scope;
import java.util.Arrays;

// Google sign-in for the cloud backup: asks for the hidden Drive app folder (drive.appdata) and the email address only,
// and hands the short-lived access token to the page. Google keeps the grant, so later calls need no tap.
@CapacitorPlugin(name = "GoogleDrive")
public class GoogleDrivePlugin extends Plugin {
    private ActivityResultLauncher<IntentSenderRequest> launcher;
    private PluginCall waiting;

    @Override
    public void load() {
        launcher = getActivity().registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), res -> {
            PluginCall call = waiting;
            waiting = null;
            if (call == null) return;
            if (res.getResultCode() != Activity.RESULT_OK) { call.reject("Sign-in cancelled"); return; }
            try {
                send(call, Identity.getAuthorizationClient(getActivity()).getAuthorizationResultFromIntent(res.getData()));
            } catch (Exception e) { call.reject("Sign-in failed: " + e.getMessage()); }
        });
    }

    @PluginMethod
    public void authorize(PluginCall call) {
        boolean interactive = call.getBoolean("interactive", false);
        AuthorizationRequest req = AuthorizationRequest.builder()
            .setRequestedScopes(Arrays.asList(new Scope("https://www.googleapis.com/auth/drive.appdata"), new Scope("email")))
            .build();
        Identity.getAuthorizationClient(getActivity()).authorize(req)
            .addOnSuccessListener(r -> {
                if (!r.hasResolution()) { send(call, r); return; }
                if (!interactive) { call.reject("Not signed in"); return; }
                if (waiting != null) waiting.reject("Sign-in was started again");
                waiting = call;
                launcher.launch(new IntentSenderRequest.Builder(r.getPendingIntent().getIntentSender()).build());
            })
            .addOnFailureListener(e -> call.reject("Sign-in failed: " + e.getMessage()));
    }

    private void send(PluginCall call, AuthorizationResult r) {
        JSObject o = new JSObject();
        o.put("accessToken", r.getAccessToken());
        call.resolve(o);
    }
}
