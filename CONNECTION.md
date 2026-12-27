# Connection help · Elet Media

[English](#english) · [Помощь на русском](#ru) · [Install or update](INSTALL.md) · [Privacy](PRIVACY.md#optional-vless-profile)

## English

**Start with Direct.** No VLESS profile is required to install or update Elet Media. If a YouTube search or HDRezka request fails, check the car’s connection first. While parked in P, try the [sync timer](INSTALL.md#first-minute-in-the-app) and repeat the same search. Test search and playback separately.

Since 0.4.97 a connection tip can appear when Elet is reachable but a request to one of these services fails. The tip does not establish why it failed. Empty results, sign-in errors and certificate errors need separate checks. Never ignore a certificate warning.

### Optional profile

Since 0.4.96 you can use one personal VLESS link with **TCP and TLS**. Use a provider-issued link with an explicit port and a valid TLS server name. TCP with ordinary TLS worked in profile checks on ports 443 and 8443. REALITY, Vision, XHTTP, WebSocket, Hysteria2 and subscription lists are unsupported. If the link is rejected, ask for a compatible profile. Removing fields from the link cannot change the server. The profile and service routes start off. Use only a provider you trust. Both the phone and the head unit must reach Elet for pairing.

1. Park in P. Open **Settings → Technical → VLESS connection → Add a profile**. Use only the QR code on your own display.
2. On your phone, check that the page uses HTTPS and the host is exactly **elet-updates.elet.ai** for the standard QR or **pair-direct.elet.ai** for the [alternate QR](#alternate-qr-code) in 0.4.98. Stop on any other host or certificate warning. Use a trusted browser. Paste your profile on that page only.
3. Compare all six digits on both screens. Choose **Cancel** if they differ or you did not start the transfer. Otherwise choose **Save** on the vehicle display. If the code expires, request a new QR.
4. Choose the services and turn on the profile. Leave **VK Video** on **Direct** for guest playback. YouTube uses the native player path. Some browser features and the YouTube Data API are unavailable through this route.
5. **Test connection** measures a request to Elet through your server. It cannot confirm that a particular video will play. If you already use VLESS, check the selected server and try again. Choose **Direct** for a service to compare results.

### Alternate QR code

If the standard page won’t open on your phone, select **Alternate QR code** on the vehicle display in 0.4.98. The app can also switch automatically before showing the QR. Look for **Using the alternate address**. Close the old page, scan the new QR and check for **pair-direct.elet.ai** over HTTPS. Switching generates a new transfer ID and key. Compare the six digits again before saving. Leaving P cancels pairing.

**Keep the link, QR, pairing URL, six digits and screenshots private, even with support.** The app stores the profile on the head unit without extra encryption at rest. Choose **Delete profile** before handing over the car. If exposed, revoke access with your provider. [How pairing works and what is stored](PRIVACY.md#optional-vless-profile)

For [private feedback](INSTALL.md#send-a-private-result), include the version, service, Direct or VLESS, the step that failed and a short description. Leave out the search terms and account details.

## RU

**Сначала проверьте прямое подключение.** Для установки и обновления Elet Media профиль VLESS не требуется. Если не работает поиск YouTube или запрос к HDRezka, проверьте интернет на головном устройстве. На стоянке в P запустите [таймер со звуком](INSTALL.md#first-minute-in-the-app) и повторите тот же поиск. Поиск и запуск видео проверяйте отдельно.

С версии 0.4.97 приложение может показать подсказку, если Elet доступен, а запрос к площадке не прошёл. Подсказка не устанавливает причину сбоя. Пустую выдачу, ошибки входа и сертификата проверяйте отдельно. Не игнорируйте предупреждения о сертификате.

### Как добавить свой профиль

Начиная с 0.4.96 поддерживается одна ссылка VLESS с **TCP и TLS**. В ссылке должны быть указаны порт и корректное имя сервера TLS. Проверка формата прошла для TCP с обычным TLS на портах 443 и 8443. REALITY, Vision, XHTTP, WebSocket, Hysteria2 и подписки не поддерживаются. Если ссылка не подходит, запросите совместимый профиль у поставщика. Удаление полей из ссылки не меняет настройки сервера. По умолчанию профиль и маршруты выключены. Выбирайте поставщика, которому доверяете. Для сопряжения нужен доступ к Elet с телефона и головного устройства.

1. На стоянке в P откройте **Настройки → Технические → Подключение VLESS → Добавить профиль**. Сканируйте QR только с экрана своей машины.
2. На телефоне проверьте HTTPS и точное имя сайта. Для основного QR это **elet-updates.elet.ai**, для резервного в 0.4.98 — **pair-direct.elet.ai**. Если адрес другой или есть предупреждение о сертификате, закройте страницу. Используйте доверенный браузер. Вставьте ссылку на профиль только на этой странице.
3. Сверьте все шесть цифр на обоих экранах. Если коды разные или вы ничего не отправляли, выберите **Отмена**. Если всё совпало, нажмите **Сохранить** в машине. Если время вышло, запросите новый QR.
4. Выберите площадки и включите профиль. Для гостевого просмотра VK Видео оставьте **Напрямую**. YouTube использует встроенный плеер. Часть браузерных функций и YouTube Data API через этот маршрут недоступны.
5. **Проверить связь** измеряет время запроса к Elet через ваш сервер. Доступность конкретного видео проверяйте отдельно. Если профиль уже включён, проверьте выбранный сервер. Для сравнения выберите **Напрямую** у нужной площадки.

### Резервный QR-код

Если страница не открывается на телефоне, в 0.4.98 нажмите **Резервный QR-код** на экране машины. До показа QR приложение может само выбрать резервный адрес. На экране появится **Подключение через резервный адрес**. Закройте старую страницу, отсканируйте новый QR и проверьте HTTPS и адрес **pair-direct.elet.ai**. При смене адреса создаются новый ключ и идентификатор. Ещё раз сверьте шесть цифр до сохранения. При выходе из P передача отменяется.

### Что происходит с данными

На передачу даётся до двух минут. Страница Elet в браузере телефона шифрует ссылку с помощью одноразового ключа из QR. Сервер получает идентификатор передачи и зашифрованное сообщение. Оно хранится в памяти до первого получения или до истечения 12 секунд. Служебная отметка без сообщения препятствует повторной передаче до 120 секунд. При обрыве после выдачи понадобится новый QR.

Код страницы загружается с Elet. Совпадение цифр помогает проверить передачу, но не гарантирует безопасность кода страницы. Основной адрес работает через Cloudflare, резервный соединяется с Elet напрямую. В сетевых журналах могут остаться IP-адрес и время запроса. При сбое основного соединения приложение также может обратиться к GitHub для проверки связи или загрузки обновления. Поставщик VLESS может видеть адреса назначения и объём трафика выбранных площадок. Настройки сети BMW, Store и обновления остаются независимыми.

**Не передавайте ссылку на профиль, QR, адрес сопряжения, код или снимки экрана даже поддержке.** После подтверждения приложение сохраняет профиль в отдельном файле на головном устройстве без дополнительного шифрования на диске. Перед передачей машины выберите **Удалить профиль**. Если данные попали к постороннему, отзовите доступ у поставщика.

**Статистика поиска.** В первом диалоге 0.4.98 согласие на статистику использования включает и итоги поиска. Согласие из прошлой версии само по себе их не включает. В **Настройки → Приватность** можно отключить **Включать итоги поиска в статистику** и посмотреть сводку в **Статистика поиска**. Elet получает суточные счётчики по площадкам без текста запроса. Для самого поиска запрос передаётся выбранным площадкам.

Для [закрытого отзыва](INSTALL.md#send-a-private-result) достаточно версии, площадки, режима подключения, шага и краткого описания ошибки. Не указывайте поисковые запросы и данные аккаунта.
