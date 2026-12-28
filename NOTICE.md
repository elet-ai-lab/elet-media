# Credits and terms

**Store 0.4.101** · The packaged video service and app socket adapter match the [published playback components](https://github.com/elet-ai-lab/elet-media/tree/v0.4.101/video-service). See the version-specific notices inside the packages.

[Overview](README.md) · [Compatibility](COMPATIBILITY.md)

The [video service 0.2.9, modified ytdec decoder and socket adapter for 0.4.94 through 0.4.100](video-service/README.md) have their own [license notice](video-service/LICENSING.md). The grant covers the listed source and corresponding packaged code. It does not extend to the rest of the app, brand, guides or artwork. [GitHub’s terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) allow viewing and forking a public repository on GitHub. All third-party terms remain in effect. The source tree contains no BMW SDK or streaming-provider footage. Release assets include Elet Media packages for MGU Store. Five additional dependencies are downloaded from their publishers. Each package retains its own terms.

BMW and iDrive are trademarks of their respective owner. HDRezka, VK Video and YouTube are independent services. Their names describe compatibility. No endorsement or partnership is implied. Access, availability and permitted uses depend on each service and the rights to each work.

## Demonstration footage

The interface was recorded in the 0.4.94 emulator using sample history. We generated the eight posters and ferry stills with Google Flow and Nano Banana 3. We animated the ferry shot with Happy Wan in Higgsfield. The sample library was preloaded with artwork. The edited demo combines frames from the emulator with the generated video. We controlled the timing of the slider and transition for this recording. It does not show real startup speed or in-car performance. The cover uses the same AI-generated ferry scene. The documentation was prepared with AI assistance. No video from a streaming provider appears in the demo. The sample titles do not imply catalog availability. The home and status controls around the app come from the iDrive7 Apps emulator by cauliflowermossgrape (MIT). Only rendered images appear here. No emulator software or font files are included.

The [search demo](README.md#one-search-three-sources) uses the 0.4.94 emulator. We entered `ferry` once and supplied fictional responses locally for HDRezka, VK Video and YouTube. The titles, channels and durations are examples. We added the touch indicator and sample-data label and edited the timing. This demo shows the interface only. It does not measure live search speed or verify playback from any service.

The [silent ferry clip](INSTALL.md#try-the-ferry) loops the generated shot forward and backward for 96 seconds. The [sync timer](INSTALL.md#first-minute-in-the-app) is a separate clip with audio.

## 0.4.95 through 0.4.100 · Playback components

The video service package, decoder and published socket adapter are unchanged from 0.4.94. The app still includes the FFmpeg rebuild and relinking instructions. [Source files and build steps](video-service/README.md).

## 0.4.94 · Playback components

The 0.4.94 app package includes FFmpeg rebuild and relinking instructions, credits for the Ubuntu font atlases and separate notices for astring and meriyah. The 0.2.9 video service credits JustAnotherPU for RideTube. Its ytdec source archive includes a change history for 2 and 11 December 2026, the GPL text, the MPL 2.0 text and the Intel header license.

These details describe the packages reviewed on 26 and 27 December. We rebuilt ytdec from the sources in 0.2.9 and repackaged the service. Both files matched their distributed counterparts byte for byte. See the [build steps and reference hashes](video-service/README.md).

### Finding the source materials

The app and the video service are separate packages. You can inspect their archives on a computer without running the installer.

- **ytdec** · Open the [decoder source](video-service/native/ytdec/README.md) or look inside video service 0.2.9 under `files/`. The archive starting with `ytdec-source` includes build files, tests, licenses and a change history. The credits are in `NOTICE.txt` alongside the archive.
- **FFmpeg** · In app 0.4.94 through 0.4.100, open `FFmpeg-rebuild.txt` under `package/javascript/licenses/`. It identifies the source download, checksums and instructions for rebuilding the WebAssembly module.
- **Cluster render client** · In the app, see `cluster_render_client.js` under `package/javascript/` and the MPL text in the adjacent `licenses/` folder.

If you received an update and cannot find these materials, use the [project contact](PRIVACY.md). Include the component name and version. No vehicle information is needed.

## Software supplied separately with 0.4.94 through 0.4.100

This summary describes the 0.4.94 through 0.4.100 packages reviewed on 26 and 27 December. Each component retains its own terms. Consult the license texts and source materials for the version you received.

- **MGU media client and MGU App Kit** — MIT notices for Leopold Pöchinger / IbexData GmbH and cauliflowermossgrape.
- **Cluster render client** — MPL 2.0. The client is included as source.
- **Video and image decoding** — tinyh264 / h264bsd under Apache 2.0 and jpeg-js with its upstream notices. The FFmpeg 9.1 decoder uses libavcodec and libavutil under LGPL 2.1 or later. The package notice identifies the source, wrapper and rebuild instructions.
- **Fonts and sounds** — Ubuntu Font Licence 1.0, Noto Sans SC under the SIL Open Font License and effects derived from Button Sounds by Josh Comeau under MIT.
- **Playback tools** — yt-dlp and yt-dlp-ejs use the Unlicense for their original code. The bundled EJS library also contains astring (MIT) and meriyah (ISC). The video service includes a modified ytdec from RideTube (Copyright © 2026 JustAnotherPU, GPL-3.0-or-later). Its source archive in the service package includes the GNU GPL v3 text, build instructions and tests. Parts originate in Robert Nisipeanu’s waze-on-cluster. Component-specific notices also cover MPL and MIT files. The VK helper includes Playwright notices.
- **Xray-core** · Guest helper 0.2.9 includes Xray-core v26.12.22 by Project X contributors under MPL 2.0. [Corresponding upstream source](https://github.com/XTLS/Xray-core/tree/cb0b20ee851d7fd68a903756b0c6ae3cd6486349). In the helper archive, see `files/NOTICE-Xray.md` for build instructions, `files/LICENSE-Xray.txt` for the license and `files/Xray-third-party.txt` for dependency notices.

### Decoder changes in the 0.2.9 video service

The Elet Media project adapted ytdec on 2 December 2026 for its output paths, privilege handling, seeking and offline playback. On 11 December 2026 it added timing comparisons between video frames and the audio clock. The decoder rebuilt from the included source archive matched the distributed binary byte for byte. See the archive for the individual file notices.

MGU Store and its dependencies are separate projects. This summary does not replace the terms, source materials or attribution supplied with any individual package.
