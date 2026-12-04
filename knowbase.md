# iDEM debugging knowledge base

Notes from the Decidim investigation on 7–8 October 2026.

This records the symptoms, commands, evidence and fixes so we can repeat the
investigation later. Results describe those test sessions; endpoint behaviour
and live content can change. Commands below are for macOS with zsh, run from the
project root unless stated otherwise.

## 1. What we found

Several independent problems produced similar blank-screen symptoms.

| Problem | Evidence | What we changed |
| --- | --- | --- |
| Proposal requests returned HTTP 500 | Direct curl requests also failed when including unpaginated proposals | Added explicit pagination and loaded proposals when opening a process |
| Bologna disappeared | Its server end date was 9 May 2026, already past | Temporarily bypassed the Bologna date filter; hid negative countdowns in the active list |
| UC3 unexpectedly opened the native text editor | Sandra’s recording showed the login interaction; focus could trigger our editor | Required a direct user click on an eligible field and excluded login fields |
| Barcelona failed on Android in debug and release | Native error reported an untrusted certificate path | Bundled the missing public intermediate CA for Barcelona only |

The October 8 certificate failure is different from the earlier GraphQL 500.
Pagination fixes an API-query problem. Certificate trust must work before an
HTTPS request can reach that API.

At the time of writing, the app configuration is **2.0.0**, Android version code
**38**, iOS build number **38**. The certificate change passed Android resource
checks, but the rebuilt app still needs the device test Ed is running.

## 2. Reading logs from an installed APK

A release APK does not need Metro to run. We can inspect its Android logs with
ADB while reproducing the problem on the phone. JavaScript messages appear if
the release build retains console logging, as this build did.

### Find ADB when zsh says “command not found”

Android Studio normally installs ADB in the Android SDK, but that directory may
not be on the terminal’s PATH. Use its full path:

```bash
"$HOME/Library/Android/sdk/platform-tools/adb" devices
```

The phone should appear with status `device`. If it says `unauthorized`, unlock
the phone and accept the USB debugging prompt. Enable USB debugging in Android
Developer options if necessary. If multiple devices are connected, add
`-s DEVICE_SERIAL` after `adb` in subsequent commands.

An optional shortcut for the current terminal is:

```bash
export PATH="$HOME/Library/Android/sdk/platform-tools:$PATH"
adb devices
```

### Capture the relevant logs

Open the installed app, start the log capture, then reproduce the failing action:

```bash
"$HOME/Library/Android/sdk/platform-tools/adb" logcat -v time \
  'ReactNativeJS:V' 'AndroidRuntime:E' '*:S'
```

The quotes around `*:S` prevent zsh treating it as a filename pattern.
Press **Ctrl+C** to stop. To keep a copy:

```bash
"$HOME/Library/Android/sdk/platform-tools/adb" logcat -v time \
  'ReactNativeJS:V' 'AndroidRuntime:E' '*:S' \
  | tee /tmp/idem-android-log.txt
```

For native errors omitted by that filter, capture only the app’s process after
opening it:

```bash
IDEM_APP_PID="$("$HOME/Library/Android/sdk/platform-tools/adb" shell pidof -s com.mac.idemMobile | tr -d '\r')"
if [ -n "$IDEM_APP_PID" ]; then
  "$HOME/Library/Android/sdk/platform-tools/adb" logcat --pid="$IDEM_APP_PID" -v time
fi
```

Rerun this if the app restarts because its process ID changes. Android Studio’s
Logcat window is another way to inspect the installed release process; select
the phone and app. Running the release APK is enough—we do not have to attach a
JavaScript debugger to see these logs.

The actual release log gave us:

```text
Cookies set: true
Error fetching participatory processes: [ApolloError: Network request failed]
```

`Cookies set: true` only confirms the cookie-setting operation. It does not prove
that the user is logged in, HTTPS works, or the API request succeeded.
The separate `source.uri should not be an empty string` warnings do not explain
the certificate failure.

## 3. Separating a server response from a transport failure

| Log/result | Interpretation |
| --- | --- |
| HTTP 200 with expected `data` | That request returned successfully; still inspect the body |
| HTTP 200 with GraphQL `errors` | HTTP worked, but some or all GraphQL work failed |
| HTTP 500 with `Internal Server error` | An HTTP server responded with a server-side failure |
| `Network request failed`, no HTTP status | No usable HTTP response was exposed to the app; inspect the native error |
| `Trust anchor for certification path not found` | Android could not build a trusted TLS certificate path |

