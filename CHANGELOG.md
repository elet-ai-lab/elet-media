# Release notes

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Setup](INSTALL.md) · [Roadmap](ROADMAP.md) · [GitHub Releases](https://github.com/elet-ai-lab/elet-media/releases)

The open beta is available without signup. GitHub’s automatic source archives contain these guides, demo media and the published playback components. The separate .tgz files are packages for [MGU Store](INSTALL.md#github-releases). Use MGU Store to install the app. The screenshots and edited slider demo show the 0.4.94 emulator with the built-in coastal background enabled.

## 0.4.103 · Store and in-app update

- Support keeps the latest crash and interruption reports on this device.
- Updates show which step timed out. Improved audio cleanup after a restart.

[Release and packages](https://github.com/elet-ai-lab/elet-media/releases/tag/v0.4.103) · [Setup](INSTALL.md#first-install)

## 0.4.102 · Store and in-app update

- Installation now reserves 384 MiB of BMW app storage.
- Video buffering adapts to free space on the video service drive.

[Release and packages](https://github.com/elet-ai-lab/elet-media/releases/tag/v0.4.102) · [Setup](INSTALL.md#first-install)

## 0.4.101 · Store and in-app update

- Installation uses less of the BMW app storage allowance.
- Cache adapts to free space. Road trip mode allows up to 640 MiB.

[Release and packages](https://github.com/elet-ai-lab/elet-media/releases/tag/v0.4.101) · [Setup](INSTALL.md#first-install)

## 0.4.100 · Store and in-app update · 27 December 2026

- **First install** · Use `https://elet.ai/7` in [MGU Store](INSTALL.md#first-install). If the field includes `https://`, enter only `elet.ai/7`. Existing users should [update in the app](INSTALL.md#already-installed) and keep their current source.
- **Connection check** · VLESS distinguishes server lookup failures from client startup errors. If QQ fails and the app offers Chrome, you can test it before saving. [English](CONNECTION.md#english) · [На русском](CONNECTION.md#ru)
- **Phone pairing** · The pairing pages were updated for WebKit. Scan a fresh QR if an earlier transfer failed.

[Bench results and limits](COMPATIBILITY.md#test-results-for-04100) · [Sizes and checksum](INSTALL.md#download-sizes)

## 0.4.99 · Store and in-app update · 27 December 2026

This release added XHTTP and REALITY for compatible VLESS profiles and a YouTube video quality control that keeps the current audio track. The guest helper changed to 0.2.9. Quality switching in the car is still awaiting verification.

## 0.4.98 · Store and in-app update · 27 December 2026

- **Downloads.** The 0.4.98 updater can use a verified GitHub backup when the primary connection fails. Keep your existing Store source. [Update in the app](INSTALL.md#already-installed).
- **Phone pairing.** If the standard page doesn’t load, request a fresh QR for the alternate address. [English](CONNECTION.md#english) · [На русском](CONNECTION.md#ru)
- **Search statistics.** Choosing usage statistics at first launch includes daily outcome counts by service. Previous consent alone leaves this off. [Review the setting](PRIVACY.md#search-statistics).

[Bench results and pending checks](COMPATIBILITY.md#test-results-for-0498) · [0.4.98 sizes](https://github.com/elet-ai-lab/elet-media/blob/v0.4.98/INSTALL.md#download-sizes)

## 0.4.97 · Store and in-app update · 26 December 2026

**Previous release.** [Install with MGU Store](INSTALL.md#first-install) or [update inside Elet Media](INSTALL.md#already-installed).

- YouTube search and HDRezka can now show a connection tip after certain failures if Elet is reachable. If the selected service already uses VLESS, the app suggests checking that server.
- The tip cannot establish why a request failed. Empty results, sign-in issues, certificate errors, quota errors and server errors do not trigger it.
- From 0.4.94, 0.4.95 or 0.4.96 the tested update needs just the app. Video service 0.2.9 and the published socket adapter are unchanged.

[Bench results](COMPATIBILITY.md#test-results-for-0497) · [0.4.97 sizes](https://github.com/elet-ai-lab/elet-media/blob/v0.4.97/INSTALL.md#download-sizes) · [Connection help](CONNECTION.md#english) · [На русском](CONNECTION.md#ru)

## 0.4.96 · Store and in-app update · 26 December 2026

**Previous release.** This build introduced one optional personal VLESS profile for selected services. The profile and service routes start off. Pairing uses a phone and a code shown on both screens. [Review what is transferred and stored](PRIVACY.md#optional-vless-profile) before pairing.

The Store source also accepts mixed case in the catalog path. Use the [canonical address](INSTALL.md#first-install) with lowercase `https://`.

## 0.4.95 · Store and in-app update · 26 December 2026

**Previous release.** From 0.4.94, only the app changed.

- **VK Video** now uses the cover images VK provides for the catalog and watch history. It retries temporary image download failures.
- **YouTube search** retries a temporary network failure and distinguishes connection problems from a declined request or an unreadable response.
- **Home** keeps the focus outline and controls aligned with the history cards as you slide to resume.

[Bench results for 0.4.95](COMPATIBILITY.md#test-results-for-0495) · [Archived download sizes](https://github.com/elet-ai-lab/elet-media/blob/v0.4.95/INSTALL.md#download-sizes)

## 0.4.94 · Store and in-app update · 26 December 2026

**Previous release.** Both channels offered the same 0.4.94 app package and video service 0.2.9. [Archived installation sizes](https://github.com/elet-ai-lab/elet-media/blob/v0.4.94/INSTALL.md#download-sizes).

- Updated credits for playback components and added FFmpeg rebuild instructions.
- Updated a shared video helper in the video service. The decoder binary is unchanged.
- Included the decoder change history and license notices in the 0.2.9 video service. [See the component notes](NOTICE.md).

We tested a short HLS clip in the emulator. See [what has been tested](COMPATIBILITY.md) before interpreting results from earlier versions.

## 0.4.93 · Store and in-app update · 26 December 2026

**Previous release. Superseded by 0.4.94 in both channels.**

- The player spends less time waiting when a stream changes quality and the audio pause is confirmed. A bench test showed a shorter transition. Audible interruptions still need a vehicle test.
- Optional usage statistics now count widescreen video such as 1280 × 544 in the 720p group. This changes how existing counters are classified. No new fields were added.
- A clean test profile installed all nine components from the live Store. [Compatibility](COMPATIBILITY.md) lists the remaining checks.

## 0.4.92 · In-app update · 25 December 2026

**Previous in-app update. Superseded by 0.4.93.**

- When an HDRezka stream labeled 720p is unexpectedly small, the player checks the actual frame size of another stream. In a bench test, playback continued on the original stream when the first higher-resolution segment failed to load. The decoder limit is still 1280 × 720.
- Setup was tested on two isolated profiles. A first installation, playback, audio and wake from sleep still need testing on a vehicle.

## 0.4.90 · 25 December 2026

**Previous in-app update. Superseded by 0.4.92.**

- The player now adjusts frame timing when the BMW audio clock advances in steps. The effect on visible pauses and lip sync still needs an in-car check.
- Buffer time and network status now appear at the lower right of the player, above the controls.

**Known limitation.** Some VK Video streams at 720p and 50 or 60 fps may fail to start.

## 0.4.89 · 25 December 2026

**Checked on one previously configured X7.**

- Changed how video resumes when the audio stream reopens.
- Short checks included HDRezka, VK Video and a downloaded episode. Timing differences were still observed. Long playback sessions and startup after sleep remain open checks.
