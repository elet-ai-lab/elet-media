# Elet Media for BMW iDrive 7

Slide right to resume a video while parked. Tap the picture for playback controls, then choose **Fit video** or **Fill screen**.

**Closed pilot** &nbsp; · &nbsp; **Parked in P only** &nbsp; · &nbsp; **English / Russian** &nbsp; · &nbsp; [Version 0.4.94](CHANGELOG.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/home-en.png">
  <img src="assets/resume.webp" alt="The blue slider moves right and The Last Ferry resumes across the full display.">
</picture>

*The Last Ferry* · iDrive 7 emulator, 0.4.94 · 6-second edit · [Download MP4 · 1920 × 720](assets/resume.mp4?raw=1) · [Still image](assets/home-en.png)

[**Compatibility**](COMPATIBILITY.md) &nbsp; · &nbsp; [**Pilot setup**](INSTALL.md) &nbsp; · &nbsp; [**Privacy**](PRIVACY.md) &nbsp; · &nbsp; [**Video service source**](video-service/README.md) &nbsp; · &nbsp; [**Release notes**](CHANGELOG.md)

## A closer look

| Find a video | Fit or fill |
| :--- | :--- |
| [![Title search with a source selector and an English keyboard](assets/search-en.png)](assets/search-en.png) | [![Full-screen player with pause, skip and Fit video controls](assets/player-en.png)](assets/player-en.png) |
| Search by title or choose **Sources**. Switch the keyboard language separately. | Pause or skip ten seconds in either direction. **Fill screen** crops the edges. **Fit video** restores the whole picture. |

### Watch history

[![Eight sample titles with illustrated covers, elapsed time and progress bars in Watch history](assets/history-en.png)](assets/history-en.png)

Filter by source or pick a title to continue. The blue bar marks your place. We used original artwork for this sample library. A plain HLS link may have no poster.

<details>
<summary><strong>Continue watching and privacy settings</strong></summary>

**Continue watching** · Slide the blue button to resume. For an earlier video, open **Watch history**. The language switch sits in the lower right.

![Home screen with the resume slider and three sample videos](assets/home-en.png)

**Settings → Privacy** · Diagnostics, usage statistics and monthly installation counts are optional. [What still happens when sharing is off](PRIVACY.md#what-still-happens-with-sharing-off)

![Three optional reporting switches turned off in the privacy settings](assets/privacy-en.png)

</details>

## Can I try it?

**Enrollment is closed.** The free pilot is for prepared iDrive 7 systems with MGU Store. This repository has no app installer or signup form.

| Question | Answer |
| --- | --- |
| Which systems? | Prepared BMW iDrive 7 (MGU). A model year alone is not enough. [Check requirements](COMPATIBILITY.md) |
| What has been tested? | Installation and recovery on test profiles, plus streamed playback in the emulator. Vehicle checks for 0.4.94 are pending. [Test results](COMPATIBILITY.md) |
| Which videos? | The first test uses a 96-second clip we made for the pilot. No video account is needed. HDRezka, VK Video and YouTube are under review. More sources are planned. |
| Already invited? | [First installation](INSTALL.md#first-install-by-invitation) · [Update an existing installation](INSTALL.md#already-installed) · [Try the clip](INSTALL.md#first-minute-in-the-app) |

## Support

**Taking part in the pilot?** [Reply privately to your coordinator](INSTALL.md#send-a-private-result), even if everything worked. The feedback QR is optional. [Check what it shares](PRIVACY.md#before-opening-a-support-link) before scanning.

**Found a reproducible bug?** Choose [playback or controls](https://github.com/elet-ai-lab/elet-media/issues/new?template=01-playback.yml) or [installation or update](https://github.com/elet-ai-lab/elet-media/issues/new?template=02-setup.yml). GitHub issues are public. Write in English and omit personal details, links, screenshots and logs.

**Security or vehicle safety concern?** Stop testing if a vehicle function is affected. [Report privately](SECURITY.md). For personal data, [contact the owner](PRIVACY.md#privacy-and-deletion-requests).

## Source and credits

The [video service, modified ytdec decoder and playback socket adapter](video-service/README.md) are available under GPL-3.0-or-later with the listed third-party notices. The rest of the app is developed privately.

Elet Media is independent of BMW and the video providers. The sample titles are fictional. The posters and ferry footage were created with AI. [Credits, licenses and footage details](NOTICE.md)
