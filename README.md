# Elet Media for BMW iDrive 7

Watch video while parked. Slide right to pick up where you left off, then tap the picture to pause, skip ten seconds or fill the display.

**Closed pilot · Parked in P only** &nbsp; · &nbsp; **English / Russian** &nbsp; · &nbsp; [Version 0.4.94](CHANGELOG.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/home-en.png">
  <img src="assets/resume.webp" alt="The blue slider moves right and The Last Ferry resumes across the full display.">
</picture>

*The Last Ferry* · iDrive 7 emulator, 0.4.94 · 6-second edit · [Download MP4 · 1920 × 720](assets/resume.mp4?raw=1) · [Still image](assets/home-en.png)

[**Compatibility**](COMPATIBILITY.md) &nbsp; · &nbsp; [**Pilot setup**](INSTALL.md) &nbsp; · &nbsp; [**Privacy**](PRIVACY.md) &nbsp; · &nbsp; [**Release notes**](CHANGELOG.md)

## A closer look

| Find a video | Fit or fill |
| :--- | :--- |
| [![Title search with a source selector and an English keyboard](assets/search-en.png)](assets/search-en.png) | [![Full-screen player with pause, skip and Fit video controls](assets/player-en.png)](assets/player-en.png) |
| Type a title or choose **Sources**. You can switch the keyboard language separately. | **Fill screen** crops the edges. **Fit video** brings the whole picture back. |

### Watch history

[![Eight sample titles with illustrated covers, elapsed time and progress bars in Watch history](assets/history-en.png)](assets/history-en.png)

Pick an earlier video or filter by source. The blue bar shows how far you got. We added original artwork to this sample library. A plain HLS link can appear without a poster.

<details>
<summary><strong>Continue watching and privacy settings</strong></summary>

**Continue watching** · Slide the blue button to resume. For an earlier video, open **Watch history**. The language switch sits in the lower right.

![Home screen with the resume slider and three sample videos](assets/home-en.png)

**Settings → Privacy** · Diagnostics, usage statistics and monthly installation counts are optional. [What still happens when sharing is off](PRIVACY.md)

![Three optional reporting switches turned off in the privacy settings](assets/privacy-en.png)

</details>

## Can I try it?

**Enrollment is closed.** The free pilot is for prepared iDrive 7 systems with MGU Store. Wait for a personal invitation. This repository provides no installer or registration form.

| Question | Answer |
| --- | --- |
| Which systems? | Prepared BMW iDrive 7 (MGU). A model year alone is not enough. [Check requirements](COMPATIBILITY.md) |
| What has been tested? | Installation and recovery on test profiles, plus streamed playback in the emulator. Vehicle checks for 0.4.94 are pending. [Test results](COMPATIBILITY.md) |
| Which videos? | The first test uses a 96-second clip we made for the pilot. No video account is needed. HDRezka, VK Video and YouTube are under review. More sources are planned. |
| Already invited? | Use **MGU Store** for a first installation or **App update** for an existing installation. [Follow your route](INSTALL.md) |

## Support

- **Reproducible bug** · Choose **Issues → New issue** and select playback or setup. Write in English and leave out identifying details, screenshots and logs.
- **Personal help** · Reply privately to your coordinator. If you use the optional feedback form, enter the version from **Settings → About**. [Check what a support QR shares](PRIVACY.md) before scanning.
- **Security or safety concern** · Stop testing if a vehicle function is affected. [Report privately](SECURITY.md).

Elet Media is independent of BMW and the video providers. The [video service, ytdec decoder and client adapter](video-service/README.md) are available as source under GPL-3.0-or-later with the listed third-party notices. The rest of the app is developed privately. The sample titles are fictional. The posters and ferry scenes were generated with AI. [Credits and third-party licenses](NOTICE.md)
