# Privacy and support

[Overview](README.md) · [Security reports](SECURITY.md)

**Artem Dubik, Warsaw, Poland** is responsible for how Elet Media handles project data. For privacy requests, email `media@elet.ai`. The open beta requires no signup. Reading these guides does not send app diagnostics.

## On GitHub and by email

- **GitHub issues are public.** Your profile, text and attachments can be read, copied and indexed. Use only a short, de-identified description. Leave out names, vehicle identifiers, viewing history, screenshots, QR codes and logs. Closing an issue leaves it visible. [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) explains its own processing.
- **Email is optional.** The owner uses your address, message, timestamps and any material you send to answer you, investigate problems and handle requests. Without a return address a private reply may be impossible. Do not send passwords, raw logs or documents proving identity.
- The owner relies on legitimate interests in answering questions, fixing faults, documenting solutions and keeping the service secure. Public technical discussions can remain useful for the life of the project. An hourly check moves eligible project emails to Gmail Trash 90 days after it first detects that the whole conversation is marked resolved. A new reply or a hold resets the clock. Mixed threads, starred messages and other exceptions require manual review. Gmail can retain messages in Trash for up to another 30 days. Open incidents and legal duties may require longer retention. Requests to exercise data protection rights are handled to meet legal obligations.

## In the app

Open **Settings → Privacy** to inspect what you share. Sharing starts off on a fresh profile. **No thanks** on the first screen declines both daily reports. Monthly counting has its own control.

*The 0.4.94 emulator below predates the search option.*

![Privacy settings in the emulator. Diagnostics, usage statistics and monthly active installations are off.](assets/privacy-en.png)

## Optional sharing with Elet

