# Install or update Elet Media

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Privacy choices](PRIVACY.md)

**Open beta 0.4.95** · [First install](#first-install) · [Update](#already-installed) · [Setup stopped](#if-setup-stops) · [Test playback](#first-minute-in-the-app) · [Send feedback](#send-a-private-result)

## Before you start

You need a [prepared iDrive 7 with MGU Store](COMPATIBILITY.md), the required SDK and Node runtime. No signup is required. The beta is still awaiting vehicle checks. Use video only while parked in P.

Check available space, a current backup and a recovery plan. Keep stable external power connected throughout installation. If anything is uncertain, stop and ask your installer or email `media@elet.ai` before proceeding.

<a name="first-install-by-invitation"></a>

## First install

On a [prepared iDrive 7](COMPATIBILITY.md), you can install directly in the car without a computer or USB drive. [Check power and recovery first](#before-you-start).

1. Open **MGU Store → Sources → Add source**. If the source already exists, refresh it and skip to step 3.
2. Enter the full address below and confirm. Use only this Store address. A GitHub URL, a video link or an in-app update address will not work.

```text
https://elet-updates.elet.ai/store/id7/catalog.json
```

[Matching video service and decoder sources](https://github.com/elet-ai-lab/elet-media/tree/e246a76c20725f33b3046534f926f050827c3756/video-service) · [Licenses and FFmpeg sources](NOTICE.md#finding-the-source-materials) · [Download sizes](#download-sizes)

3. Return to the **Store** tab and find **Elet Media 0.4.95**. If the version differs, the entry is missing or you see two sources, [stop and ask for help](#if-setup-stops). Otherwise, select **Install** once. Store will queue the required components automatically.

Keep power and network available while the queue runs. After it finishes, wait for the next normal head unit startup. Confirm the version under **Settings → About** before [testing playback](#first-minute-in-the-app).

## Already installed

1. Check **Settings → About**. On **0.4.95**, [try the clip](#first-minute-in-the-app). On **0.4.89**, **0.4.93** or **0.4.94**, follow the steps below. For other versions, ask for help first. Never downgrade or add a second Store source.
2. Open **Settings → Support → App update**. Select **Check now** if needed. No address is required.
3. Check for **0.4.95** and review the [download sizes](#download-sizes) and [release notes](CHANGELOG.md). Select **Download and install** once. If anything differs or the result is unclear, stop and check **About** before taking another action.

## Download sizes

| Test profile | MB |
| --- | ---: |
| First install · all nine components | 261.33 |
| Update from 0.4.89 or 0.4.93 · two packages | 8.52 |
| Update from 0.4.94 · app only | 8.03 |

<details>
<summary>Exact sizes in bytes</summary>

First install · 261,325,704 bytes. Update from 0.4.89 or 0.4.93 · 8,521,280 bytes. Update from 0.4.94 · 8,026,785 bytes.

</details>

These are download sizes for the tested profiles, in decimal MB. Your total depends on the components already installed.

**Component sources for 0.4.95** · The [video service 0.2.9, ytdec and playback socket adapter](https://github.com/elet-ai-lab/elet-media/tree/e246a76c20725f33b3046534f926f050827c3756/video-service) are unchanged from the 0.4.94 source snapshot. [Licenses and FFmpeg source instructions](NOTICE.md#finding-the-source-materials)

Anyone can download these sources for free. Do not enter these links in Store.

## If setup stops

1. Keep power connected. Note the component, step and short error message. Don’t restart the head unit or remove shared components to clear an error.
2. If the app opens, check **Settings → About**. If 0.4.95 is already present, do not install it again. A completed queue can still have services waiting for the next normal startup.
3. If a version is missing, a recovery prompt appears or the result is unclear, stop and email `media@elet.ai` privately. A video service update can finish before the app does. Wait for help before retrying.

## First minute in the app

Open Elet Media from the apps menu. **No thanks** declines both daily reports. Monthly counting has its own switch under **Settings → Privacy**. Tap **RU → EN** on Home for English.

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

> 0.4.95 · phone hotspot · picture in 3 seconds, sound in 4. Pausing and skipping worked. Left at 01:04, resumed at 00:59. Audio stayed in sync. Returned to iDrive normally. Wake from sleep still to check.

For a problem, include the step, what you expected and what happened. Leave out names, VINs, addresses, video titles, links, codes, photos and logs. The support QR is optional. [Review what it shares](PRIVACY.md#before-opening-a-support-link) before scanning.

For a security or safety concern, [use the private reporting route](SECURITY.md).