The fast failure—roughly 344–384 ms—was a clue to investigate transport rather
than a long-running query. Timing alone did not prove the cause; the native
certificate error did.

The same error in Metro/debug and the APK showed this was not exclusively a
release-build problem. Bologna working on the same phone narrowed the problem
to Barcelona’s connection, rather than all app networking.

## 4. Testing GraphQL without the app

Curl removes the app UI and Apollo from the test. It tells us whether a particular
request also fails from the Mac. It does **not** prove Android has the same TLS
trust behaviour.

Choose one endpoint:

```bash
IDEM_API_URL='https://www.decidim.barcelona/api/'
# For Bologna, use this instead:
# IDEM_API_URL='https://idem.it.participer.voca.city/api/'
```

### Start with the smallest useful query

```bash
curl -i --max-time 30 "$IDEM_API_URL" \
  -H 'Content-Type: application/json' \
  --data '{"query":"query { participatoryProcesses { id } }"}'
```

`-i` includes response headers and status; `--max-time` caps total request time;
`--data` sends the JSON as a POST body. Inspect both status and body. Curl can
exit successfully even when the HTTP status is 500 unless an HTTP-failure option
is supplied.

### Add component metadata

```bash
curl -i --max-time 60 "$IDEM_API_URL" \
  -H 'Content-Type: application/json' \
  --data '{"query":"query { participatoryProcesses { id components(filter: { type: \"Proposals\" }) { id __typename } } }"}'
```

This worked on both endpoints. For Bologna it returned process **5**, component
**75**, type `Proposals`. Barcelona process **518** had component **7151**.

### The query that exposed the original API failure

```graphql
query {
  participatoryProcesses {
    id
    components(filter: { type: "Proposals" }) {
      id
      ... on Proposals {
        proposals {
          edges { node { id } }
        }
      }
    }
  }
}
```

Adding the unpaginated `proposals` selection produced HTTP 500 on both endpoints.
Restricting Barcelona to process 518 still failed, so the problem was not simply
the number of processes requested.

This established a reproducible failing query. It did not establish exactly
which server deployment, configuration or data change caused the behaviour.

### Test explicit pagination

For Bologna, set the URL above to Bologna and use process ID `5`:

```bash
curl -i --max-time 60 "$IDEM_API_URL" \
  -H 'Content-Type: application/json' \
  --data '{"query":"query($id: ID!, $first: Int!, $after: String) { participatoryProcess(id: $id) { id components(filter: { type: \"Proposals\" }) { id ... on Proposals { proposals(first: $first, after: $after, order: { voteCount: \"desc\" }) { pageInfo { hasNextPage endCursor } edges { node { id } } } } } } }", "variables":{"id":"5","first":50,"after":null}}'
```

For Barcelona, change the endpoint and use `"id":"518"` or `"id":"384"`.
These are process IDs, not component IDs.

Pagination returns a limited page and a cursor:

- `first: 50`: request up to 50 entries.
- `after: null`: start at the first page.
- `hasNextPage: true`: another page remains.
- `endCursor`: pass this unchanged as `after` for the next page.

In our tests, explicit pagination returned readable proposals. Some nodes were
inaccessible. The app skips null nodes and tolerates the specific
`UNAUTHORIZED_OBJECT_ERROR` for proposal nodes, while still treating other
GraphQL errors as failures. It deduplicates proposal IDs and rejects a missing
or repeated cursor when another page is claimed, preventing an endless loop.

The process list now fetches metadata first. Proposal bodies and comments load
when the process opens. Removing full process descriptions and local-area fields
also reduced one tested list response from about **5.06 MB to 193 KB**. That
improved payload size but did not solve the separate TLS failure.

## 5. Proving the app used live data

We added request IDs, endpoint, timings, cache usage and result counts in
[hooks/useDecidimData.tsx](hooks/useDecidimData.tsx).

The fresh-install test for Barcelona process 384 logged:

```text
[DecidimRequest] Cache
  cachedComponents: 0
  displayed: false
  serverRefresh: true

[DecidimRequest] Page request
  first: 50
  after: null

[DecidimRequest] Live data applied
  component: 6479
  proposals: 1
  comments: 4
  elapsedMs: 964
```

This is stronger evidence than simply seeing items on screen: there was no
stored component to display, a request ran, and the resulting data was applied.
It validated that process at that time, not every process on the platform.

