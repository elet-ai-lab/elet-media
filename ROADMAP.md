# Roadmap

[Overview](README.md) · [Vehicle tests](COMPATIBILITY.md#vehicle-tests) · [Release notes](CHANGELOG.md) · [Send feedback](INSTALL.md#send-a-private-result)

**Open beta 0.4.98** · 27 December 2026

[0.4.98](CHANGELOG.md) adds a backup download route and an [alternate pairing QR](CONNECTION.md#alternate-qr-code). Both need field checks. [Search statistics](PRIVACY.md#search-statistics) can now distinguish an empty result from a network error.

## Now · verify the beta

| Area | What to check |
| --- | --- |
| Connection | Check search and playback separately on a direct connection. With an optional personal profile, try both pairing addresses on a phone. Check the selected routes and the return to Direct. Keep guest VK on Direct. |
| Home and search | Check the focus outline during resume, VK covers in history and YouTube search on the car’s connection. |
| Installation | Upgrade the existing X7 installation and check history, settings and downloads. Separately test a first install on a prepared system that has never had Elet Media. |
| Sound and picture | Compare the first frame with the first sound. Check the [96-second clip](INSTALL.md#first-minute-in-the-app) after pausing, skipping and resuming. |
| Long sessions | Repeat playback starts, run a longer video and check for freezes, restarts or growing memory use. |
| Return to iDrive | Check the normal controls and audio after leaving the player. Open the app again after the car wakes. |
| Private feedback | Confirm that a test report sent from a phone reaches support and the sender gets a receipt. |

## Next · improve playback

- **Slow connections.** Compare startup time and sound interruptions before changing how much media the player buffers.
- **Network changes.** Measure how long picture and sound take to return when a connection drops. Check quality changes separately.

## Exploring

- More video sources that can share search and watch history.
- Smoother quality changes on YouTube without losing audio.
- Resuming after CarPlay navigation prompts.

These ideas have no committed release date. New versions will appear in [GitHub Releases](https://github.com/elet-ai-lab/elet-media/releases). Install through [MGU Store](INSTALL.md#first-install) and update [inside the app](INSTALL.md#already-installed).

## How to help

Already tried the beta? [Send a short private result](INSTALL.md#send-a-private-result), even if everything worked. Only test while parked in P. For a safety or security concern, [report privately](SECURITY.md).