| Setting | What the app can send |
| --- | --- |
| Share diagnostics | Counts of launches, playback attempts, first frames, failures, crashes and Park blocks, plus stall duration and startup time ranges |
| Share usage statistics | Minutes watched and starts by source, plus starts by video resolution and, when enabled, [search outcomes](#search-statistics) |
| Monthly active installations | A random token and the UTC month. The token can be sent again on active days and changes each month. It contains no VIN or viewing history. |

Daily summaries carry the app version, UTC day and a random report number. They omit persistent identifiers, account details, titles and viewing history. Use the preview rows to inspect today’s counters.

Each optional category relies on your consent. You can withdraw it at any time without affecting earlier processing. Diagnostics help identify faults. Usage and monthly counts help prioritize improvements and estimate active installations.

The local queue covers today and the previous seven UTC days, with up to eight entries. Turning off a category clears its queue. The metrics service removes daily totals and report IDs on a minute-by-minute schedule with a 30-day cutoff. Turning sharing off does not recall earlier reports.

The same cutoff applies to monthly tokens from the time they were last received. Turning the option off clears the local token. After a send attempt, turning it back on may take effect next month.

### Search statistics

**First launch from 0.4.98 onward.** Choosing usage statistics in the opening dialog, including **Allow both**, enables search outcome counts too. Choose **No thanks** to decline daily reports. If you want usage statistics without search counts, leave sharing off in the dialog and enable only **Share usage statistics** in **Settings → Privacy**.

**Updating from an earlier version.** Usage consent given before 0.4.98 does not enable search counts by itself. In **Settings → Privacy**, both **Share usage statistics** and **Include search outcomes in usage statistics** must be on. Turn off the second switch to stop sharing search counts while keeping other usage statistics. Open **Search statistics** to review today’s totals.

These daily counts help distinguish an empty result from a failed search. Each selected service can record one outcome per attempt. The categories are results found, no results, timeout, access restricted, network error and other error. The summary contains no search text, video links or exact search times. The providers still receive your query to perform the search.

## What still happens with sharing off

**On the head unit.** Settings, recent titles, saved HLS addresses, playback positions, downloaded files, session data and local diagnostics can remain on the device. Other people with access to it may see them.

**Test clips.** When you play the sync timer or The Last Ferry, the app requests a playlist and video segments from Elet through Cloudflare. Oracle Cloud hosts the files. Even with sharing off, these services may process your IP address, request time and path to deliver the clip and protect the service. Each clip uses one shared address with no personal identifier and adds no separate view counter.

**After an interruption.** A separate option under **Settings → Support → Offer a report after an interruption** is on by default. It saves a diagnostic snapshot locally so you can review it if the app stops unexpectedly. Turning it off clears that snapshot. Saving it does not send a report.

**Network requests.** Search, playback and sign-in can send queries, video requests and session information to providers. YouTube search can retry a query after a temporary failure. VK cover images may be requested again from the provider’s image servers. When you add or refresh the short Store source `https://elet.ai/7`, the Elet website serves a catalog through Cloudflare. The service can process the requested path, IP address and time. With the GitHub Releases source, MGU Store requests the catalog and packages from GitHub and its download hosts. With an Elet source, it requests packages from Elet and GitHub. These services can receive your IP address, the requested paths and the time of each request. The short address contains no personal identifier. Since 0.4.98 the app can automatically contact GitHub for a connectivity check or a backup download when the primary route fails. GitHub receives the requested path and connection information, including your IP address. This fallback does not send GitHub your search text. See [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Automatic update checks are on by default and can run at startup. You can turn them off under **Settings → Support → App update → Auto-check**.

Connectivity checks may contact Elet and Google Public DNS. If the system cannot resolve a host name, the app may send it to a public DNS-over-HTTPS service. Network services can see your IP address.

## Optional VLESS profile

[Connection help in English](CONNECTION.md#english) · [Помощь на русском](CONNECTION.md#ru)

**Direct is the default.** Adding a personal profile is optional. It applies only to selected media services when enabled. It does not change BMW network settings, MGU Store or app updates. These requests can occur even if optional reporting is off.

**Pairing with a phone.** Both devices need access to Elet. The head unit creates a one-time key for a pairing window of up to two minutes. Your phone runs a page served by Elet. The page reads the key from the URL fragment, removes the fragment from the address bar and encrypts the link in your browser using WebCrypto AES-256-GCM. The relay receives a transfer ID and an encrypted message. It keeps the message in memory until the first retrieval or 12 seconds, whichever comes first. A marker without the message prevents replay for up to 120 seconds. If delivery is interrupted, request a new QR.

**Which address?** Check the HTTPS host against the vehicle display. The standard QR uses **elet-updates.elet.ai** through Cloudflare. Since 0.4.98 the app can switch automatically before displaying a QR, or you can choose **Alternate QR code**. The alternate host **pair-direct.elet.ai** connects to Elet without the Cloudflare proxy. Switching creates a new key and transfer ID. Use only the latest QR. Stop if the address differs or a certificate warning appears.

**Before saving.** Compare all six digits on both screens. Cancel if they differ or you did not initiate pairing. Matching codes identify the transfer but cannot verify the page code. Network and hosting logs may include IP addresses and request times. Cloudflare may also see the path on the standard route. The alternate route has no routine access log. Connection errors can leave network records.

**On the vehicle.** After confirmation the app saves the profile in a separate file with owner-only permissions (0600) and no additional encryption at rest. Delete it before handing over the car. Never share the profile, pairing URL, QR, code or screenshots, including with support. Revoke exposed access with the provider.

**While connected.** The chosen provider can see destinations and traffic volume. If offered, **Try Chrome** makes a separate test through the configured server. The app changes the saved profile only if you choose **Save Chrome**. The connection test requests an Elet HTTPS address through your server without sending the profile link or pairing code. It does not test a particular title. After certain YouTube or HDRezka failures, the app may separately check whether Elet is reachable before offering a tip. That check does not include search terms.

## Before opening a support link

If you received a separate installation guide, its support QR opens Telegram. In-app links can carry more information. **Review the details before scanning.** Opening a QR link can share its parameters with Telegram even if you never submit a message.

- **Feedback** links can include the app version, feedback type and selected platform.
- **Diagnostics** and previous-session links can encode the displayed report. After a crash this may include the error type, module and line, last action, screen and memory use.
- Opening the form sends signed Telegram account information to verify your session. The support service uses a pseudonymous author ID to restrict access and deter abuse. A confirmed report can include your message, app version, source, selected screen and any diagnostics you agree to share. Photo and voice attachments are currently disabled. Keep your receipt private. [Telegram’s privacy policy](https://telegram.org/privacy) covers its own copies.

The service hides confirmed reports after 90 days and deletes them and their review summaries at the next hourly cleanup. Temporary command records expire after 48 hours. Abuse restrictions can last up to 30 days. These limits apply to the active support database.

## Where information goes

Google Workspace handles project mail. A private Google Apps Script uses delivery and sender headers, message and thread IDs, labels and the time it detects closure. It does not read message bodies or attachments. Cloudflare routes requests to the primary Elet services. The alternate pairing address connects directly to the Elet gateway. The support and metrics databases run on Oracle Cloud in Amsterdam, Netherlands. Elet uses connection information to deliver responses and protect these services. Network logs, provider records and backups have separate lifetimes. Registered support database snapshots are checked hourly and removed after 30 days unless held for review. These rules do not control independent copies held by service providers.

Providers may process information outside the European Economic Area, including in the United States. Depending on the destination and service, safeguards may include an EU adequacy decision or standard contractual clauses. See the [Google processing terms](https://cloud.google.com/terms/data-processing-addendum) and [Cloudflare processing terms](https://www.cloudflare.com/cloudflare-customer-dpa/). Contact the owner for details or a copy of applicable safeguards.

## Privacy and deletion requests

Email `media@elet.ai` privately. Do not put your request or a support receipt in a public GitHub issue.

You can ask for access, correction, deletion, restriction or portability where applicable. You may object to processing based on legitimate interests. Describe the type of data and approximate date privately. The owner may need limited information to verify a request. A receipt alone does not establish ownership. Some totals cannot be linked back to an individual. Removing a project record cannot recall copies held by others.

You may also complain to your local data protection authority or [Poland’s data protection authority](https://www.uodo.gov.pl/en/681/2080). For vulnerabilities, follow the [private reporting instructions](SECURITY.md).
