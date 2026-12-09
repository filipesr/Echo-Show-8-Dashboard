## Echo Dashboard

A universal app that replaces the home screen on jailbroken Amazon Echo Show 8 devices running LineageOS — or runs as a web dashboard on any browser.

Built as an Android launcher, it starts automatically when the device boots, locks to landscape fullscreen, reads your photos from a folder on the device, and shows a clean dashboard with live weather and your agenda. No server, no Home Assistant, no subscriptions.

![Echo Dashboard running on an Echo Show 8 (2nd gen) with LineageOS](docs/photo-echo-show.jpeg)

> 💬 Shared on XDA: **[Echo Show 8 2nd gen — standalone smart dashboard, no Home Assistant required](https://xdaforums.com/t/sharing-echo-show-8-2nd-gen-standalone-smart-dashboard-no-home-assistant-required.4808106/)** — questions, feedback and photos of your setup are welcome there.
>
> 📝 The full story: **[From e-waste to smart dashboard: replacing Amazon's OS on the Echo Show 8](https://www.linkedin.com/pulse/from-e-waste-smart-dashboard-replacing-amazons-os-8-salvarez-rezende-sh7vf/)** (LinkedIn article documenting the whole process).

![Screenshot — Echo Dashboard](screenshot.png)

### Motivation

Amazon's Echo Show devices are capable hardware — a good 8" screen, decent speakers, always plugged in — held back by ads, telemetry and a locked-down OS. That changed when the XDA community published a way to free them:

- **[Unlock / root / TWRP / unbrick for the Echo Show 8 2nd gen (2021, "athena")](https://xdaforums.com/t/unlock-root-twrp-unbrick-amazon-echo-show-8-2nd-gen-2021-athena.4804958/)** — the *saiyaku-athena* exploit that unlocks the bootloader and makes the device flashable
- **[\[ROM\]\[UNOFFICIAL\]\[11\] LineageOS 18.1 for the Echo Show 8 (2021)](https://xdaforums.com/t/rom-unofficial-11-athena-lineageos-18-1-for-the-amazon-echo-show-8-2021.4805400/)** — a full Android 11 build for athena, turning the Echo Show into a regular Android tablet

With plain Android running, the device still lacked something made for it: a glanceable, always-on home screen for the kitchen or the nightstand. This project is that missing piece — a launcher built for the Echo Show 8's 1280×800 screen, with no cloud account or server behind it.

Once it was running on a real device, the result was shared back with the community in the XDA thread **[\[SHARING\] Echo Show 8 2nd gen standalone smart dashboard — no Home Assistant required](https://xdaforums.com/t/sharing-echo-show-8-2nd-gen-standalone-smart-dashboard-no-home-assistant-required.4808106/)**, documenting the whole process from the unlocked device to the dashboard.

Follow and support the community in the [XDA Amazon Echo forum](https://xdaforums.com/f/amazon-echo.6148/).

### Features

- **Android launcher** — replaces the home screen, boots straight into the dashboard
- **24h clock** with live seconds, weekday, full date in Portuguese and ISO week number
- **Current weather** via [Open-Meteo](https://open-meteo.com/) (free, no API key): temperature, feels-like, today's min/max, wind, rain chance and humidity
- **Extra cities** — up to 3 cities as badges next to the main one in the top bar; tap one to see its forecast (goes back to the main city when the slideshow or settings open)
- **Hourly forecast** — next 8 hours with rain chance
- **Daily forecast** — today + next 4 days with min/max temperature bars
- **Weekly agenda** — events and reminders from a JSON file you host anywhere (e.g. a GitHub Gist), with a "next event in X min" countdown
- **Photo slideshow** screensaver after 5 minutes idle (or on demand): 3s crossfade, 10s per photo, small clock overlay; any touch goes back
- **Settings screen** (5 taps on the top-left corner): main and extra cities, agenda URL, photo folder, brightness, volume, Wi-Fi status and Android shortcuts
- **Offline support** — the last weather and agenda responses are cached on the device
- **Universal** — the same codebase builds the Android APK (launcher) and a static web app (Vercel)
- **Web preview** — on desktop browsers, the dashboard runs inside an Echo Show 8 mockup

### Targets

| Target | How it runs | Photos source | Deploy |
|---|---|---|---|
| **Android APK** | Home screen launcher, landscape, immersive fullscreen, keep-awake | Folder chosen in the settings (Android MediaStore) | `adb install` |
| **Web (Vercel)** | Static site with the Echo Show mockup | `public/photos/` or `EXPO_PUBLIC_PHOTOS_URL` | `npm run build:web` |
| **Web on a device** | Fullscreen, no mockup: open with `?kiosk` or install as PWA | Same as web | Any kiosk browser (e.g. Fully Kiosk) |

### Download

**[⬇ Download the latest APK](https://github.com/filipesr/Echo-Show-8-Dashboard/releases/latest/download/echo-dashboard.apk)** — or browse all versions on the [Releases page](https://github.com/filipesr/Echo-Show-8-Dashboard/releases). The web preview links to it too.

### Tech stack

- [Expo](https://expo.dev/) SDK 58 (React Native 0.88, New Architecture) with Expo Router
- TypeScript
- React Native `StyleSheet` with design tokens (`src/lib/theme.ts`), react-native-web
- Open-Meteo forecast and geocoding APIs (client-side, no backend)
- `expo-media-library` (MediaStore), `expo-image` (photo decoding sized to the screen), `expo-brightness`, `react-native-volume-manager`, `@react-native-community/netinfo`
- `lucide-react-native` icons, Space Grotesk + Plus Jakarta Sans fonts

### Quick start

```bash
git clone https://github.com/filipesr/Echo-Show-8-Dashboard.git
cd Echo-Show-8-Dashboard
npm install
cp .env.example .env   # optional: default city, agenda URL

# Development
npx expo start          # press w for web, a for Android (development build)

# Android release APK (local build: JDK 17 + Android SDK), installed via adb
npx expo prebuild --platform android
npm run android:release -- --device <adb-serial>

# Android APK in the cloud (EAS)
npx eas-cli@latest build --platform android --profile preview

# Static web build (output: dist/)
npm run build:web
```

`android/` is generated by `expo prebuild` and not committed: native behavior is configured in `app.json`.

### Environment variables

Build-time **defaults**. On the device everything can be changed in the settings screen, without rebuilding.

| Variable | Default | Description |
|---|---|---|
| `EXPO_PUBLIC_CITY` | `Hernandarias` | City name shown in the top bar |
| `EXPO_PUBLIC_LAT` | `-25.41` | Latitude for weather data |
| `EXPO_PUBLIC_LON` | `-54.63` | Longitude for weather data |
| `EXPO_PUBLIC_AGENDA_URL` | — | JSON endpoint with agenda events and reminders (see [Agenda](#agenda)) |
| `EXPO_PUBLIC_PHOTOS_URL` | `/photos/index.json` | Web only: JSON array of photo URLs for the slideshow |

### Device setup

1. Unlock your Echo Show 8 2nd gen with *saiyaku-athena*, following the [XDA unlock/root/TWRP thread](https://xdaforums.com/t/unlock-root-twrp-unbrick-amazon-echo-show-8-2nd-gen-2021-athena.4804958/)
2. Flash LineageOS 18.1 for athena, following the [XDA ROM thread](https://xdaforums.com/t/rom-unofficial-11-athena-lineageos-18-1-for-the-amazon-echo-show-8-2021.4805400/) ([builds](https://github.com/amazon-oss/releases/releases/tag/lineage-18.1-athena-v0.1))
3. [Download the APK](https://github.com/filipesr/Echo-Show-8-Dashboard/releases/latest/download/echo-dashboard.apk) and install it: `adb install -r echo-dashboard.apk`
4. Press the home button (or `adb shell input keyevent KEYCODE_HOME`) — Android asks which launcher to use
5. Select **Echo Dashboard** and choose "Always"
6. Copy photos to a folder on the device (see below), then tap the **top-left corner 5 times** to open the settings and pick that folder, your city (search it and tap "Principal"; "Adicionar" adds it as an extra badge) and the agenda URL

To get back to the stock launcher: settings → "Trocar launcher padrão".

#### Getting photos onto the device

The Echo Show has no SD card slot and a small user partition (~3 GB). Options:

- [Syncthing](https://syncthing.net/): sync a folder from your PC or phone; new photos show up automatically
- `adb push <folder> /sdcard/Pictures/<Name>/`, then reboot or trigger a media scan

Prefer photos resized to ~1920 px wide: full-size camera files waste storage and decoding time.

#### Troubleshooting

- **`INSTALL_FAILED_INSUFFICIENT_STORAGE`**: Android 11 keeps a free-space reserve, so installs fail well before the disk is full. Free space with `adb shell pm trim-caches 2G`; if not enough, remove updates of unused preinstalled apps (e.g. `adb shell pm uninstall com.google.android.googlequicksearchbox` on a system app removes only its updates)
- **Brightness shows "Auto"**: the device is in automatic brightness mode; changing it in the settings switches to manual. The first change asks for the "modify system settings" permission

### Agenda

Point the agenda URL (settings screen or `EXPO_PUBLIC_AGENDA_URL`) to a JSON file in the format of [`docs/agenda.example.json`](docs/agenda.example.json):

- `events`: `date` (`YYYY-MM-DD`), `time` (`HH:MM`), `title`, optional `subtitle`, `tag` (badge text) and `color` (`cyan`, `amber`, `emerald` or `indigo`)
- `reminders`: `text` and optional `done`

A [GitHub Gist](https://gist.github.com/) raw URL works well (it also allows CORS, required on web). The dashboard polls it every 5 minutes. Use the raw URL **without** the revision hash, so it always serves the latest version.

Example gist ([view](https://gist.github.com/filipesr/7cabff6810db28d495a37c36f5b9c3d0)), ready to paste in the settings:

```
https://gist.githubusercontent.com/filipesr/7cabff6810db28d495a37c36f5b9c3d0/raw/agenda.json
```

### Publishing a release

```bash
# bump "version" in app.json, then:
npx expo prebuild --platform android
cd android && ORG_GRADLE_PROJECT_reactNativeArchitectures=arm64-v8a ./gradlew assembleRelease && cd ..
cp android/app/build/outputs/apk/release/app-release.apk echo-dashboard.apk
gh release create v<version> echo-dashboard.apk --title "v<version>" --notes "..."
```

Keep the asset name `echo-dashboard.apk`: the "latest" download link depends on it. The APK is signed with the default debug keystore of the Expo template (fine for sideloading; updates install over each other because the key never changes).

### Project structure

```
src/
  app/                        # Expo Router
    _layout.tsx               # fonts, settings provider, keep awake, immersive mode
    index.tsx                 # dashboard (mockup frame on web), idle timer, secret corner
    slideshow.tsx             # photo screensaver
    settings.tsx              # main/extra cities, agenda, photo folder, brightness/volume, Android shortcuts
    +html.tsx                 # web only: HTML shell of the static export
  components/
    Dashboard.tsx             # 960x600 dp canvas scaled to fit (1280x800 px on the device)
    TopBar.tsx, Card.tsx, Clock.tsx, WeatherCurrent.tsx, HourlyForecast.tsx,
    DailyForecast.tsx, Agenda.tsx, WeatherIcon.tsx
    DeviceFrame.tsx           # web preview mockup
    SecretCorner.tsx          # 5 taps → settings (the device has no navigation buttons)
  hooks/
    useSettings.tsx           # settings context, persisted with AsyncStorage
    useCachedData.ts          # polling + offline cache (used by useWeather, useAgenda)
    useClock.ts, useKioskMode.ts, useSystemStatus.ts (brightness, volume, Wi-Fi)
  lib/
    weather.ts                # Open-Meteo fetch, weather code mapping
    agenda.ts, geocoding.ts, settings.ts, theme.ts
    photos.ts / photos.web.ts # MediaStore folders (Android) / JSON list (web)
  types/
public/                       # web only: manifest, icons, photos/
scripts/photos-index.js       # writes public/photos/index.json for the web slideshow
docs/
  agenda.example.json         # agenda file format
  screens/                    # visual design reference (Stitch mockup, DESIGN.md)
```

### Design

The visual design follows the mockup in [`docs/screens/`](docs/screens/) (generated with Stitch): dark navy canvas, glass-like cards, cyan/amber accents, Space Grotesk for numbers and Plus Jakarta Sans for text.

The app icon also comes from Stitch ([`docs/ico.zip`](docs/ico.zip)). The sizes in `assets/images/` (app icon, Android adaptive foreground, splash, favicon) and `public/icon-*.png` (web) are generated from it; the adaptive icon background is `#0e131e`.

### Why not Home Assistant?

TECHO5 and similar projects turn the Echo Show into a great Home Assistant satellite — but they require a separate server running 24/7. This project takes a different approach: everything runs on the device itself (or as a static web page), with no infrastructure to maintain. Just weather from a free API, your agenda from a JSON file, photos from the device, and a clock.

### Supported devices

Primarily designed for the Echo Show 8 2nd gen (1280×800, LineageOS 18.1 / Android 11), but works on any Android 7.0+ device as a launcher and on any browser as a web page.

### Credits

This project only exists because of the work published by the XDA community:

- [Unlock / root / TWRP / unbrick — Amazon Echo Show 8 2nd gen (2021, athena)](https://xdaforums.com/t/unlock-root-twrp-unbrick-amazon-echo-show-8-2nd-gen-2021-athena.4804958/) (*saiyaku-athena*)
- [\[ROM\]\[UNOFFICIAL\]\[11\] LineageOS 18.1 for the Amazon Echo Show 8 (2021)](https://xdaforums.com/t/rom-unofficial-11-athena-lineageos-18-1-for-the-amazon-echo-show-8-2021.4805400/)
- [XDA Forums — Amazon Echo](https://xdaforums.com/f/amazon-echo.6148/)

Thanks to the authors and contributors of these threads. Also: weather data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), icons by [Lucide](https://lucide.dev/), fonts [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (SIL Open Font License), visual design and icon generated with [Stitch](https://stitch.withgoogle.com/).

### License

[MIT](LICENSE) © 2026 Filipe Salvarez Rezende — free to use, copy, modify and distribute (including commercially), as long as the copyright notice with the original author is kept.
