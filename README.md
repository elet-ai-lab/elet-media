<h1 align="center"><img width="100%" src="assets/elet-media.png" alt="Elet Media for BMW iDrive 7 · Open beta"></h1>

<p align="center">
  <strong><a href="INSTALL.md#first-install">Install</a></strong> · <a href="INSTALL.md#already-installed">Update</a> · <a href="COMPATIBILITY.md">Compatibility</a> · <a href="#faq">FAQ</a> · <a href="#share-feedback">Feedback</a>
</p>

**One watch history for your BMW.** Slide right to resume. Browse earlier videos by touch or with the iDrive controller. [Preview the experimental search](#one-search-three-sources) across HDRezka, VK Video and YouTube.

[![ID7 release checks](https://github.com/elet-ai-lab/elet-media/actions/workflows/id7-releases.yml/badge.svg?branch=main)](https://github.com/elet-ai-lab/elet-media/actions/workflows/id7-releases.yml) · **[Open beta 0.4.103](https://github.com/elet-ai-lab/elet-media/releases/tag/v0.4.103)** · [Update status](#update-status)

English and Russian · Prepared BMW iDrive 7 with MGU Store · **Parked in P only**

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/home-en.png">
  <img width="100%" src="assets/resume.webp" alt="The blue slider moves right and The Last Ferry resumes across the full display.">
</picture>

*The Last Ferry* · [Try this clip in Elet Media](INSTALL.md#try-the-ferry) · [Edited 0.4.94 emulator demo](NOTICE.md#demonstration-footage) · [Download MP4 (6 s)](assets/resume.mp4?raw=1) · [Still image](assets/home-en.png)

## Try the beta

No signup required. [Check your setup](COMPATIBILITY.md) before installing. [What changed in 0.4.103](CHANGELOG.md) · [Known issues](#known-issues)

- **First install** · In [MGU Store → Sources → Add source](INSTALL.md#first-install), enter `https://elet.ai/7`. If `https://` is already there, type only `elet.ai/7`.
- **Already installed?** [Check for updates in the app](INSTALL.md#already-installed). Keep your current Store source. Do not add a second one.
- **Ready to play?** [Check sound and picture](INSTALL.md#first-minute-in-the-app) with the 96-second timer. No video account needed.
- **Finished a test?** [Send a private result](INSTALL.md#send-a-private-result) in English or Russian. A successful test helps too.

**Quick start** · [English PDF](guides/Elet-Media-EN.pdf) · [Памятка на русском (PDF)](guides/Elet-Media-RU.pdf)

**Connection help** · [English](CONNECTION.md#english) · [На русском](CONNECTION.md#ru). Direct is the default. [If a pairing page won’t open](CONNECTION.md#alternate-qr-code), try the alternate QR.

## Update status

The badge shows the latest [release workflow result](https://github.com/elet-ai-lab/elet-media/actions/workflows/id7-releases.yml) on the main branch. A full check includes all nine downloads. Routine checks can finish without downloading the packages. See [release notes](CHANGELOG.md) and [in-car results](COMPATIBILITY.md#vehicle-tests).

If a check fails, keep your current source and [check for updates in the app](INSTALL.md#already-installed). Stop if the app reports a signature or checksum error. [Get help](INSTALL.md#if-setup-stops).

## FAQ

<details>
<summary><strong>Why can I browse but not start a video?</strong></summary>

Playback requires the car to be parked in P. If a normal vehicle function is affected, stop testing and [report it privately](SECURITY.md).

</details>

<details>
<summary><strong>Which address goes where?</strong></summary>

- **First install** · Use `https://elet.ai/7` only as the [Store source](INSTALL.md#first-install). It opens a catalog in a browser. It is separate from phone pairing and video links. If you came from an app catalog, [choose GitHub → Releases](INSTALL.md#github-releases) instead of the short address. Use one source only. The ZIP is for developers.
- **Update** · Open **Settings → Support → App update** in Elet Media. No address to enter.
- **Test videos** · Open [Saved links](INSTALL.md#first-minute-in-the-app) in Elet Media. The app supplies `https://` for you. The timer has sound. [The ferry](INSTALL.md#try-the-ferry) is silent.

</details>

<details>
<summary><strong>What if Store shows a different version or two copies?</strong></summary>

Refresh the [official Store source](INSTALL.md#first-install). Its live version can be newer than the examples here. If two copies appear, the source is unfamiliar or the offered version disagrees with the refreshed catalog, [stop and ask for help](INSTALL.md#if-setup-stops). For an existing installation, [update inside the app](INSTALL.md#already-installed).

</details>

<details>
<summary><strong>Why did my video resume a few seconds early?</strong></summary>

In a 0.4.94 emulator check, Home showed **01:05** and playback resumed at **01:00**. If this happens in your car, [send both times privately](INSTALL.md#send-a-private-result). Mention whether sound and picture stayed in sync.

</details>

## Compatibility at a glance

The only vehicle I’ve tested personally is a BMW X7. **[Check the tested versions](COMPATIBILITY.md) before installing.**

| System | What we know |
| --- | --- |
| **BMW X7 · iDrive 7** | [0.4.87–0.4.89](COMPATIBILITY.md#vehicle-tests) · Search, controller navigation, updates and short playback sessions on one car. |
| **iDrive 7 test profiles** | [0.4.100](COMPATIBILITY.md#test-results-for-04100) · All nine packages installed on a Linux model using the short address. Signed updates were checked separately. |
| **Other BMW models with iDrive 7** | No published results yet. [Share your experience](#share-feedback). |
| **iDrive 8, 8.5 and 9** | Outside this beta. |

[System requirements](COMPATIBILITY.md) · [Roadmap](ROADMAP.md) · [Release history](CHANGELOG.md)

## A closer look

[Search](#one-search-three-sources) · [Watch history](#continue-from-home) · [Full screen](#fit-or-fill-the-display) · [Offline viewing](#offline-viewing)

### One search, three sources

Open **Sources**, select **HDRezka**, **VK Video** and **YouTube**, then enter `ferry` once. Each source gets its own column.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/search-results-en.png">
  <img width="100%" src="assets/search-demo.webp" alt="The Sources menu opens, all three sources are selected, and one search for ferry returns three columns of sample results.">
</picture>

[Download MP4 (9 s)](assets/search-demo.mp4?raw=1) · [Source selection](assets/search-sources-en.png) · [Full-size results](assets/search-results-en.png)

*This emulator demo uses fictional results. It does not verify live search. All three integrations are experimental. Availability varies by service. More sources are planned.*

### Continue from Home

Slide the blue button to resume the last video. For an earlier one, open **Watch history** and filter by source. Each blue bar shows how far you got.

[![Eight sample titles with illustrated covers, elapsed time and progress bars in Watch history](assets/history-en.png)](assets/history-en.png)

*Sample library with original artwork. Saved HLS links may appear without posters.*

### Fit or fill the display

Tap the picture to show the controls. Pause or skip ten seconds in either direction. **Fill screen** crops the edges to use the whole display. **Fit video** keeps the entire frame.

[![Full-screen player with pause, skip and Fit video controls](assets/player-en.png)](assets/player-en.png)

### Offline viewing

Open **Downloads** on Home to find videos you saved for offline viewing. Download options vary by title and source. Only save material you have permission to download. [What I tested on my X7](COMPATIBILITY.md#vehicle-tests)

<details>
<summary><strong>Language and privacy settings</strong></summary>

**English or Russian** · Switch languages in the lower right corner of Home. The [search keyboard](assets/search-en.png) has its own language switch.

![Home screen with the resume slider and three sample videos](assets/home-en.png)

**Settings → Privacy** · In 0.4.100, choosing usage statistics on first launch includes search outcomes. [Turn off search counts separately](PRIVACY.md#search-statistics). [What still happens when sharing is off](PRIVACY.md#what-still-happens-with-sharing-off)

*Earlier layout in 0.4.94, before search statistics were added.*

![Three optional reporting switches turned off in the 0.4.94 privacy settings](assets/privacy-en.png)

</details>

## Known issues

- **YouTube or HDRezka connection failures.** A tip can appear when Elet is reachable. It does not tell you why a request failed. [Check your connection](CONNECTION.md#english).
- **VK guest playback** requires a direct connection. Leave VK Video on **Direct** even if you use VLESS for other services.
- **Missing artwork.** Saved video links can appear without a poster. The VK Video cover fix applies to artwork supplied by VK.
- **A few seconds may repeat on resume.** We saw this in the [0.4.94 emulator](COMPATIBILITY.md#test-results-for-0494). If it happens on your build, [send both times privately](INSTALL.md#send-a-private-result).

[See what to check next](COMPATIBILITY.md#pending-checks) · [Get help with a stalled installation](INSTALL.md#if-setup-stops)

## What’s next?

The next X7 test will check sound against the sync markers, playback after sleep and how quickly video returns after a connection drops. [See the roadmap](ROADMAP.md) for upcoming checks and features under consideration.

## Share feedback

**Did playback work on your BMW?** [Send a short private result](INSTALL.md#send-a-private-result) in English or Russian. No GitHub account is required. The [feedback QR](PRIVACY.md#before-opening-a-support-link) is optional.

**Found a bug?** [Check existing issues](https://github.com/elet-ai-lab/elet-media/issues) or report a [player problem](https://github.com/elet-ai-lab/elet-media/issues/new?template=01-playback.yml) or [setup problem](https://github.com/elet-ai-lab/elet-media/issues/new?template=02-setup.yml). GitHub issues are public. Write in English and omit personal details, profile links, pairing codes, QR images, screenshots and logs.

**Security or vehicle safety concern?** Stop testing if a vehicle function is affected. [Report privately](SECURITY.md). For personal data, [contact the owner](PRIVACY.md#privacy-and-deletion-requests).

## Source and credits

The [video service, modified ytdec decoder and playback socket adapter](video-service/README.md) are available under GPL-3.0-or-later with the listed third-party notices. The rest of the app is developed privately.

Elet Media is independent of BMW and the video providers. The sample titles are fictional. The posters and ferry footage were created with AI. [Credits, licenses and footage details](NOTICE.md)