Later navigation logged `cachedComponents: 1`, `displayed: true`, followed by
another live refresh. That is the app displaying local data while refreshing it.
Apollo `fetchPolicy: 'no-cache'` controls Apollo caching; it does not disable the
separate AsyncStorage display cache or guarantee every intermediary is uncached.

Two request IDs appeared on initial opening because two fetch paths fired. This
is duplicate work, not evidence of cached results. It remains a possible cleanup.

### Shared comments are a separate data source

The test returned four comments from Decidim. Adding a comment increased the local
count to five and appended it to shared comments. The next server refresh still
returned four Decidim comments, while the shared-comments fetch returned one
matching entry. That demonstrates the separate stores—it does not prove a new
comment was published to Decidim itself.

## 6. Finding the hidden Android certificate error

Apollo/fetch exposed only `Network request failed`. We added a debug-only
XMLHttpRequest probe after a network failure without an HTTP status.

The probe sends a tiny read-only query:

```json
{"query":"query { __typename }"}
```

It logs the endpoint, request ID, elapsed time, failure reason and React Native’s
native error string. In this React Native version that string was accessible in
the internal XHR `_response` property. This is diagnostic code, not a stable
public API to build business logic around. The probe has a 15-second timeout and
is guarded by `__DEV__`.

The decisive log was:

```text
[DecidimNetworkProbe] Failed
nativeError:
java.security.cert.CertPathValidatorException:
Trust anchor for certification path not found.
```

This moved the investigation from GraphQL and caching to Android HTTPS trust.
Clearing app data cannot reliably repair a missing server certificate chain.

## 7. Inspecting the certificate chain with OpenSSL

### What the chain means

```text
Website certificate: *.decidim.barcelona
        |
        v
Intermediate CA: DigiCert G2 TLS EU RSA4096 SHA384 2022 CA1
        |
        v
Trusted root: DigiCert Global Root G2
```

The website proves its identity with its leaf certificate. The intermediate
connects that certificate to a trusted root. The server normally supplies the
leaf and intermediate; the root is normally already trusted by the client.

### See what Barcelona actually sends

```bash
openssl s_client \
  -connect www.decidim.barcelona:443 \
  -servername www.decidim.barcelona \
  -showcerts </dev/null \
  > /tmp/idem-barcelona-chain.txt \
  2> /tmp/idem-barcelona-tls.txt

cat /tmp/idem-barcelona-tls.txt
```

`-servername` sends SNI so the server selects the intended site’s certificate.
`-showcerts` displays the certificates sent by the server. `</dev/null` avoids
waiting for terminal input. Output and diagnostic messages are saved separately.

The server supplied **only the leaf**, and verification reported:

```text
verify error:num=20:unable to get local issuer certificate
verify error:num=21:unable to verify the first certificate
```

Do not rely only on `s_client` exiting with code zero: by default it can continue
after reporting verification failures. Inspect the verification output, or use
`-verify_return_error` for a strict handshake test.

Extract and inspect the leaf:

```bash
openssl x509 -in /tmp/idem-barcelona-chain.txt \
  -out /tmp/idem-barcelona-leaf.pem

openssl x509 -in /tmp/idem-barcelona-leaf.pem \
  -noout -subject -issuer -dates

openssl x509 -in /tmp/idem-barcelona-leaf.pem -noout -text
```

The leaf covered `*.decidim.barcelona` and `decidim.barcelona`, was valid from
5 October 2026 to 21 April 2027, and named the DigiCert EU intermediate as issuer.
Those are the values observed during this session, not permanent endpoint facts.

The certificate’s Authority Information Access extension also identified where
its issuer certificate could be obtained.

### Obtain and verify the public intermediate

We downloaded the public certificates over verified HTTPS from DigiCert:

```bash
curl -fsS --max-time 30 \
  https://cacerts.digicert.com/DigiCertG2TLSEURSA4096SHA3842022CA1.crt \
  -o /tmp/idem-barcelona-intermediate.crt

curl -fsS --max-time 30 \
  https://cacerts.digicert.com/DigiCertGlobalRootG2.crt \
  -o /tmp/idem-digicert-root.crt

openssl x509 -inform DER -in /tmp/idem-barcelona-intermediate.crt \
  -out /tmp/idem-barcelona-intermediate.pem

openssl x509 -inform DER -in /tmp/idem-digicert-root.crt \
  -out /tmp/idem-digicert-root.pem

openssl x509 -in /tmp/idem-barcelona-intermediate.pem \
  -noout -subject -issuer -dates -fingerprint -sha256
```

