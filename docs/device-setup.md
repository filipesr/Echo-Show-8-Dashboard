# Device setup — Echo Show 8 2nd gen

1. Unlock your Echo Show 8 2nd gen with *saiyaku-athena*, following the [XDA unlock/root/TWRP thread](https://xdaforums.com/t/unlock-root-twrp-unbrick-amazon-echo-show-8-2nd-gen-2021-athena.4804958/)
2. Flash LineageOS 18.1 for athena, following the [XDA ROM thread](https://xdaforums.com/t/rom-unofficial-11-athena-lineageos-18-1-for-the-amazon-echo-show-8-2021.4805400/) ([builds](https://github.com/amazon-oss/releases/releases/tag/lineage-18.1-athena-v0.1))
3. [Download the APK](https://github.com/filipesr/Echo-Show-8-Dashboard/releases/latest/download/echo-dashboard.apk) and install it: `adb install -r echo-dashboard.apk`
4. Press the home button (or `adb shell input keyevent KEYCODE_HOME`) — Android asks which launcher to use
5. Select **Echo Dashboard** and choose "Always"
6. Copy photos to a folder on the device (see below), then tap the **top-left corner 5 times** to open the settings and pick that folder, your city (search it and tap "Principal"; "Adicionar" adds it as an extra badge) and the agenda URL

To get back to the stock launcher: settings → "Trocar launcher padrão".

## Getting photos onto the device

The Echo Show has no SD card slot and a small user partition (~3 GB). Options:

- [Syncthing](https://syncthing.net/): sync a folder from your PC or phone; new photos show up automatically
- `adb push <folder> /sdcard/Pictures/<Name>/`, then reboot or trigger a media scan

Prefer photos resized to ~1920 px wide: full-size camera files waste storage and decoding time.

## Troubleshooting

- **`INSTALL_FAILED_INSUFFICIENT_STORAGE`**: Android 11 keeps a free-space reserve, so installs fail well before the disk is full. Free space with `adb shell pm trim-caches 2G`; if not enough, remove updates of unused preinstalled apps (e.g. `adb shell pm uninstall com.google.android.googlequicksearchbox` on a system app removes only its updates)
- **Brightness shows "Auto"**: the device is in automatic brightness mode; changing it in the settings switches to manual. The first change asks for the "modify system settings" permission
