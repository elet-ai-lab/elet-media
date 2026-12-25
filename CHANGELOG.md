# Pilot notes

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Setup](INSTALL.md)

First installations remain on hold. The demo shows the existing pilot build.

## 0.4.92 · Local candidate · 25 December 2026

**Bench checks only. This build is not available through the pilot.**

- When an HDRezka stream labeled 720p is unexpectedly small, the player checks the actual frame size of another stream. In a bench test, playback continued on the original stream when the first higher-resolution segment failed to load. The decoder limit is still 1280 × 720.
- Setup was tested on two isolated profiles. A first installation, playback, audio and wake from sleep still need testing on a vehicle.

## 0.4.90 · 25 December 2026

**Offered to eligible existing installations at the last check. Vehicle verification pending.**

- The player now adjusts frame timing when the BMW audio clock advances in steps. The effect on visible pauses and lip sync still needs an in-car check.
- Buffer time and network status now appear at the lower right of the player, above the controls.

**Known limitation.** Some VK Video streams at 720p and 50 or 60 fps may fail to start.

## 0.4.89 · 25 December 2026

**Checked on one previously configured X7.**

- Changed how video resumes when the audio stream reopens.
- Short checks included HDRezka, VK Video and a downloaded episode. Timing differences were still observed. Long playback sessions and startup after sleep remain open checks.
