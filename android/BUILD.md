# Сборка APK

Android-версия — это оболочка WebView вокруг тех же файлов приложения. Сборка без Gradle (Ubuntu):

```
sudo apt install android-sdk-platform-23 aapt apksigner dalvik-exchange zipalign
```

1. Папка `assets/`: все файлы приложения из корня репозитория + `android.js`. В `assets/index.html` подключите `<script src="android.js"></script>` перед `core.js`.
2. `aapt package -f -m -J gen -M AndroidManifest.xml -S res -A assets -I android.jar -F app.unsigned.apk`
3. `javac --release 8 -d obj -classpath android.jar src/kz/myfin/app/MainActivity.java gen/kz/myfin/app/R.java`
4. `dalvik-exchange --dex --output=classes.dex obj`, затем `aapt add app.unsigned.apk classes.dex`
5. `zipalign -f 4 app.unsigned.apk app.aligned.apk` и `apksigner sign ...`

Обновления подписывайте тем же ключом и увеличивайте `versionCode`, иначе приложение придётся удалить, и данные на телефоне пропадут. Ключ подписи в репозиторий не кладётся.
