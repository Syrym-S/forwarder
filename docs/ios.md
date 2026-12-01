# Сборка Forwarder для iOS

Используйте macOS с Xcode и установленным iOS SDK. Для запуска приложения
в симуляторе установите iOS Simulator Runtime через настройки Xcode.
Для npm используйте Node.js 24.12 или новее, как требуют зависимости Firebase.
`npm ci` устанавливает версии из файла блокировки.

Задайте HTTPS-адреса API с путём, оканчивающимся на `/wp-json`,
в `.env.local` или передайте их через окружение.
`VITE_API_URL_DEV` используется для staging, `VITE_API_URL_PROD` для production.
`VITE_API_URL` переопределяет адрес для выбранного режима.

| Команда | Результат |
| --- | --- |
| `npm run ios:sync` | Собирает staging и синхронизирует ресурсы и плагины iOS |
| `npm run ios:sync:prod` | Собирает и синхронизирует production |
| `npm run ios:open` | Синхронизирует staging и открывает проект в Xcode |
| `npm run ios:open:prod` | Синхронизирует production и открывает проект в Xcode |
| `npm run ios:simulator` | Собирает staging без подписи в `ios/App/build/Build/Products/Debug-iphonesimulator/App.app` |
| `npm run ios:archive:prod` | Создаёт подписанный Release-архив `ios/App/output/Forwarder.xcarchive` |

Чтобы запустить приложение в симуляторе, откройте его через `npm run ios:open`,
выберите симулятор в Xcode и нажмите Run. Для устройства и архива выберите
свою Apple Developer Team в **App → Signing & Capabilities**.
Архив можно открыть в Xcode Organizer для экспорта или загрузки.

Цель `App` настроена на iPhone с iOS 15.0 или новее. Идентификатор
приложения `kz.logistics.forwarder`. Нативные зависимости подключены через
Swift Package Manager. Каталог иконок Xcode содержит фирменную иконку
360 Logistics в формате PNG 1024 × 1024 без прозрачности.

Общая конфигурация Vite создаёт `dist-mobile/` для Android и iOS. Команды
синхронизации заново собирают в неё выбранный режим и копируют файлы в
нативный проект. Выполняйте эти команды последовательно в одной рабочей копии.

В режиме `prod` JavaScript обфусцируется через `javascript-obfuscator` после
минификации и удаления логов; source maps не создаются. Это включено в
`ios:sync:prod`, `ios:open:prod` и `ios:archive:prod`. Staging собирается без
обфускации. Нативный Swift-код эта настройка не обфусцирует.

Для push-уведомлений включите **Push Notifications** для App ID
`kz.logistics.forwarder` в Apple Developer и загрузите ключ APNs в настройках
Cloud Messaging соответствующего iOS-приложения в Firebase. Debug использует
среду APNs development, Release использует production.

Приложение получает FCM-токен через `@capacitor-firebase/messaging`
и регистрирует его в сервисе уведомлений с `device: "ios"`.
Для видимых уведомлений в фоне сервис должен отправлять для таких токенов
FCM `notification` или APNs `aps.alert`. Ссылка для перехода передаётся
в `data.link`. Web и Android продолжают получать data-only сообщения.

Проверяйте доставку на подписанной сборке на iPhone. Включите уведомления,
сверните приложение, отправьте видимое уведомление на его FCM-токен
и проверьте переход по нажатию.
