# Publishing a release

```bash
# bump "version" in app.json, then:
npx expo prebuild --platform android
cd android && ORG_GRADLE_PROJECT_reactNativeArchitectures=arm64-v8a ./gradlew assembleRelease && cd ..
cp android/app/build/outputs/apk/release/app-release.apk echo-dashboard.apk
gh release create v<version> echo-dashboard.apk --title "v<version>" --notes "..."
```

Keep the asset name `echo-dashboard.apk`: the "latest" download link (README and the web preview, `src/components/DeviceFrame.tsx`) depends on it. The APK is signed with the default debug keystore of the Expo template (fine for sideloading; updates install over each other because the key never changes).

A cloud build is also possible with EAS (`eas.json` has `preview` and `production` profiles, both producing an APK):

```bash
npx eas-cli@latest build --platform android --profile preview
```
