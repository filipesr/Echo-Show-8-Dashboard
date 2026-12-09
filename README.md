# Echo Dashboard

A universal Expo app that replaces the home screen on jailbroken Amazon Echo Show 8 devices running LineageOS — or runs as a web dashboard in any browser — with a clock, live weather, a weekly agenda and a photo slideshow. No server, no Home Assistant, no subscriptions.

**Demo:** https://echo-show.fsrezende.com.br/

![Screenshot — Echo Dashboard](screenshot.png)

## What it is

Built as an Android launcher, it starts automatically when the device boots, locks to landscape fullscreen, reads your photos from a folder on the device, and shows a clean dashboard with live weather and your agenda.

![Echo Dashboard running on an Echo Show 8 (2nd gen) with LineageOS](docs/photo-echo-show.jpeg)

> Shared on XDA: **[Echo Show 8 2nd gen — standalone smart dashboard, no Home Assistant required](https://xdaforums.com/t/sharing-echo-show-8-2nd-gen-standalone-smart-dashboard-no-home-assistant-required.4808106/)** — questions, feedback and photos of your setup are welcome there.
>
> The full story: **[From e-waste to smart dashboard: replacing Amazon's OS on the Echo Show 8](https://www.linkedin.com/pulse/from-e-waste-smart-dashboard-replacing-amazons-os-8-salvarez-rezende-sh7vf/)** (LinkedIn article documenting the whole process).

Amazon's Echo Show devices are capable hardware — a good 8" screen, decent speakers, always plugged in — held back by ads, telemetry and a locked-down OS. That changed when the XDA community published a way to free them: the [*saiyaku-athena* unlock / root / TWRP / unbrick](https://xdaforums.com/t/unlock-root-twrp-unbrick-amazon-echo-show-8-2nd-gen-2021-athena.4804958/) for the Echo Show 8 2nd gen (2021, "athena"), and an [unofficial LineageOS 18.1 (Android 11) ROM](https://xdaforums.com/t/rom-unofficial-11-athena-lineageos-18-1-for-the-amazon-echo-show-8-2021.4805400/) that turns it into a regular Android tablet. With plain Android running, the device still lacked a glanceable, always-on home screen for the kitchen or the nightstand. This project is that missing piece — a launcher built for the Echo Show 8's 1280×800 screen, with no cloud account or server behind it. Follow and support the community in the [XDA Amazon Echo forum](https://xdaforums.com/f/amazon-echo.6148/).

**Why not Home Assistant?** TECHO5 and similar projects turn the Echo Show into a great Home Assistant satellite — but they require a separate server running 24/7. Here everything runs on the device itself (or as a static web page): weather from a free API, your agenda from a JSON file, photos from the device, and a clock.

Primarily designed for the Echo Show 8 2nd gen (1280×800, LineageOS 18.1 / Android 11); it also works as a launcher on other Android devices and as a web page in any browser.

## Features

- **Android launcher** — replaces the home screen, boots straight into the dashboard, keeps the screen awake
- **24h clock** with live seconds, weekday, full date in Portuguese and ISO week number
- **Current weather** via [Open-Meteo](https://open-meteo.com/) (free, no API key): temperature, feels-like, today's min/max, wind, rain chance and humidity; refreshed every 15 minutes
- **Extra cities** — up to 3 cities as badges next to the main one in the top bar; tap one to see its forecast (goes back to the main city when the slideshow or settings open)
- **Hourly forecast** — next 8 hours with rain chance
- **Daily forecast** — today + next 4 days with min/max temperature bars
- **Weekly agenda** — events and reminders from a JSON file you host anywhere (e.g. a GitHub Gist), polled every 5 minutes, with a "next event in X min" countdown
- **Photo slideshow** screensaver after 5 minutes idle (or on demand): 3s crossfade, 10s per photo, small clock overlay; any touch goes back
- **Settings screen** (5 taps on the top-left corner): main and extra cities, agenda URL, photo folder, brightness, volume, Wi-Fi status and Android shortcuts
- **Offline support** — the last weather and agenda responses are cached on the device
- **Web preview** — on desktop browsers, the dashboard runs inside an Echo Show 8 mockup with a link to the latest APK

### Agenda format

Point the agenda URL (settings screen or `EXPO_PUBLIC_AGENDA_URL`) to a JSON file in the format of [`docs/agenda.example.json`](docs/agenda.example.json):

- `events`: `date` (`YYYY-MM-DD`), `time` (`HH:MM`), `title`, optional `subtitle`, `tag` (badge text) and `color` (`cyan`, `amber`, `emerald` or `indigo`)
- `reminders`: `text` and optional `done`

A [GitHub Gist](https://gist.github.com/) raw URL works well (it also allows CORS, required on web). Use the raw URL **without** the revision hash, so it always serves the latest version. Example gist ([view](https://gist.github.com/filipesr/7cabff6810db28d495a37c36f5b9c3d0)), ready to paste in the settings:

```
https://gist.githubusercontent.com/filipesr/7cabff6810db28d495a37c36f5b9c3d0/raw/agenda.json
```

## Architecture

One codebase, three ways to run it:

| Target | How it runs | Photos source | Deploy |
|---|---|---|---|
| **Android APK** | Home screen launcher (`HOME` intent filter in `app.json`), landscape, immersive fullscreen, keep-awake | Folder chosen in the settings (Android MediaStore) | `adb install` |
| **Web (Vercel)** | Static export with the Echo Show mockup | `public/photos/` or `EXPO_PUBLIC_PHOTOS_URL` | `npm run build:web` |
| **Web on a device** | Fullscreen, no mockup: open with `?kiosk` or install as PWA | Same as web | Any kiosk browser (e.g. Fully Kiosk) |

There is no backend: Open-Meteo forecast and geocoding are called from the client, the agenda is a static JSON, and settings live in AsyncStorage. Platform differences are isolated in files like `photos.ts` / `photos.web.ts`. The dashboard is a fixed 960×600 dp canvas scaled to fit (1280×800 px on the device).

Design: the visual design follows a Stitch mockup in [`docs/screens/`](docs/screens/) (zip with HTML, PNG and `DESIGN.md`): dark navy canvas, glass-like cards, cyan/amber accents, Space Grotesk for numbers and Plus Jakarta Sans for text. The app icon also comes from Stitch ([`docs/ico.zip`](docs/ico.zip)); the sizes in `assets/images/` and `public/icon-*.png` are generated from it, and the adaptive icon background is `#0e131e`.

## Stack

| Layer | Technology |
| --- | --- |
| App | Expo SDK 58 (React Native 0.88, React 19) with Expo Router, TypeScript 6 |
| Web | react-native-web 0.21, static export |
| Styling | React Native `StyleSheet` with design tokens (`src/lib/theme.ts`), Space Grotesk + Plus Jakarta Sans, `lucide-react-native` icons |
| Device APIs | `expo-media-library` (MediaStore), `expo-image`, `expo-brightness`, `expo-keep-awake`, `expo-navigation-bar`, `react-native-volume-manager`, `@react-native-community/netinfo` |
| Storage | `@react-native-async-storage/async-storage` |
| Data | Open-Meteo forecast and geocoding APIs (client-side) |

## Project structure

```
src/
  app/                        # Expo Router
    _layout.tsx               # fonts, settings provider, keep awake, immersive mode
    index.tsx                 # dashboard (mockup frame on web), idle timer, secret corner
    slideshow.tsx             # photo screensaver
    settings.tsx              # cities, agenda, photo folder, brightness/volume, Android shortcuts
    +html.tsx                 # web only: HTML shell of the static export
  components/                 # Dashboard (scaled canvas), TopBar, Clock, weather cards, Agenda,
                              # DeviceFrame (web mockup), SecretCorner (5 taps → settings)
  hooks/                      # useSettings, useCachedData (polling + offline cache), useWeather,
                              # useAgenda, useClock, useKioskMode, useSystemStatus
  lib/                        # weather, geocoding, agenda, settings, theme, photos(.web)
  types/
public/                       # web only: manifest, icons, photos/
scripts/photos-index.js       # writes public/photos/index.json for the web slideshow
docs/                         # agenda example, design mockups, device setup, release guide
```

## Running locally

Requires Node.js and npm (`package-lock.json`); for local Android builds, JDK 17 and the Android SDK.

```bash
npm install
cp .env.example .env   # optional: default city, agenda URL

npx expo start          # press w for web, a for Android (development build)

# Android release APK (local build), installed via adb
npx expo prebuild --platform android
npm run android:release -- --device <adb-serial>
```

`android/` is generated by `expo prebuild` and not committed: native behavior is configured in `app.json`.

Environment variables are build-time **defaults**; on the device everything can be changed in the settings screen, without rebuilding.

| Variable | Default | Description |
|---|---|---|
| `EXPO_PUBLIC_CITY` | `Hernandarias` | City name shown in the top bar |
| `EXPO_PUBLIC_LAT` | `-25.41` | Latitude for weather data |
| `EXPO_PUBLIC_LON` | `-54.63` | Longitude for weather data |
| `EXPO_PUBLIC_AGENDA_URL` | — | JSON endpoint with agenda events and reminders (see [Agenda format](#agenda-format)) |
| `EXPO_PUBLIC_PHOTOS_URL` | `/photos/index.json` | Web only: JSON array of photo URLs for the slideshow |

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` / `npm run web` | Expo dev server (all platforms / web) |
| `npm run android:release` | Release build for arm64-v8a via `expo run:android --variant release` |
| `npm run photos:index` | Writes `public/photos/index.json` from the images in `public/photos/` |
| `npm run build:web` | `photos:index` + static web export to `dist/` |
| `npm run lint` / `npm run typecheck` | ESLint / `tsc --noEmit` |

## Deploy

- **Web:** Vercel with `vercel.json` (`npm run build:web`, output `dist/`, clean URLs).
- **Android:** **[download the latest APK](https://github.com/filipesr/Echo-Show-8-Dashboard/releases/latest/download/echo-dashboard.apk)** or browse the [Releases page](https://github.com/filipesr/Echo-Show-8-Dashboard/releases). How releases are built (locally or with EAS) is in [docs/release.md](docs/release.md).

## Documentation

- [docs/device-setup.md](docs/device-setup.md) — unlocking the Echo Show, installing the launcher, getting photos onto the device, troubleshooting
- [docs/release.md](docs/release.md) — building and publishing the APK
- [docs/agenda.example.json](docs/agenda.example.json) — agenda file format

### Credits

This project only exists because of the work published by the XDA community:

- [Unlock / root / TWRP / unbrick — Amazon Echo Show 8 2nd gen (2021, athena)](https://xdaforums.com/t/unlock-root-twrp-unbrick-amazon-echo-show-8-2nd-gen-2021-athena.4804958/) (*saiyaku-athena*)
- [\[ROM\]\[UNOFFICIAL\]\[11\] LineageOS 18.1 for the Amazon Echo Show 8 (2021)](https://xdaforums.com/t/rom-unofficial-11-athena-lineageos-18-1-for-the-amazon-echo-show-8-2021.4805400/)
- [XDA Forums — Amazon Echo](https://xdaforums.com/f/amazon-echo.6148/)

Also: weather data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), icons by [Lucide](https://lucide.dev/), fonts [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (SIL Open Font License), visual design and icon generated with [Stitch](https://stitch.withgoogle.com/).

## License

[MIT](LICENSE) © 2026 Filipe Salvarez Rezende — free to use, copy, modify and distribute (including commercially), as long as the copyright notice with the original author is kept.
