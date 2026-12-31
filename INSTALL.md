# Install or update Elet Media

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Privacy choices](PRIVACY.md) · [Connection help](CONNECTION.md#english) · [На русском](CONNECTION.md#ru)

**Open beta** · [First install](#first-install) · [Update](#already-installed) · [Setup stopped](#if-setup-stops) · [Test playback](#first-minute-in-the-app) · [Send feedback](#send-a-private-result)

**One-page guide** · [English PDF](guides/Elet-Media-EN.pdf) · [Памятка на русском (PDF)](guides/Elet-Media-RU.pdf)

## Before you start

**Which version should I use?** Refresh the GitHub source in MGU Store and check the version on the Elet Media card. The [download table](#download-sizes) describes a tested release. Never downgrade to match an example. If you joined the [separate YouTube TV pilot](https://github.com/elet-ai-lab/elet-media-beta#readme), stay on that channel and follow its instructions.

**Stop** if the source is unfamiliar, the refreshed offer conflicts with the catalog, or a signature, checksum or package verification fails. Do not bypass a warning or switch to an unverified source. [Get help](#if-setup-stops).

You need a [prepared iDrive 7 with MGU Store](COMPATIBILITY.md), the required SDK and Node runtime. No signup is required. The beta is still awaiting vehicle checks. Use video only while parked in P.

Check available space, a current backup and a recovery plan. Keep the car in Park and the system on until installation finishes. If anything is uncertain, stop and ask your installer or email `media@elet.ai` before proceeding.

<a name="first-install-by-invitation"></a>

## First install

On a [prepared iDrive 7](COMPATIBILITY.md), you can install directly in the car without a computer or USB drive. [Check your setup first](#before-you-start).

**Already have an Elet source?** [Check your current source](#already-installed) first.

### GitHub Releases

1. Open **MGU Store → Sources → Add source → GitHub**.
2. Enter only the repository name shown below. Leave the branch and tag blank.

   ```text
   elet-ai-lab/elet-media
   ```

3. Select **Releases**. Wait for **9 components**. The catalog and packages come from GitHub. Store handles dependencies. You do not need to download a ZIP or JSON file yourself.
4. Refresh the **Store** tab. Check for one **Elet Media** card and a matching version in the install prompt. Select **Install** once. If anything differs, [stop and ask for help](#if-setup-stops).

Keep the network connected while the queue runs. After it finishes, wait for the next normal head unit startup. Check **Settings → About** before [testing playback](#first-minute-in-the-app).

[Matching video service and decoder sources](video-service/README.md) · [Licenses and FFmpeg sources](NOTICE.md#finding-the-source-materials) · [Download sizes](#download-sizes)

## Already installed

Note your version in **Settings → About**. Wait for any downloads to finish. Keep Elet Media, your profile and all shared components installed.

- **Already using GitHub Releases?** Refresh the existing `elet-ai-lab/elet-media` source. Do not add it again.
- **Using a saved web address?** Save the original source details for recovery. Check that the installed app is named **Elet Media**. If the title differs or you have more than one Elet source already, stop and [ask for help](#if-setup-stops). Follow [steps 1–3](#github-releases). If GitHub cannot load all nine components, keep the old source and stop. Once the GitHub catalog is available, remove **only the previous Elet source entry** in Sources. Do not uninstall the app. If Store asks to remove software, cancel and [get help](#if-setup-stops).
- **Using the separate pilot?** Keep its [beta source](https://github.com/elet-ai-lab/elet-media-beta#readme). Do not switch to a lower version.

Refresh Store. If the card disappears, is duplicated, or still belongs to the old source, restore the saved source and [get help](#if-setup-stops). Do not reinstall. Open **Elet Media → Update** only if a newer version is offered on a single card. Check the version and packages before confirming once. When the queue finishes, check the installed version, watch history and settings. If no update appears, check the current version before trying again.

**To use GitHub for downloads**, update through MGU Store. The built-in updater in earlier builds can still contact Elet through Cloudflare. Changing the Store source does not change it. To stop automatic checks in those builds, turn off **Settings → Support → App update → Auto-check**. [Network details](PRIVACY.md#what-still-happens-with-sharing-off).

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

Use a video you have permission to play. Stay parked in P.

1. Check that the sound matches the picture. Pause, resume and skip ten seconds in each direction.
2. After a minute, note the playback time. Use **Back** to leave full screen, close the player and return to Home. Slide right on **Continue watching**. Note the first time shown. [A few seconds may repeat](COMPATIBILITY.md#test-results-for-0494).
3. Return to iDrive and check normal controls. After the next normal sleep cycle, check whether Elet Media starts again. Stop immediately if a vehicle function is affected.

## Try the ferry

Watch [The Last Ferry on GitHub](assets/resume.mp4?raw=1) for a six-second, silent preview. The [edited demo](NOTICE.md#demonstration-footage) shows the emulator. To try the controls in the car, play your own video and tap the picture. **Fill screen** crops the edges to use the whole display. **Fit video** shows the entire frame.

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
