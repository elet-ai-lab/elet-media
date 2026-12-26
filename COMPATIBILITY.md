# Compatibility

[Overview](README.md) · [Pilot setup](INSTALL.md)

**The pilot covers prepared BMW iDrive 7 (MGU) systems only.** A model name or year alone cannot establish compatibility. A factory system without the required software is outside the pilot.

| Check | What to confirm |
| --- | --- |
| Head unit | iDrive 7 with MGU Store, the required SDK already present and the built-in Node runtime |
| Installation tools | The 0.4.93 test used MGU Updater 0.8.65 and mgu-deploy 0.8.34. Confirm the combination for your invited build with the coordinator. |
| Network | A stable connection for MGU Store or the in-app updater, including access to the required download hosts |
| Recovery | Stable external power, enough space for the installation queue and a backup the coordinator can restore |

This project does not supply an SDK or instructions for modifying a factory head unit. iDrive 8, 8.5 and 9 are outside the pilot.

## 0.4.94 · Pending checks

**Package check.** On 26 December 2026, both live catalogs matched the release files. The packaged updater verified the signed catalog and the app and service downloads matched their checksums. In a simulated update from 0.4.89 and 0.4.93, the updater selected video service 0.2.9 and then app 0.4.94. A second check found no further steps.

**First installation on a test profile.** A clean, simulated iDrive 7 profile downloaded and installed all nine components from the live Store. All nine were present on readback. Five services were waiting for the next normal startup. This check did not run on a vehicle.

**Emulator check.** In both Russian and English, we entered a local HTTPS test address with the on-screen keyboard, restarted the app and played the saved HLS clip. The English test also covered a minute of playback, pause, ten-second skips in both directions and switching from Fit to Fill on a 1920 × 720 display. Sliding right on Home resumed playback. We left at 01:03. Home showed 01:03, Saved links showed 00:58 and playback resumed just before 00:59. Vehicle audio and sleep are still untested on this build.

Before anyone is invited, we need to confirm installation on a prepared iDrive 7 without Elet Media, an upgrade on an existing system, startup after sleep, audio sync and a return to normal vehicle functions. The coordinator will confirm the approved test clip and support route.

## Earlier checks

- **Vehicle.** An existing installation was updated to 0.4.89 on one BMW X7. Short playback checks covered HDRezka, VK Video and a downloaded episode. This does not establish a clean installation, long-session stability or compatibility across vehicle models.
- **Emulator.** Interface checks include 1280 × 480 and 1920 × 720 layouts. The images here show the 1920 × 720 emulator. Screen size alone does not establish hardware support.
- **Store test.** On 26 December, an isolated iDrive 7 test profile fetched the live Store catalog and installed all nine components for 0.4.93. All nine versions matched on readback. Five services were waiting for the next normal startup.

These results apply only to the versions and setups listed above. They do not establish compatibility for 0.4.94.

Use video only while parked in P. If a normal vehicle function is affected, stop using the app and contact the pilot coordinator.
