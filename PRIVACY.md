# Privacy in the pilot

[Overview](README.md) · [Security reports](SECURITY.md)

Open **Settings → Privacy** to inspect what you share. On a fresh profile the three options below are off. **No thanks** on the first screen declines both daily reports. Monthly counting has its own control.

![Privacy settings in the emulator. Diagnostics, usage statistics and monthly active installations are off.](assets/privacy-en.png)

## Optional sharing with Elet

| Setting | What the app can send |
| --- | --- |
| Share diagnostics | Counts of launches, playback attempts, first frames, failures, crashes and Park blocks, plus stall duration and startup time ranges |
| Share usage statistics | Minutes watched and starts by source, plus starts by video resolution |
| Monthly active installations | A random token and the UTC month. The token can be sent again on active days and changes each month. It contains no VIN or viewing history. |

Daily summaries carry the app version, UTC day and a random report number. They omit persistent identifiers, account details, titles and viewing history. Use the two preview rows to inspect today's counters.

The local queue covers today and the previous seven UTC days, with up to eight entries. Turning off a category clears its queue. The metrics service is designed to expire daily totals and report IDs 30 days after receipt. Turning sharing off does not recall earlier reports.

The stated retention period for a monthly token is up to 30 days after its last receipt. Turning the option off clears the local token. After a send attempt, turning it back on may take effect next month.

## What still happens with sharing off

**On the head unit.** Settings, recent titles, playback positions, downloaded files, session data and local diagnostics can remain on the device. Other people with access to it may see them.

**After an interruption.** A separate option under **Settings → Support → Offer a report after an interruption** is on by default. It saves a diagnostic snapshot locally so you can review it if the app stops unexpectedly. Turning it off clears that snapshot. Saving it does not send a report.

**Network requests.** Search, playback and sign-in can send queries, video requests and session information to providers. Installation and update checks contact distribution services. Automatic update checks are on by default and can run at startup. You can turn them off under **Settings → Support → App update → Auto-check**.

Connectivity checks may contact Elet and Google Public DNS. If the system cannot resolve a host name, the app may send it to a public DNS-over-HTTPS service. Network services can see your IP address.

## Before opening a support link

If you received a separate installation guide, its support QR opens Telegram. In-app links can carry more information. **Review the details before scanning.** Opening a QR link can share its parameters with Telegram even if you never submit a message.

- **Feedback** links can include the app version, feedback type and selected platform.
- **Diagnostics** and previous-session links can encode the displayed report. After a crash this may include the error type, module and line, last action, screen and memory use.
- Opening the support form sends signed Telegram account information to verify your session. The support service uses a pseudonymous author ID. A confirmed report may include your message, selected screen, diagnostics and an optional attachment where enabled. Keep the receipt private.
- Treat GitHub issues as public. Anyone with repository access can read them. Use plain text without identifiers, raw logs, media links or screenshots. See [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

The support service is designed to expire confirmed reports after 90 days and remove them at the next scheduled cleanup. These settings do not describe Telegram’s own retention, network logs or backups.

## Privacy and deletion requests

The project owner personally handles pilot privacy requests. Use the private contact in your invitation. If you have no verified contact, wait before sharing details. Say which kind of data the request concerns and ask how to identify it privately. Do not post a receipt, account name or diagnostic report in an issue. For vulnerabilities, see [private reporting](SECURITY.md).
