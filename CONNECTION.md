# Connection help · Elet Media

[English](#english) · [Помощь на русском](#ru) · [Install or update](INSTALL.md) · [Privacy](PRIVACY.md#optional-vless-profile)

## English

**Start with Direct.** No VLESS profile is required to install or update Elet Media. If a YouTube search or HDRezka request fails, check the car’s connection first. While parked in P, try the [sync timer](INSTALL.md#first-minute-in-the-app) and repeat the same search. Test search and playback separately.

In 0.4.97 a connection tip can appear when Elet is reachable but a request to one of these services fails. The tip does not establish why it failed. Empty results, sign-in errors and certificate errors need separate checks. Never ignore a certificate warning.

### Optional profile

Since 0.4.96 you can use one personal VLESS link with **TCP and TLS**. REALITY, Vision, WebSocket and subscription lists are unsupported. The profile and service routes start off. Use only a provider you trust. Both the phone and the head unit must reach Elet for pairing.

1. Park in P. Open **Settings → Technical → VLESS connection → Add a profile**. Use only the QR code on your own display.
2. On your phone, check that the page uses HTTPS and the host is exactly **elet-updates.elet.ai**. Use a trusted browser. Paste your profile on that page only.
3. Compare all six digits on both screens. Choose **Cancel** if they differ or you did not start the transfer. Otherwise choose **Save** on the vehicle display. If the code expires, request a new QR.
4. Choose the services and turn on the profile. Leave **VK Video** on **Direct** for guest playback. YouTube uses the native player path. Some browser features and the YouTube Data API are unavailable through this route.
5. **Test connection** measures a request to Elet through your server. It cannot confirm that a particular video will play. If you already use VLESS, check the selected server and try again. Choose **Direct** for a service to compare results.

**Keep the link, QR, pairing URL, six digits and screenshots private, even with support.** The app stores the profile on the head unit without extra encryption at rest. Choose **Delete profile** before handing over the car. If exposed, revoke access with your provider. [How pairing works and what is stored](PRIVACY.md#optional-vless-profile)

For [private feedback](INSTALL.md#send-a-private-result), include the version, service, Direct or VLESS, the step that failed and a short description. Leave out the search terms and account details.

## RU

**Сначала проверьте прямое подключение.** Для установки и обновления Elet Media профиль VLESS не требуется. Если не работает поиск YouTube или запрос к HDRezka, проверьте интернет на головном устройстве. На стоянке в P запустите [таймер со звуком](INSTALL.md#first-minute-in-the-app) и повторите тот же поиск. Поиск и запуск видео проверяйте отдельно.

В 0.4.97 приложение может показать подсказку, если Elet доступен, а запрос к площадке не прошёл. Подсказка не устанавливает причину сбоя. Пустую выдачу, ошибки входа и сертификата проверяйте отдельно. Не игнорируйте предупреждения о сертификате.

### Как добавить свой профиль

Начиная с 0.4.96 поддерживается одна ссылка VLESS с **TCP и TLS**. REALITY, Vision, WebSocket и подписки не поддерживаются. По умолчанию профиль и маршруты выключены. Выбирайте поставщика, которому доверяете. Для сопряжения нужен доступ к Elet с телефона и головного устройства.

1. На стоянке в P откройте **Настройки → Технические → Подключение VLESS → Добавить профиль**. Сканируйте QR только с экрана своей машины.
2. На телефоне проверьте HTTPS и точное имя сайта **elet-updates.elet.ai**. Используйте доверенный браузер. Вставьте ссылку на профиль только на этой странице.
3. Сверьте все шесть цифр на обоих экранах. Если коды разные или вы ничего не отправляли, выберите **Отмена**. Если всё совпало, нажмите **Сохранить** в машине. Если время вышло, запросите новый QR.
4. Выберите площадки и включите профиль. Для гостевого просмотра VK Видео оставьте **Напрямую**. YouTube использует встроенный плеер. Часть браузерных функций и YouTube Data API через этот маршрут недоступны.
5. **Проверить связь** измеряет время запроса к Elet через ваш сервер. Доступность конкретного видео проверяйте отдельно. Если профиль уже включён, проверьте выбранный сервер. Для сравнения выберите **Напрямую** у нужной площадки.

### Что происходит с данными

На передачу даётся до двух минут. Страница Elet в браузере телефона шифрует ссылку с помощью одноразового ключа из QR. Сервер получает идентификатор передачи и зашифрованное сообщение. Оно хранится в памяти до первого получения или до истечения 12 секунд. Служебная отметка без сообщения препятствует повторной передаче до 120 секунд. При обрыве после выдачи понадобится новый QR.

Код страницы загружается с Elet. Совпадение цифр помогает проверить передачу, но не гарантирует безопасность кода страницы. В сетевых журналах, у Cloudflare и хостинга могут оставаться IP-адрес, время и путь запроса. Поставщик VLESS может видеть адреса назначения и объём трафика выбранных площадок. Настройки сети BMW, Store и обновления остаются независимыми.

**Не передавайте ссылку на профиль, QR, адрес сопряжения, код или снимки экрана даже поддержке.** После подтверждения приложение сохраняет профиль в отдельном файле на головном устройстве без дополнительного шифрования на диске. Перед передачей машины выберите **Удалить профиль**. Если данные попали к постороннему, отзовите доступ у поставщика.

Для [закрытого отзыва](INSTALL.md#send-a-private-result) достаточно версии, площадки, режима подключения, шага и краткого описания ошибки. Не указывайте поисковые запросы и данные аккаунта.