DER is the binary certificate encoding; PEM is its text encoding. Neither file
contains a private key. The intermediate has `CA:TRUE`, is issued by DigiCert
Global Root G2, and expires on 18 September 2032.

Its observed SHA-256 fingerprint is:

```text
A4:AD:FC:29:17:BB:14:51:D3:12:37:1D:44:1A:CD:B6:86:10:7F:BC:0B:31:56:D5:57:0E:99:E1:12:19:74:FA
```

An attempted HTTPS download from `cacerts.digicert.eu` failed hostname
verification. We used the working DigiCert `.com` repository instead; we did not
use `curl -k` to bypass that failure.

### Verify the leaf with the missing link supplied

```bash
openssl verify \
  -CAfile /tmp/idem-digicert-root.pem \
  -untrusted /tmp/idem-barcelona-intermediate.pem \
  -purpose sslserver \
  -verify_hostname www.decidim.barcelona \
  /tmp/idem-barcelona-leaf.pem
```

Actual result:

```text
/tmp/idem-barcelona-leaf.pem: OK
```

`-untrusted` here means “provide this intermediate to build a chain”; it does not
mean disable validation. The root supplied with `-CAfile` is the trust anchor.
This verifies the captured certificate’s chain and hostname. It is not itself
an Android app or API test.

A Mac request working does not contradict the Android failure: clients can use
different trust stores and chain-building behaviour. We did not establish which
specific mechanism allowed the Mac curl request to succeed.

## 8. The Android app fix

We supplied the verified public intermediate through Android Network Security
Configuration, scoped to exactly:

- `www.decidim.barcelona`
- `decidim.barcelona`

The configuration retains system CAs and adds the intermediate as a trust anchor
for those hosts. Hostname, certificate signature and leaf validity checks remain
enabled. Other hosts continue using system CAs. No trust-all callback or SSL
error bypass was added.

| File | Purpose |
| --- | --- |
| [plugins/withBarcelonaNetworkSecurity.js](plugins/withBarcelonaNetworkSecurity.js) | Expo plugin that sets the manifest reference and copies native resources |
| [plugins/barcelona-network-security/main.xml](plugins/barcelona-network-security/main.xml) | Release/main network policy; cleartext disabled |
| [plugins/barcelona-network-security/debug.xml](plugins/barcelona-network-security/debug.xml) | Debug policy; allows Metro HTTP but requires HTTPS for Barcelona |
| [plugins/barcelona-network-security/digicert_eu_intermediate.pem](plugins/barcelona-network-security/digicert_eu_intermediate.pem) | Public CA certificate bundled by the plugin |
| [plugins/barcelona-network-security/README.md](plugins/barcelona-network-security/README.md) | Certificate provenance and maintenance notes |
| [android/app/src/main/AndroidManifest.xml](android/app/src/main/AndroidManifest.xml) | Points to `@xml/idem_network_security_config` |
| [app.json](app.json) | Registers the local Expo plugin |
| [.gitignore](.gitignore) | Narrow exceptions so the two public PEM copies are included in source control |

Generated Android resource destinations:

```text
android/app/src/main/res/raw/idem_barcelona_intermediate.pem
android/app/src/main/res/xml/idem_network_security_config.xml
android/app/src/debug/res/xml/idem_network_security_config.xml
```

The local plugin matters because future `expo prebuild` runs must reproduce the
fix. Editing only generated native files would make it easier to lose during
regeneration. The plugin also refuses to silently replace an unrelated existing
network-security configuration.

### Release lint follow-up: explicit domain scope

The first release assembly caught `Missing includeSubdomains attribute` on the
two `<domain>` elements. Resource processing had passed, but it had not run this
release lint rule. Both main/debug templates and their native copies now specify:

```xml
<domain includeSubdomains="false">www.decidim.barcelona</domain>
<domain includeSubdomains="false">decidim.barcelona</domain>
```

This explicitly preserves the intended exact-host scope. Fix the XML rather than
creating a lint baseline or disabling the check. To run the release-blocking lint
checks from the `android` directory:

```bash
./gradlew :app:lintVitalRelease --offline --console=plain
```

This is a compatibility workaround for the observed incomplete chain. The server
should ultimately supply its full intermediate chain. Keeping system trust
allows a correctly configured future certificate to work normally. If Barcelona
changes issuer and still omits the chain, the bundled intermediate may no longer
be sufficient. Reassess the workaround after a server certificate change.

