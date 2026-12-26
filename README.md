<h1 align="center"><img width="100%" src="assets/elet-media.png" alt="Elet Media for BMW iDrive 7 · Open beta"></h1>

<p align="center">
  <strong><a href="INSTALL.md#first-install">Install</a></strong> · <a href="INSTALL.md#already-installed">Update</a> · <a href="COMPATIBILITY.md">Compatibility</a> · <a href="#share-feedback">Feedback</a>
</p>

**One watch history for your BMW.** Slide right to resume. Browse earlier videos by touch or with the iDrive controller. [Preview the experimental search](#one-search-three-sources) across HDRezka, VK Video and YouTube.

**[Open beta 0.4.94](CHANGELOG.md)** · English and Russian · Prepared BMW iDrive 7 with MGU Store · **Parked in P only**

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/home-en.png">
  <img width="100%" src="assets/resume.webp" alt="The blue slider moves right and The Last Ferry resumes across the full display.">
</picture>

*The Last Ferry* · [Edited emulator demo](NOTICE.md#demonstration-footage) · [Download MP4 (6 s)](assets/resume.mp4?raw=1) · [Still image](assets/home-en.png)

## Try the beta

No signup required. [Check your setup](COMPATIBILITY.md) before installing.

So far, my BMW X7 is the only car I’ve tested. [See what worked on 0.4.89](COMPATIBILITY.md#vehicle-tests). [In-car checks for 0.4.94](COMPATIBILITY.md#test-results-for-0494) are still pending.

- **New to Elet Media?** [Add the source in MGU Store](INSTALL.md#first-install). On a prepared system you can do this in the car, without a computer or USB drive.
- **Already installed?** [Check for updates in the app](INSTALL.md#already-installed). Keep your existing Store source.
- **Ready to play?** [Try the 96-second test clip](INSTALL.md#first-minute-in-the-app). Watch the sync markers, listen for the tone and try resuming after a minute. No video account needed.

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

**Settings → Privacy** · Diagnostics, usage statistics and monthly installation counts are optional. [What still happens when sharing is off](PRIVACY.md#what-still-happens-with-sharing-off)

![Three optional reporting switches turned off in the privacy settings](assets/privacy-en.png)

</details>

## Share feedback

**Did playback work on your BMW?** [Send a short private result](INSTALL.md#send-a-private-result) in English or Russian. Tell us how long the picture and sound took to start and whether playback resumed at the right time. A few seconds may repeat. The [feedback QR](PRIVACY.md#before-opening-a-support-link) is optional.

**Found a bug?** [Check existing issues](https://github.com/elet-ai-lab/elet-media/issues) or report a [player problem](https://github.com/elet-ai-lab/elet-media/issues/new?template=01-playback.yml) or [setup problem](https://github.com/elet-ai-lab/elet-media/issues/new?template=02-setup.yml). GitHub issues are public. Write in English and omit personal details, links, screenshots and logs.

**Security or vehicle safety concern?** Stop testing if a vehicle function is affected. [Report privately](SECURITY.md). For personal data, [contact the owner](PRIVACY.md#privacy-and-deletion-requests).

## Source and credits

The [video service, modified ytdec decoder and playback socket adapter](video-service/README.md) are available under GPL-3.0-or-later with the listed third-party notices. The rest of the app is developed privately.

Elet Media is independent of BMW and the video providers. The sample titles are fictional. The posters and ferry footage were created with AI. [Credits, licenses and footage details](NOTICE.md)
