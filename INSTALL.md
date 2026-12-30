# Install or update Elet Media

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Privacy choices](PRIVACY.md) · [Connection help](CONNECTION.md#english) · [На русском](CONNECTION.md#ru)

**Open beta** · [First install](#first-install) · [Update](#already-installed) · [Setup stopped](#if-setup-stops) · [Test playback](#first-minute-in-the-app) · [Send feedback](#send-a-private-result)

**One-page guide** · [English PDF](guides/Elet-Media-EN.pdf) · [Памятка на русском (PDF)](guides/Elet-Media-RU.pdf)

## Before you start

**Which version should I use?** For a first install, check the refreshed official Store source below. For an update, use the app’s signed update check. The [download table](#download-sizes) describes a tested release. Newer builds can reach the app before this page changes. Never install an older build to match an example here.

**Stop** if the source is unfamiliar, the refreshed offer conflicts with the catalog, or a signature, checksum or package verification fails. Do not bypass a warning or switch to an unverified source. [Get help](#if-setup-stops).

You need a [prepared iDrive 7 with MGU Store](COMPATIBILITY.md), the required SDK and Node runtime. No signup is required. The beta is still awaiting vehicle checks. Use video only while parked in P.

Check available space, a current backup and a recovery plan. Keep the car in Park and the system on until installation finishes. If anything is uncertain, stop and ask your installer or email `media@elet.ai` before proceeding.

<a name="first-install-by-invitation"></a>

## First install

On a [prepared iDrive 7](COMPATIBILITY.md), you can install directly in the car without a computer or USB drive. [Check your setup first](#before-you-start).

**Already have Elet Media or an Elet source?** Keep it. The original long address and the backup source still work. Do not add the short address as a second source. If the app is installed, [update in the app](#already-installed). If only the source is present, refresh it and continue at step 3.

1. For a new setup, open **MGU Store → Sources → Add source**.
2. Choose **one** source. If you came from the GitHub listing, follow [GitHub Releases](#github-releases) instead of entering the address below. Otherwise, enter the short address once. If the field already shows `https://`, type only `elet.ai/7`. Check the full address before confirming.

```text
https://elet.ai/7
```

3. Refresh the source and find **Elet Media** on the **Store** tab. Confirm that there is exactly one entry from the selected official source. Check that the version in the installation prompt matches the refreshed listing. If the entry is missing, duplicated or inconsistent, [stop and ask for help](#if-setup-stops).
4. Select **Install** once. Store queues the required components automatically.

The short address returns the Store catalog directly. Seeing JSON in a browser is normal. Use it only in MGU Store. App updates, pairing QR codes and test videos use different routes.

[Matching video service and decoder sources](https://github.com/elet-ai-lab/elet-media/tree/e246a76c20725f33b3046534f926f050827c3756/video-service) · [Licenses and FFmpeg sources](NOTICE.md#finding-the-source-materials) · [Download sizes](#download-sizes)

If the primary source is unreachable, ask for help before changing sources. Do not keep two Elet sources active together.

Keep the network connected while the queue runs. After it finishes, wait for the next normal head unit startup. Check that **Settings → About** shows the version you selected before [testing playback](#first-minute-in-the-app).

### GitHub Releases

For a **first install with no Elet source**, select GitHub in MGU Store and enter `elet-ai-lab/elet-media`. Choose **Releases**. Skip the branch and tag options. Return to [step 3](#first-install) to refresh and install. The Store reads the catalog, checks the packages and queues dependencies. You do not need to download the ZIP, individual packages or JSON file yourself.

If an Elet source is already saved, keep it. If the catalog is unavailable or entries appear twice, stop and [ask for help](#if-setup-stops).

## Already installed

1. Note the installed version in **Settings → About**. Keep your existing Store source. Never downgrade or add a second source. You do not need to enter `elet.ai/7` to update.
2. Open **Settings → Support → App update → Check now**. No address is required. Starting with 0.4.98, the updater can try a GitHub backup if the primary download is unreachable. The same signature and checksum checks apply. Earlier versions may still need the primary connection. If the app reports that you are up to date, [try the sync timer](#first-minute-in-the-app). If the check fails, [stop and ask for help](#if-setup-stops).
3. For a verified newer offer, review the target version, packages, size and release notes shown in the app. If the updater does not recognize your installation, asks for recovery or shows an unclear plan, stop and ask for help. [Tested paths for the documented build](#download-sizes).
4. Select **Download and install** once. Confirm the offered version in **Settings → About** after completion. If it differs, do not retry before [checking the result](#if-setup-stops).

## Download sizes

<!-- elet-release-sync -->
**Store 0.4.103** · All nine packages total 271,759,211 bytes. The app alone is 8,062,715 bytes. Your update plan depends on what is already installed.

App SHA-256

```text
ff0c7f6cfc0c1ba1c42707a57001a213db417bf147d850ef30e3fdba2cb9aaa2
```

[Playback sources](https://github.com/elet-ai-lab/elet-media/tree/v0.4.103/video-service) · [Notices](NOTICE.md#finding-the-source-materials)
<!-- /elet-release-sync -->

### Earlier test results

**0.4.100 · verified on 27 December 2026.** These figures apply to the tested installations below. Earlier versions may need additional components. Use the plan shown on your system.

| Tested path to 0.4.100 | MB |
| --- | ---: |
| First install · all nine components | 271.75 |
| From 0.4.99 · app only | 8.06 |

<details>
<summary>Exact sizes and app checksum</summary>

First install · 271,753,362 bytes. App only · 8,056,866 bytes. MB are decimal.

The 0.4.100 app archive in Store and the signed update channel has this SHA-256 digest.

```text
9dc8eded3c7a3ea006e81438fdcc1cd47e6a4d28e6e9353642be5a3dcd9fcb1d
```

</details>

**Component sources for 0.4.100** · The [video service 0.2.9, ytdec and playback socket adapter](https://github.com/elet-ai-lab/elet-media/tree/e246a76c20725f33b3046534f926f050827c3756/video-service) are unchanged from the 0.4.94 source snapshot. [Licenses and FFmpeg source instructions](NOTICE.md#finding-the-source-materials)

Anyone can download these sources for free. Do not enter these links in Store.

## If setup stops

1. Note the component, step and short error message. Don’t restart the head unit or remove shared components to clear an error.
2. If the app opens, check **Settings → About**. If the selected version is already present, do not install it again. A completed queue can still have services waiting for the next normal startup.
3. If a version is missing, a recovery prompt appears or the result is unclear, stop and email `media@elet.ai` privately. A video service update can finish before the app does. Wait for help before retrying.

## First minute in the app

Open Elet Media from the apps menu. On first launch, **No thanks** declines daily reporting. Choosing usage statistics in the opening dialog also enables [search outcome counts](PRIVACY.md#search-statistics). Monthly counting has its own switch under **Settings → Privacy**. Tap **RU → EN** on Home for English.

**Try the sync timer while parked in P.** No video service account is needed. [What happens when you play the clip](PRIVACY.md#what-still-happens-with-sharing-off).

1. Open **Settings → Technical → Advanced** (the row marked **HLS links**). In **Saved links**, choose **Add link**.
2. The HTTPS prefix is already there. Type only `elet-updates.elet.ai/v` and select **Done → Watch**. The app saves the address. Never include a password or access token. This video address does not belong in MGU Store. For a silent full-screen demo, [try the ferry](#try-the-ferry).
3. **Play.** The 96-second clip flashes two markers and plays a short tone every two seconds. Check whether they line up. Pause, resume and skip ten seconds in each direction.
4. **Leave and resume.** After a minute, note the playback time. Use **Back** to leave full screen, close the player and return to Home. Slide right on **Continue watching**. Note the first time shown. [A few seconds may repeat](COMPATIBILITY.md#test-results-for-0494).
5. **Return to iDrive.** Check normal controls. After the next normal sleep cycle, check whether Elet Media starts again. Stop immediately if a vehicle function is affected.

## Try the ferry

**The Last Ferry is silent.** To check audio sync, use the [timer with a tone](#first-minute-in-the-app) instead. Both clips run for 96 seconds and use the same host. Check the last letter of the address.

1. While parked in P, open **Settings → Technical → Advanced → Saved links**. If the ferry is already saved, choose **Watch** and skip to step 3.
2. Select **Add link**. After the built-in `https://`, type only the line below. Choose **Done → Watch**.

```text
elet-updates.elet.ai/f
```

3. Tap the picture. **Fill screen** crops the edges to use the whole display. **Fit video** shows the entire frame.

This [AI-generated shot](NOTICE.md#demonstration-footage) loops forward and backward. The link stays on the device and playback can appear in your history. [What the server receives](PRIVACY.md#what-still-happens-with-sharing-off).

## Send a private result

[Email a short report](mailto:media@elet.ai?subject=Elet%20Media%20beta%20feedback&body=BMW%20model%20%2F%20iDrive%20%2F%20app%20version%3A%20%0D%0AFirst%20install%20or%20update%20%2F%20connection%3A%20%0D%0ASeconds%20to%20first%20picture%20%2F%20sound%3A%20%0D%0ALeft%20at%20%2F%20resumed%20at%3A%20%0D%0AAudio%20in%20sync%20%2F%20return%20to%20iDrive%20%2F%20after%20sleep%3A%20%0D%0A%0D%0APlease%20omit%20personal%20details%2C%20VINs%2C%20links%2C%20screenshots%20and%20logs.) to `media@elet.ai` in English or Russian. No GitHub account is needed. A successful test is useful too.

Fill in only what you tested. If your email app opens a blank message, copy these lines.

```text
BMW model / iDrive / app version
First install or update / connection
Seconds to first picture / sound
Left at / resumed at
Audio in sync / return to iDrive / after sleep
```

Example with fictional timings

> 0.4.100 · phone hotspot · picture in 3 seconds, sound in 4. Pausing and skipping worked. Left at 01:04, resumed at 00:59. Audio stayed in sync. Returned to iDrive normally. Wake from sleep still to check.

For a problem, include the step, what you expected and what happened. Leave out names, VINs, addresses, video titles, links, codes, photos and logs. Never send a VLESS profile or a pairing QR, even to support. The support QR is optional. [Review what it shares](PRIVACY.md#before-opening-a-support-link) before scanning.

For a security or safety concern, [use the private reporting route](SECURITY.md).
