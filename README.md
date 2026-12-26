# Elet Media for BMW iDrive 7

[Search three video sources at once](#one-search-three-sources). Pick an earlier video from your watch history or slide right on Home to resume the last one.

**Parked in P only** · **Enrollment closed** · EN/RU · [0.4.94](CHANGELOG.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/home-en.png">
  <img width="100%" src="assets/resume.webp" alt="The blue slider moves right and The Last Ferry resumes across the full display.">
</picture>

*The Last Ferry* · [Edited emulator demo](NOTICE.md#demonstration-footage) · [Download MP4 (6 s)](assets/resume.mp4?raw=1) · [Still image](assets/home-en.png)

[**Check compatibility**](COMPATIBILITY.md) · [**Invited? Start here**](INSTALL.md) · [Privacy](PRIVACY.md) · [Component source](video-service/README.md)

## A closer look

### Continue from Home

Slide the blue button to resume the last video. For an earlier one, open **Watch history** and filter by source. Each blue bar shows how far you got.

[![Eight sample titles with illustrated covers, elapsed time and progress bars in Watch history](assets/history-en.png)](assets/history-en.png)

*Sample library with original artwork. Saved HLS links may appear without posters.*

### One search, three sources

Open **Sources**, select **HDRezka**, **VK Video** and **YouTube**, then enter `ferry` once. Each source gets its own column.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/search-results-en.png">
  <img width="100%" src="assets/search-demo.webp" alt="The Sources menu opens, all three sources are selected, and one search for ferry returns three columns of sample results.">
</picture>

[Download MP4 (9 s)](assets/search-demo.mp4?raw=1) · [Source selection](assets/search-sources-en.png) · [Full-size results](assets/search-results-en.png)

*The emulator uses fictional results for this demo. All three integrations are experimental. Availability varies by service. More sources are planned.*

### Fit or fill the display

Tap the picture to show the controls. Pause or skip ten seconds in either direction. **Fill screen** crops the edges to use the whole display. **Fit video** keeps the entire frame.

[![Full-screen player with pause, skip and Fit video controls](assets/player-en.png)](assets/player-en.png)

<details>
<summary><strong>Language and privacy settings</strong></summary>

**English or Russian** · Switch languages in the lower right corner of Home. The [search keyboard](assets/search-en.png) has its own language switch.

![Home screen with the resume slider and three sample videos](assets/home-en.png)

**Settings → Privacy** · Diagnostics, usage statistics and monthly installation counts are optional. [What still happens when sharing is off](PRIVACY.md#what-still-happens-with-sharing-off)

![Three optional reporting switches turned off in the privacy settings](assets/privacy-en.png)

</details>

## Can I try it?

**Enrollment is closed.** The free pilot requires a [prepared iDrive 7 with MGU Store](COMPATIBILITY.md). This repository has no app installer or signup form.

**What works so far?** We tested installation and recovery on simulated profiles and streamed our own 96-second clip in the emulator. On resume, about five seconds played again. [In-car checks are pending.](COMPATIBILITY.md#test-results-for-0494)

**Already invited?** Follow your coordinator’s instructions for [first installation](INSTALL.md#first-install-by-invitation) or [updating an existing installation](INSTALL.md#already-installed). [Try the 96-second clip](INSTALL.md#first-minute-in-the-app) without signing in to a video service.

## Support

**Taking part in the pilot?** [Reply privately to your coordinator](INSTALL.md#send-a-private-result), even if everything worked. The feedback QR is optional. [Check what it shares](PRIVACY.md#before-opening-a-support-link) before scanning.

**Found a reproducible bug?** Choose [playback or controls](https://github.com/elet-ai-lab/elet-media/issues/new?template=01-playback.yml) or [installation or update](https://github.com/elet-ai-lab/elet-media/issues/new?template=02-setup.yml). GitHub issues are public. Write in English and omit personal details, links, screenshots and logs.

**Security or vehicle safety concern?** Stop testing if a vehicle function is affected. [Report privately](SECURITY.md). For personal data, [contact the owner](PRIVACY.md#privacy-and-deletion-requests).

## Source and credits

The [video service, modified ytdec decoder and playback socket adapter](video-service/README.md) are available under GPL-3.0-or-later with the listed third-party notices. The rest of the app is developed privately.

Elet Media is independent of BMW and the video providers. The sample titles are fictional. The posters and ferry footage were created with AI. [Credits, licenses and footage details](NOTICE.md)
