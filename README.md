# Channel Surfing with EAS Update

An Expo demo app showing [channel surfing](https://docs.expo.dev/eas-update/channel-surfing/) with EAS Update. One installed release build switches its update channel at runtime, loads another channel's update (such as a pull request preview on `pr-<number>`), and resets back to the build's own channel.

**This is a demo app, not production-ready auth code.** The Remote tab is a surf-themed TV remote so updates have visible interactive UI to change and test.

To read more:

- [Channel surfing for Expo Updates: how to switch update channels at runtime](https://expo.dev/blog/channel-surfing-for-expo-updates-how-to-switch-update-channels-at-runtime) on the Expo blog
- [Channel surfing](https://docs.expo.dev/eas-update/channel-surfing/) and [Override update configuration at runtime](https://docs.expo.dev/eas-update/override/) in the Expo docs
- [EAS Update](https://docs.expo.dev/eas-update/introduction/) and [EAS Workflows](https://docs.expo.dev/eas/workflows/introduction/)
- Reference implementation: [entiendoNull/expo-demo-channel-surfing](https://github.com/entiendoNull/expo-demo-channel-surfing)

### iPhone

<p>
  <img src="docs/screenshots/channels-iphone.png" width="200" alt="Channels tab on iPhone (light mode)" />
  <img src="docs/screenshots/channels-iphone-dark.png" width="200" alt="Channels tab on iPhone (dark mode)" />
  <img src="docs/screenshots/remote-iphone.png" width="200" alt="Remote tab on iPhone" />
</p>

### iPhone Duo (folded, unfolded portrait, unfolded landscape)

<p>
  <img src="docs/screenshots/remote-duo-folded.png" width="185" alt="Remote tab on iPhone Duo folded cover display" />
  <img src="docs/screenshots/channels-duo-portrait.png" width="240" alt="Channels tab dual-pane layout on iPhone Duo unfolded portrait" />
  <img src="docs/screenshots/remote-duo-landscape.png" width="320" alt="Remote tab dual-pane layout on iPhone Duo unfolded landscape" />
</p>

## How it works

The app asks EAS Update for the channel in the `expo-channel-name` request header. EAS Build injects that header from the build profile's `channel` in `eas.json` (and `app.json` also declares `updates.requestHeaders["expo-channel-name"]: "production"` so local release builds support overriding it too).

At runtime, the app switches channels through `Updates.setUpdateRequestHeadersOverride`:

1. **Switching to a channel (`surfTo`)** sets `{ 'expo-channel-name': channel }`, checks for an update, downloads it (or handles a rollback directive), verifies the app is not in an `Updates.isEmergencyLaunch`, and reloads with a theme-aware reload screen. If the target channel has no compatible update or errors out, the app **restores the previously running channel's header override** so a future reload still works.
2. **Resetting to the build's own channel (`resetToBuildChannel`)** clears the override with `Updates.setUpdateRequestHeadersOverride(null)`, fetches any newer update if available, and reloads even when nothing new downloads so the cleared override takes effect.
3. **Manual update controls** on the **Channels** tab let you step through **Check for an update**, **Download the update** (with live progress), and **Reload the app** individually, alongside full `Updates.useUpdates()` diagnostics (**Running now**, **Last check**, **Configuration**, and a collapsible raw **Manifest**).

### Ways to switch channels

- **PR QR code / deep link:** Each pull request to `main` runs `.eas/workflows/pr-preview.yml`. It computes the native fingerprint, checks for an existing `production`-channel build with that fingerprint per platform, publishes the PR to `pr-<number>` only for platforms that have a matching build, and posts a PR comment with a QR code for `channelsurfing://surf?channel=pr-<number>`.
- **In-app PR number form:** Enter a PR number in **Open a PR channel** on the **Channels** tab and tap **Go**.
- **Dynamic EAS channel list (optional):** Like [entiendoNull/expo-demo-channel-surfing](https://github.com/entiendoNull/expo-demo-channel-surfing), the app includes an Expo Router API route (`/api/previews`) and a local server (`scripts/previews-server.mjs`) that runs `eas channel:list --json` without shipping `EXPO_TOKEN` in the client. When `EXPO_PUBLIC_PREVIEWS_ORIGIN` is configured, every channel in your EAS project appears under **Channels** and can be tapped to switch directly.

### Native UI & iPhone Duo support

- Built with platform-native primitives: `@expo/ui` (`FieldGroup`, `Button`, `TextInput`, `Collapsible`, `BottomSheet`, `Icon`), `NativeTabs` (`expo-router/native-tabs`), native `Stack` large titles and iOS `Stack.Toolbar`, Liquid Glass (`expo-glass-effect`), semantic `Color` tokens, `expo-clipboard`, and `expo-haptics`.
- Configured for **iPhone Duo** and tablets (`orientation: "default"`, `ios.supportsTablet: true`) with dynamic `useWindowDimensions()` + `useSafeAreaInsets()` layouts:
  - **iPhone & iPhone Duo cover screen (folded):** Single-column native forms and controls that respect iPhone Duo's asymmetric vertical system rail safe area.
  - **iPhone Duo unfolded (portrait & landscape) & iPad:** Adaptive dual-pane layouts — switcher + actions beside live diagnostics on **Channels**, and broadcast monitor + controls beside favorites + full channel guide on **Remote**.

## Project layout

| File | Role |
| --- | --- |
| `.eas/workflows/pr-preview.yml` | Checks native fingerprints per platform, publishes PR commits to `pr-<number>`, and posts a QR code comment. |
| `.eas/workflows/production.yml` | Publishes `main` to `production`. |
| `.eas/workflows/build.yml` | Builds an Android APK and an iOS Simulator app on the `production` channel on demand. |
| `.eas/workflows/e2e.yml` | Runs e2e tests, screen diffs, and an AI review on each PR. See [End-to-end tests and AI review](#end-to-end-tests-and-ai-review). |
| `src/channel-surfing/` | Channel allowlist/ordering, `useChannelSurf`, `useUpdateActions`, `useChannels`, and update describers. |
| `src/app/(tabs)/` | `NativeTabs` navigator with the **Channels** (`/`) and **Remote** (`/remote`) stack tabs. |
| `src/app/surf.tsx` | Modal deep-link screen for `channelsurfing://surf?channel=...`. |
| `src/app/+native-intent.tsx` | Tags cold-launch surf links so iOS launch options do not cause reload loops after `Updates.reloadAsync()`. |
| `src/app/api/previews+api.ts` | Expo Router API route that proxies channel listing requests to the previews server. |
| `scripts/previews-server.mjs` | Local zero-dependency Node server that runs `eas channel:list --json` behind `PREVIEWS_API_TOKEN`. |
| `src/screens/` | Screen implementations (`channels`, `remote`, `surf`) with adaptive iPhone Duo layouts. |
| `src/theme/` | Semantic `Color` tokens, `@expo/ui` color palettes, typography, spacing, and `useAdaptiveLayout`. |

## Try it

Channel surfing requires a **release build**. It does not run in Expo Go or a development build (`expo-updates` is disabled or rejects runtime calls when running from a dev server).

### 1. Build and install a release build

With EAS Build:

```sh
eas workflow:run .eas/workflows/build.yml
```

Then install the Android APK or iOS Simulator `.app` (for example with `eas build:run --platform ios --latest` / `eas build:run --platform android --latest`).

Or build a release build locally (works because `app.json` already declares `updates.requestHeaders["expo-channel-name"]: "production"`):

```sh
npx expo run:ios --configuration Release
npx expo run:android --variant release
```

### 2. Publish a channel update

Open a pull request against `main` to trigger `.eas/workflows/pr-preview.yml` automatically, or publish a manual test channel from your terminal:

```sh
eas update --channel pr-test --environment production --message "Try a channel"
```

### 3. Switch channels

- Scan the QR code on the PR comment, or open **Channels** -> **Open a PR channel**, enter the PR number, and tap **Go**.
- On a simulator or emulator, open the deep link directly:

```sh
xcrun simctl openurl booted "channelsurfing://surf?channel=pr-1"
adb shell am start -a android.intent.action.VIEW -d "channelsurfing://surf?channel=pr-1"
```

- Tap **Reset to build channel** to clear the header override and reload back to the build's own channel.

### 4. Optional: list all EAS channels in the app

To populate the dynamic **Channels** list via `/api/previews` (following [entiendoNull/expo-demo-channel-surfing](https://github.com/entiendoNull/expo-demo-channel-surfing)):

1. Configure your previews environment variables locally (in `.env.local`, ignored by git) or on EAS:

   ```sh
   PREVIEWS_API_URL=http://localhost:3000/previews
   PREVIEWS_API_TOKEN=<any-long-random-string>
   EXPO_PUBLIC_PREVIEWS_ORIGIN=http://localhost:8082
   ```

2. Start the local previews server (uses your `eas login` session, or pass `EXPO_TOKEN=<robot-token>`):

   ```sh
   node --env-file=.env.local scripts/previews-server.mjs
   ```

3. Start the Expo server to serve `/api/previews`:

   ```sh
   npx expo start --port 8082
   ```

   On Android, forward the port first with `adb reverse tcp:8082 tcp:8082`.

4. Tap **Refresh channels** on the **Channels** tab, then tap any channel to surf to it.

> `src/server/auth.ts` is a demo placeholder that allows all requests. Replace `authorizePreviewRequest` with real authentication before deploying `/api/previews` publicly.

## Rules the app enforces

- Deep links (`channelsurfing://surf?channel=...`) accept only `production` and `pr-<positive integer>`. Other values show an error modal and never touch `expo-updates`.
- Cold-launch deep links are tagged by `src/app/+native-intent.tsx` so iOS launch options do not re-trigger the surf flow after `Updates.reloadAsync()`.
- Updates must match the installed build's platform and runtime version (`appVersion` policy). The PR preview workflow also checks native fingerprints before publishing.
- If a target channel has no compatible update or errors, the app restores the running channel's override and explains the `UpdateCheckResultNotAvailableReason`.
- If the app booted via `Updates.isEmergencyLaunch`, reload actions explain that the user must close and reopen the app instead of calling `reloadAsync()`.

## Set up your own copy

1. `npm install`, then `eas init` and `eas update:configure` to link your EAS project.
2. Connect the GitHub repository in your project's GitHub settings on expo.dev.
3. Update `owner`, `ios.bundleIdentifier`, and `android.package` in `app.json`.
4. Run `.eas/workflows/build.yml` (or build locally) and open a PR.

## End-to-end tests and AI review

The `e2e` workflow runs on each pull request to `main` using [e2e](https://e2e.com/docs) on an iOS Simulator from [Expo Simulators](https://docs.expo.dev/eas/simulators/introduction/).

1. The workflow finds an iOS Simulator build with the same native fingerprint, or builds one with the `e2e` profile, then repacks it with the PR's JavaScript.
2. The `tests` job runs `tests/` and takes one screenshot per screen (`home`, `remote`, `surf error`), comparing them against the `main` baseline deployed by `e2e-main.yml`.
3. The `review` job runs `e2e explore --changed-since origin/main` and posts findings as a PR review.

| File | Role |
| --- | --- |
| `.eas/workflows/e2e.yml` | Builds/repacks the app, runs tests + screen diffs + AI review, and posts to the PR. |
| `.eas/workflows/e2e-main.yml` | Captures and deploys `main` baseline screenshots to Expo Hosting. |
| `e2e.config.ts` | Agent model and iOS target (`iPhone 17` on Expo Simulators when `E2E_IOS_BUILD_ID` is set). |
| `tests/*.e2e.ts` | Deterministic suite + optional `agent.e2e.ts`. |
| `tests/screens.e2e.ts` | Tagged `screens` snapshot tests (masks dynamic build/launch fields). |
| `scripts/e2e-pr.mjs` | Collects screenshot evidence and updates the PR comment and review. |

### Set up the secrets

Add these variables to the **preview** environment on your project's environment variables page on expo.dev:

| Name | Value | Visibility |
| --- | --- | --- |
| `AI_GATEWAY_API_KEY` | A Vercel AI Gateway API key | Secret |
| `GITHUB_TOKEN` | A fine-grained GitHub token for this repo with **Pull requests: Read and write** | Secret |

### Run the tests locally

On a local iOS Simulator with a release build installed:

```sh
npx e2e run --exclude-tag screens
```

On Expo Simulators with an `e2e` build:

```sh
eas build --platform ios --profile e2e
E2E_IOS_BUILD_ID=<build-id> npx e2e run --exclude-tag screens
```

## Local checks

```sh
npx tsc --noEmit
npx expo lint
npm test
eas workflow:validate .eas/workflows/pr-preview.yml --non-interactive
eas workflow:validate .eas/workflows/production.yml --non-interactive
```
