# Pilot setup

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Privacy choices](PRIVACY.md)

**Enrollment is closed.** Wait for a private invitation with the version, installation route and test clip. Never enter this repository or an in-app update address in MGU Store.

[First install](#first-install-by-invitation) · [Already installed](#already-installed) · [Setup stopped](#if-setup-stops) · [Test playback](#first-minute-in-the-app)

## Download sizes for [0.4.94](CHANGELOG.md)

| Test profile | Download |
| --- | ---: |
| First install, all nine components | 261,323,717 bytes |
| Update from 0.4.89 or 0.4.93, two packages | 8,519,293 bytes |
| App alone | 8,024,798 bytes |

Your system may already have some components. Use the size confirmed for your installation.

**Component sources for 0.4.94** · [Video service 0.2.9, ytdec and the playback socket adapter](https://github.com/elet-ai-lab/elet-media/tree/e246a76c20725f33b3046534f926f050827c3756/video-service) · [Licenses and FFmpeg source instructions](NOTICE.md#finding-the-source-materials)

Anyone can download these sources for free. Do not enter these links in Store.

## Which address goes where?

| What you received | Where to use it |
| --- | --- |
| Store source | **MGU Store → Sources**, for a first installation only |
| Test clip | **Elet Media → Settings → Technical → Advanced → Add link** |
| Update notice | Open **App update** in Elet Media. No address to type. |

## Before you start

Park, select P and keep stable external power connected throughout installation. Confirm the [head unit requirements](COMPATIBILITY.md), free space, a current backup and a recovery plan with your coordinator. Stop if anything is uncertain.

## Already installed

1. Check **Settings → About**. If the invited version is installed, [start the playback check](#first-minute-in-the-app). If yours is newer, stop and ask the coordinator. Do not add a second Store source.
2. Open **Settings → Support → App update**. Select **Check now** if needed.
3. Match the version, size and notes to your invitation. If they match, select **Download and install** once. If the result is unclear, check **About** before taking another action. Do not retry if the new version is already present.

## First install by invitation

1. In **MGU Store → Sources**, add only the source provided in your invitation. Refresh it if already present. If multiple sources offer Elet Media, stop and check with the coordinator.
2. Open **Elet Media** and compare the version with your invitation. A missing or different version means **stop**. Do not install an older build to reach a newer one.
3. Select **Install** once. Keep power and network available while the queue runs. After the queue finishes, wait for the next normal head unit startup. Check **Settings → About** before testing.

## If setup stops

1. Keep power connected. Note the component, step and short error message. Don’t restart the head unit or remove shared components to clear an error.
2. If the app opens, check **Settings → About**. If the invited version is already present, do not install it again. A completed queue can still have services waiting for the next normal startup.
3. If a version is missing, a recovery prompt appears or the result is unclear, stop and contact your coordinator privately. A video service update can finish before the app does. Wait for the coordinator to confirm which component needs attention.

## First minute in the app

Open Elet Media from the apps menu. **No thanks** declines both daily reports. Monthly counting has its own switch under **Settings → Privacy**. Tap **RU → EN** on Home for English. Confirm the version under **Settings → About**.

**Open the test clip.** Go to **Settings → Technical → Advanced** (the row marked **HLS links**). In **Saved links**, choose **Add link**. The HTTPS prefix is already there. Type the rest of the address from your invitation, then choose **Done → Watch**. The app saves the address, so never enter passwords or access tokens. Never add the clip address to MGU Store. You don’t need a video service account for this test.

Use only the agreed 96-second clip while parked in P. Stop immediately if a vehicle function is affected.

1. **Play.** Check the picture and sound. Pause, resume and skip ten seconds in each direction.
2. **Leave.** After about a minute, note the playback time. Use **Back** to leave full screen, close the player and return to Home.
3. **Resume.** Slide right on **Continue watching**. Note the first time shown and check whether the sound matches the picture. [A few seconds may repeat](COMPATIBILITY.md#test-results-for-0494).
4. **Return to iDrive.** Check normal controls. After the next normal sleep cycle, check whether Elet Media starts again. If you have not tried this yet, say so.

## Send a private result

Reply to the person who invited you, even if everything worked. Use the example below as a guide. Replace the details with your own observations.

> X7 · 0.4.94 · phone hotspot. Sound, pause and both skips worked. I left at 01:04 and resumed at 00:59. Audio stayed in sync. Returned to iDrive normally. Wake from sleep still to check.

For a problem, include the step, what you expected and what happened. Leave out names, VINs, addresses, video titles, links, codes, photos and logs. The support QR is optional. [Review what it shares](PRIVACY.md#before-opening-a-support-link) before scanning.

For a security or safety concern, [use the private reporting route](SECURITY.md).
