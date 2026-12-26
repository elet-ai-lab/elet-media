# Compatibility

[Overview](README.md) · [Pilot setup](INSTALL.md)

**The pilot covers prepared BMW iDrive 7 (MGU) systems only.** A model name or year alone cannot establish compatibility. A factory system without the required software is outside the pilot.

| Check | What to confirm |
| --- | --- |
| Head unit | iDrive 7 with MGU Store, the required SDK already present and the built-in Node runtime |
| Installation tools | MGU Updater 0.8.65 or later and mgu-deploy 0.8.34 or later, in a combination approved for your invitation |
| Network | Access to Elet and GitHub Releases for network installation, plus access to your chosen providers for streaming |
| Recovery | Stable external power, enough space for the installation queue and a backup the coordinator can restore |

This project does not supply an SDK or instructions for modifying a factory head unit. iDrive 8, 8.5 and 9 are outside the pilot.

## What has been checked

- **Vehicle.** An existing installation was updated to 0.4.89 on one BMW X7. Short playback checks covered HDRezka, VK Video and a downloaded episode. This does not establish a clean installation, long-session stability or compatibility across vehicle models.
- **Emulator.** Interface checks include 1280 × 480 and 1920 × 720 layouts. The images here show the 1920 × 720 emulator. Screen size alone does not establish hardware support.
- **Store test.** On 26 December, an isolated iDrive 7 test profile fetched the live Store catalog and installed all nine components for 0.4.93. All nine versions matched on readback. Five services were waiting for the next normal startup.
- **Still pending.** Verify 0.4.93 on an actual head unit, including a clean installation, service startup, playback, audio sync and wake from sleep. YouTube availability, account requirements and regional restrictions can vary.

Use video only while parked in P. If a normal vehicle function is affected, stop using the app and contact the pilot coordinator.
