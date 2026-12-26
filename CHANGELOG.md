# Release notes

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Setup](INSTALL.md) · [Roadmap](ROADMAP.md) · [GitHub Releases](https://github.com/elet-ai-lab/elet-media/releases)

The open beta is available without signup. GitHub release archives contain these guides, demo media and the published playback components. Use MGU Store to install the app. The screenshots and edited slider demo show the 0.4.94 emulator with the built-in coastal background enabled.

## 0.4.94 · Store and in-app update · 26 December 2026

**Open beta.** Both channels now list the same 0.4.94 app package. The video service is 0.2.9. See [download sizes](INSTALL.md) for a full installation and the two simulated upgrades. The in-car check is pending.

- Updated credits for playback components and added FFmpeg rebuild instructions.
- Updated a shared video helper in the video service. The decoder binary is unchanged.
- Included the decoder change history and license notices in the 0.2.9 video service. [See the component notes](NOTICE.md).

We tested a short HLS clip in the emulator. The first vehicle check will cover playback, sound, seeking and resume while parked. See [what has been tested](COMPATIBILITY.md) before interpreting results from earlier versions.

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
