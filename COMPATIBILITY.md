# Compatibility

[Overview](README.md) · [Install or update](INSTALL.md) · [Vehicle tests](#vehicle-tests) · [Roadmap](ROADMAP.md)

**The beta covers prepared BMW iDrive 7 (MGU) systems only.** A model name or year alone cannot establish compatibility. A factory system without the required software is outside the beta.

| Check | What to confirm |
| --- | --- |
| Head unit | iDrive 7 with MGU Store, the required SDK already present and the built-in Node runtime |
| Installation tools | The 0.4.100 Store catalog lists MGU Updater 0.8.65 and mgu-deploy 0.8.34. Check these versions with your installer if unsure. |
| Network | A stable connection for MGU Store or the in-app updater, including access to the required download hosts |
| Recovery | Enough space for the installation queue and a backup you or your installer can restore |

This project does not supply an SDK or instructions for modifying a factory head unit. iDrive 8, 8.5 and 9 are outside the beta.

## Vehicle tests

My BMW X7 is the only car I’ve tested so far. These are three checks on the **same prepared iDrive 7**, all on 25 December 2026.

| Build | BMW X7 · iDrive 7 |
| --- | --- |
| **0.4.89** | Updated from 0.4.88 and kept watch history. Played short segments from HDRezka, VK Video and a downloaded episode. |
| **0.4.88** | Used the iDrive controller to move focus on Home and start a video. Other menus were tested in the emulator. |
| **0.4.87** | Searched all three sources. Played HDRezka, VK Video, YouTube and a saved video. Switched in and out of full screen. |

**Limits.** On 0.4.87, YouTube was slow to resume after pausing. The car stayed connected during the saved-video check. On 0.4.89, timing differences appeared in the logs. The silent recording cannot establish lip sync.

None of these runs covered a first installation on a clean system. **0.4.100 is still awaiting vehicle verification.**

### Help extend the table

[Send a private result](INSTALL.md#send-a-private-result) in English or Russian. Include the model, iDrive generation, build and whether you installed or updated. Mention the controls you tried, audio sync and what happened after sleep. “Not tested” is useful. Leave out VINs, account names, photos and logs.

If you’d like your result listed, say whether we may publish an anonymous summary with the model and build. A single report describes one setup. It does not establish support for an entire model range.

## Test results for 0.4.100

| Check | Result |
| --- | --- |
| [First install](INSTALL.md#first-install) | MGU Updater 0.8.65 and Deploy 0.8.34 installed all nine components from `https://elet.ai/7` on a Linux model of iDrive 7. Five services were waiting for the next system startup. |
| Update | From 0.4.99 the signed update selected only the app. In the model the saved position and settings survived. A repeat check offered nothing. Existing Store installations retained their source. |
| Recovery | The test rejected a deliberately damaged installation. Automatic rollback was deferred. If setup stops, [get help before retrying](INSTALL.md#if-setup-stops). |
| Pairing | WebKit and Chromium completed a test transfer through both QR addresses using a synthetic profile. On a test server that rejected QQ, the Chrome option worked after a separate test. |

**Pending** · Pairing on a physical phone, first startup on a vehicle, playback and wake from sleep. [Sizes and checksum](INSTALL.md#download-sizes)

## Test results for 0.4.98

| Check | Bench result |
| --- | --- |
| Store | Both catalogs matched. A simulated install checked all nine packages, including five third-party packages from a verified local copy. The VK package resumed after an interrupted download. |
| Update | The signed update plan selected only the app from 0.4.94 through 0.4.97. From 0.4.89 or 0.4.93 it also selected the video service. A repeat check on 0.4.98 selected nothing. |
| Backup route | The 0.4.98 client fetched the signed catalog and verified the files from GitHub after simulated connection failures. The installer was simulated. |
| Phone pairing | Both live relays passed one-time delivery tests with synthetic data. The English and Russian pairing flows ran on a test system. |
| Search statistics | Simulated searches recorded one network error and one success locally. The test did not send these counts to the live service. |

**Still pending** · A physical phone, vehicle installation, playback and recovery on mobile networks. [Connection help](CONNECTION.md#english) · [0.4.98 download sizes](https://github.com/elet-ai-lab/elet-media/blob/v0.4.98/INSTALL.md#download-sizes)

## Test results for 0.4.97

| Check | Result |
| --- | --- |
| Store | All nine package sizes and hashes checked. The app archive matched the in-app channel byte for byte. |
| Update | Clients from 0.4.94 through 0.4.97 verified the published signed catalog and all three archives. The simulated updater selected the app alone from 0.4.94–0.4.96 and the service plus the app from 0.4.89 or 0.4.93. A repeat check on 0.4.97 selected nothing. |
| Connection tips | Simulated failures triggered a YouTube search tip at 1280 × 480 and an HDRezka tip at 1920 × 720. After recovery the YouTube search returned 20 results. |
| Pairing and routing | Tested both languages and display sizes on the bench. A test server delivered all 48 segments of the sync clip. The public relay delivered a synthetic message once and rejected a repeat. |

**Still pending** · A physical phone, a personal profile and playback on a real vehicle. The bench tests do not establish that a specific provider, title or network will work. [Connection help](CONNECTION.md#english) · [0.4.97 download sizes](https://github.com/elet-ai-lab/elet-media/blob/v0.4.97/INSTALL.md#download-sizes)

## Test results for 0.4.95

| Check | Result |
| --- | --- |
| First install | Verified all nine Store packages against the catalog. A first install on a prepared vehicle is pending. |
| Update | The simulated updater selected only the app from 0.4.94. From 0.4.89 and 0.4.93 it selected video service 0.2.9 and then the app. A repeat check found no further steps. |
| Home | 36 checks covered the history cards, focus outline and controls during the slide to resume. |
| Search and artwork | 16 YouTube search cases passed. VK tests covered poster selection, history and retries after a temporary failure. |

These are bench results. A service can return different results on another network. [Known issues](README.md#known-issues) · [0.4.95 download sizes](https://github.com/elet-ai-lab/elet-media/blob/v0.4.95/INSTALL.md#download-sizes)

## Test results for 0.4.94

| Check | Result for 0.4.94 |
| --- | --- |
| First install | All nine components installed on a clean simulated profile. |
| Update | In simulations from 0.4.89 and 0.4.93, two packages were selected. The next check found no updates. |
| Test clip | Played in both languages in the 1920 × 720 emulator. About five seconds repeated on resume. |
| Vehicle | No maintainer vehicle test for this build. |

<details>
<summary><strong>See the test conditions and recovery results</strong></summary>

**Package check.** On 26 December 2026, both live catalogs matched the release files. The packaged updater verified the signed catalog and the app and service downloads matched their checksums. In a simulated update from 0.4.89 and 0.4.93, the updater selected video service 0.2.9 and then app 0.4.94. A second check found no further steps.

**First installation on a test profile.** A clean, simulated iDrive 7 profile downloaded and installed all nine components from the live Store. The profile reported all nine installed versions. Five services were waiting for the next normal startup. This check did not run on a vehicle.

**Emulator check.** In Russian and English, we entered the test clip address with the on-screen keyboard, restarted the app and played the saved HLS stream over HTTPS. On the 1920 × 720 display we also tested pause, ten-second skips in both directions, Fit, Fill and the home screen slider after a minute of playback.

**Resume time.** The player repeated about five seconds. In the network test, Home showed 01:05 and playback resumed at 01:00. In an earlier local test, Home showed 01:03 and Saved links showed 00:58. The first frame appeared just before 00:59. Please record both times if you take part.

**Interrupted installations.** Eight in-app update cases and four Store cases passed on local models. We tested interrupted downloads, damaged files and a partially completed update. In the last case the video service had already changed to 0.2.9. With approval, the updater finished by installing just the app. A separate recovery test restored the previous video service. These checks simulated component installation. They did not interrupt power on a vehicle.

</details>

## Pending checks

Vehicle checks are still pending for both installation routes. We need to confirm an upgrade on an existing system and a first installation on a prepared iDrive 7 without Elet Media. We also need to check audio sync, normal vehicle functions, startup after sleep and the private support route. [Choose the correct installation route](INSTALL.md) and [send a private result](INSTALL.md#send-a-private-result) if you take part.

## Earlier checks

- **Emulator.** Interface checks include 1280 × 480 and 1920 × 720 layouts. The images here show the 1920 × 720 emulator. Screen size alone does not establish hardware support.
- **Store test.** On 26 December, an isolated iDrive 7 test profile fetched the live Store catalog and installed all nine components for 0.4.93. All nine versions matched on readback. Five services were waiting for the next normal startup.

The earlier vehicle and emulator results apply only to the versions and setups listed above. Vehicle compatibility for 0.4.100 is still being checked.

Use video only while parked in P. If a normal vehicle function is affected, stop using the app and [report it privately](SECURITY.md).