Android’s official reference:
[Network Security Configuration](https://developer.android.com/privacy-and-security/security-config).

## 9. What we validated—and what remains

Completed before the device retest:

- Verified the captured Barcelona leaf against the downloaded intermediate and
  root, including the hostname and server-certificate purpose.
- Ran the Expo plugin twice in an isolated temporary project. It reproduced the
  native resources exactly and kept a single manifest reference.
- Checked the XML trust scope, debug/release cleartext settings and plugin syntax.
- Checked the merged debug and release manifests contain the network config.
- Ran Android debug and release resource processing successfully. Gradle also
  generated the release JavaScript bundle as a dependency of that check.

The Gradle command was:

```bash
cd android
./gradlew :app:processDebugResources :app:processReleaseResources \
  --offline --console=plain
cd ..
```

It completed with `BUILD SUCCESSFUL`. `--offline` uses dependencies already in
the Gradle cache; a fresh development machine may need an online run first.
These tasks validate resources and related build steps. They do **not** produce
and install a complete release APK or prove the phone’s request succeeds.

Pending: rebuild/install Android, open Barcelona, and confirm the process list,
proposals and comments load. Bologna is a useful regression check. iOS was not
changed by the certificate fix and was not built in this validation.

## 10. Rebuild versus Metro reload

| Change | Required action |
| --- | --- |
| JavaScript/TypeScript while developing | Metro reload is usually sufficient |
| JavaScript shipped in a standalone release | New release build or the configured compatible update flow |
| Native manifest, certificate resource or network-security config | Rebuild and reinstall the native app |

For the certificate fix, use:

```bash
npx expo run:android --device
```

For a local release variant on the device:

```bash
npx expo run:android --variant release --device
```

That command uses the project’s release signing configuration; it is not by itself
a Play Store upload.

Before opening Android Studio to generate the release:

```bash
npx expo prebuild --platform android
```

To prebuild both native platforms:

```bash
npx expo prebuild
```

Prebuild changes native project files. Review the resulting diff and avoid
`--clean` unless intentionally regenerating those projects. For this fix, native
resources were already updated, and the plugin preserves them on later prebuilds.

There is no need to uninstall solely to apply a matching-signed update. A debug
build and a separately signed release may conflict on installation; uninstalling
would remove local app data. Clearing data is a useful deliberate fresh-install
test, but was not a solution to the TLS issue.

## 11. The WebView investigation

Sandra’s recording showed that touching a login field could open the app’s native
editor. The reported navigation looked like going back to the home/write screen,
but the investigation pointed to our editor-opening integration.

We inspected the recording around the transition, then changed the injected
JavaScript and native message handler in
[subscriptions.tsx](src/app/%28tabs%29/subscriptions.tsx):

- Require a trusted click on an eligible input/editor, rather than opening on
  focus alone.
- Ignore disabled/read-only fields and interactions with selected text.
- Exclude login/password/email/search-related fields.
- Require `userInitiated: true` and validate the field on the native side too.
- Guard against installing duplicate interaction listeners.
- Log `[WebViewInteraction]` decisions without logging the entered field value.

Ed confirmed the interaction did not reproduce after the fix. The recording was
from the older version; the partners still need the updated release.

`event.isTrusted` is an interaction filter, not an authentication or security
boundary. Field-name checks may need adjustment for other website forms.

Text selection, simplification-service availability and Decidim login are separate
paths. A successful translation does not establish that iDEM simplification is
online, and an iDEM health-check failure does not explain a Decidim TLS error.

## 12. Bologna’s end date

The server reported **9 May 2026**. The app normally hides expired processes,
which explained an empty Bologna list even once data fetching worked.

`IGNORE_BOLOGNA_END_DATE = true` currently bypasses that filter for the Bologna
endpoint. The active process-list rendering also hides invalid or negative day
counts, instead of displaying a value such as `-151 days to participate`.

This does not change the server date or reopen participation on Decidim. The
requested end-of-December date still needs confirmation/update by the platform
team. Once corrected, revisit the temporary bypass.

## 13. A repeatable debugging sequence

### Follow-up: banners visible in Metro but missing in the APK

Metro logged a correctly sized banner and successful image load over its HTTP
asset URL. ADB inspection of the release APK showed the newer banner code was
present and the header image had non-zero bounds. Android's resource table also
contained all three new banners, and extracting their PNGs showed valid logos.
However, `assets/app.manifest` listed only the old `decidimbanner` asset, omitting
`decidimbannerdark`, `decidimbannerlight`, and `decidimbologna`.

In this installed expo-updates version, the Gradle manifest task declares the
project path, entry path and Node command as inputs, but not JS or asset contents.
It can therefore consider an old asset manifest up to date after images change.
This gives the release asset resolver stale information even though the PNGs
are packaged. Metro serves assets directly and does not use that embedded list.

The fix in `android/app/build.gradle` forces `create*ExpoManifest` tasks to run
again. The local `plugins/withFreshExpoManifest.js` plugin preserves it on prebuild.
It does not disable the entire Gradle cache. Verify a new release on-device after
regenerating and packaging the manifest.

Useful inspection commands (replace the APK path with the actual installed or
built file):

```bash
unzip -p /tmp/idem-installed.apk assets/app.manifest > /tmp/idem-app-manifest.json
"$HOME/Library/Android/sdk/build-tools/34.0.0/aapt2" dump resources \
  /tmp/idem-installed.apk > /tmp/idem-installed-resources.txt
```

Use an installed build-tools version if `34.0.0` is unavailable. AAPT may shorten
PNG filenames inside the APK, so searching ZIP filenames for `decidim` alone is
not enough; the resource table maps drawable names to the actual packaged paths.

From the `android` directory, regenerate just the Expo manifest with:

```bash
./gradlew :app:createReleaseExpoManifest --offline --console=plain
```

Then build the APK normally to package that regenerated manifest.

### Investigation checklist

1. Reproduce the exact action on the installed app and capture logs.
2. Record the endpoint, build, device, request ID and whether there is an HTTP status.
3. Test a small query outside the app, then add fields until the failure appears.
4. If there is no status, inspect the native networking error before rewriting queries.
5. For TLS errors, inspect the chain actually sent by the server and verify it explicitly.
6. Change one relevant layer, then test the same failing action again.
7. Use cache/live-data logs to prove where the displayed result came from.
8. Rebuild for native changes; reload Metro only for changes it can apply.

Useful evidence to retain: the minimal failing query, HTTP status/body, server
`x-request-id`, native exception, certificate subject/issuer/dates, and the app’s
request ID. Keep tokens, cookies, credentials and unnecessary comment text out
of shared diagnostic reports.

## Android API 36 release build (9 October 2026)

The API 36 build uses Android Gradle Plugin 8.9.1, Gradle 8.11.1,
compile/target SDK 36 and Build Tools 36.0.0. The Expo config plugin
`plugins/withAndroidApi36.js` preserves these settings during prebuild.

The existing Expo 50 / React Native 0.73 dependencies needed three small
compatibility patches: Gradle plugin API changes, lazy asset task registration
in Expo dev menu, and a nullable permissions array in Expo modules core.
These are stored in `patches/`, documented in `patches/README.md`, and applied
by the npm postinstall script. A dependency install using `--ignore-scripts`
must be followed by `npm run postinstall`.

Validation completed:

```sh
cd android
./gradlew :app:assembleRelease :app:lintVitalRelease --console=plain
```

The build and fatal release lint passed. Inspection of the resulting APK
confirmed version 2.0.0, version code 39, compile SDK 36 and target SDK 36.
Its embedded Expo manifest includes the dark/light Barcelona banners and
Bologna banner. Its resource table includes the Barcelona network security
configuration and intermediate certificate (packaging may rename resource files).

The APK is at `android/app/build/outputs/apk/release/app-release.apk`.
The current Gradle release configuration uses the debug signing key, so this
local APK is for device testing. Generate the signed release AAB with the
existing upload key in Android Studio for Google Play. Build success does
not replace device testing or Play validation, and this is not a full Expo
framework upgrade. Retest camera/OCR, speech, WebView, participation, and
toolbar/system-bar layouts on the target devices.

### Verify the installed app's target API

After installing the APK, connect the phone with USB debugging enabled and
accept the debugging prompt. Run this on the Mac:

```bash
"$HOME/Library/Android/sdk/platform-tools/adb" shell dumpsys package com.mac.idemMobile | grep -E 'versionCode=|versionName='
```

For build 39, the relevant output should contain:

```text
versionCode=39 minSdk=23 targetSdk=36
versionName=2.0.0
```

Additional fields or spacing may vary. `targetSdk=36` confirms the app installed
on the phone targets API 36; `versionCode=39` confirms the expected build.
This checks the installed package, not just the project's configuration.
It does not upgrade the phone's Android operating system.

The key lesson from this investigation: a blank screen is a symptom. Here we
needed to distinguish API query failures, date filtering, WebView interaction
and certificate trust to fix each cause correctly.
