# Google sign-in setup (one time, free)

The cloud backup needs a free Google Cloud project that says "this is FocusRevise". Students never see any of this:
they just press **Sign in with Google**. Takes about 10 minutes.

1. Open https://console.cloud.google.com and sign in. Top bar → project picker → **New project** → name it `FocusRevise` → Create.
2. Menu → **APIs & Services → Library** → search **Google Drive API** → **Enable**.
3. Menu → **Google Auth Platform** (or "OAuth consent screen") → **Get started**:
   - App name `FocusRevise`, your support email → Next.
   - Audience: **External** → Next. Contact email → Next → agree → Create.
4. **Data access** → **Add or remove scopes** → tick `.../auth/drive.appdata` and `.../auth/userinfo.email` → Update → Save.
   (Both are "non-sensitive": no Google review is needed.)
5. **Audience** → **Publish app** → Confirm. (In "Testing" mode only listed test users can sign in and sign-ins expire after 7 days.)
6. **Clients** → **Create client**:
   - Type **Desktop app**, name `FocusRevise Windows` → Create. Keep the Client ID and Client secret it shows.
7. **Clients** → **Create client** again:
   - Type **Android**, package name `app.focusrevise`,
     SHA-1 `59:F4:42:10:B0:EE:8B:50:33:11:D3:5D:E7:08:C4:43:1F:47:D1:24` → Create.
8. Open `builtin-keys.json` (in the studymate folder, never committed) and add, inside the outer `{ }`:

   ```json
   "google": { "id": "PASTE-DESKTOP-CLIENT-ID", "secret": "PASTE-DESKTOP-CLIENT-SECRET", "android": true }
   ```

   Save it. The next build packs it into the app like the AI keys.

The SHA-1 is the public fingerprint of the app's signing key (`%USERPROFILE%\.focusrevise`), not a secret.
