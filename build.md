- `npm run build:android` — собрать интерфейс для staging.
- `npm run build:android:prod` — собрать интерфейс для production.
- `npm run android:sync` — собрать и перенести staging-интерфейс в Android-проект.
- `npm run android:sync:prod` — собрать и перенести production-интерфейс в Android-проект.
- `npm run android:open` — подготовить staging и открыть Android Studio.
- `npm run android:open:prod` — подготовить production и открыть Android Studio.
- `npm run android:run` — установить и запустить debug-приложение со staging API.
- `npm run android:run:prod` — установить и запустить debug-приложение с production API.
- `npm run android:apk` — собрать debug APK для staging.
- `npm run android:apk:prod` — собрать release APK для production.
- `npm run android:aab:prod` — собрать release AAB для Google Play.
- `npm run android:test:push` — запустить тесты локального показа push-уведомлений.
- `npm run android:push:demo` — показать тестовое уведомление в установленном debug-приложении.

Production-интерфейс Android и iOS автоматически обфусцируется; Android release
также использует R8 для Java-кода и удаления неиспользуемых ресурсов.
После релизной Android-сборки сохраняйте `android/app/build/outputs/mapping/release/mapping.txt`
вместе с APK/AAB для расшифровки ошибок. Staging-интерфейс и нативный Android
debug-код остаются без обфускации.

Мобильная сборка использует `VITE_API_URL_DEV` (staging) и
`VITE_API_URL_PROD` (production) из существующего `.env.ftp`, если адрес не задан
в `.env`, `.env.local`, файле выбранного режима или переменных окружения.
`VITE_API_URL` позволяет переопределить адрес для любой мобильной сборки.
Адрес должен использовать HTTPS и заканчиваться на `/wp-json`.
