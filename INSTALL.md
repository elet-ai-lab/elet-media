# Pilot setup

[Overview](README.md) · [Compatibility](COMPATIBILITY.md) · [Privacy choices](PRIVACY.md)

**Enrollment is closed.** The pilot build under review is 0.4.94. Wait for a private invitation with the exact version, installation route and test clip. A catalog entry alone does not authorize installation. Never add this repository or an in-app update address to MGU Store.

**Package sizes for [0.4.94](CHANGELOG.md).** The complete Store package list totals 261,323,717 bytes across nine components. In our update test, the 0.4.89 and 0.4.93 profiles each needed two packages totaling 8,519,293 bytes. The app alone is 8,024,798 bytes. Your system may already have some components. Use the size confirmed for your installation.

**Component sources for 0.4.94** · [Video service 0.2.9, ytdec and the playback socket adapter](https://github.com/elet-ai-lab/elet-media/tree/e246a76c20725f33b3046534f926f050827c3756/video-service) · [Licenses and FFmpeg source instructions](NOTICE.md#finding-the-source-materials)

The source is free to download without an invitation. These links are for reading or rebuilding the components. Do not enter them in Store.

## Which address goes where?

| What you received | Where to use it |
| --- | --- |
| Store source | **MGU Store → Sources**, for a first installation only |
| Test clip | **Elet Media → Settings → Technical → Advanced → Add link** |
| Update notice | Open **App update** in Elet Media. No address to type. |

## Before you start

Park, select P and keep stable external power connected throughout installation. Confirm the [head unit requirements](COMPATIBILITY.md), free space, a current backup and a recovery plan with your coordinator. Stop if anything is uncertain.

## Already installed

1. Check **Settings → About**. If the invited version is installed, skip the update. If yours is newer, ask the coordinator before proceeding.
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

Open Elet Media from the apps menu. You can decline both daily reports with **No thanks** (the rightmost option on the Russian consent screen). Tap **RU → EN** on the home screen for English. Check the installed version again.

**Open the test clip.** Go to **Settings → Technical → Advanced** (the row marked **HLS links**). In **Saved links**, choose **Add link**. The HTTPS prefix is already there. Type the rest of the address from your invitation, then choose **Done → Watch**. The app saves the address, so never enter passwords or access tokens. Never add the clip address to MGU Store. You don’t need a video service account for this test.

Play only the agreed test clip while parked. Pause, resume and skip ten seconds each way. After one minute, note the time. Use **Back** to leave full screen, close the player and return through settings to Home. Slide right on **Continue watching**. Note where the picture starts again and check the sound. Playback may repeat a few seconds. Return to the regular iDrive screen. After the next normal sleep cycle, check whether Elet Media starts again.

Stop if the app interferes with normal vehicle functions. Report the result privately to your coordinator, even if everything worked. The support QR is optional. [Review what it shares](PRIVACY.md) before scanning. Keep security and safety concerns out of public issues.
