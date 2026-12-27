# Elet Media video service 0.2.9

This directory contains the video service, the modified RideTube decoder and the socket adapter used by Elet Media 0.4.94 through 0.4.100 for iDrive 7. It is a source snapshot for study, modification and rebuilding. The rest of the app, service credentials, BMW SDK, firmware and signing infrastructure are outside this snapshot.

## How it works

The [client adapter](apps/rezka_touch/hardware-video.js) talks to the [service](tools/rezka-video-d/daemon.js) over a local Unix socket. The service runs the [decoder](native/ytdec/README.md) as a child process. The [index writer](apps/rezka_touch/mgyi.js) records video access units. Playback uses timestamps from the audio clock and a shared video output. Some directory names still use the earlier name Rezka Touch.

## Local data and packaging

The service uses local sockets, per-session keys, temporary media and on-device downloads. Profile recovery can restore viewing history from a previous installation. The source does not include user databases, keys or media. Back up your data before testing any changes. Removing the application may leave files outside its profile.

The source component description is an input to the packer. It records historical minimum versions. The [packer](https://github.com/robertnisipeanu/mgu-store/blob/8acd23203a2da35713e3e00cd803b57a821ad8df/deploy/hu#L180-L191) leaves dependency and removal policy to the distribution catalog. The reviewed 0.4.94 through 0.4.100 Store routes use mgu-render 0.6.29 and mgu-deploy 0.8.34. This source tree cannot be used as a Store catalog.

## Build and test on a development machine

Use a clean checkout, Node.js, Python 3, GNU Make, a C++14 compiler, file and Docker with linux/amd64 support. Start in this directory. The JavaScript checks use a substitute decoder. The packaging script places the shared index writer and recovery helper alongside the daemon. Running the daemon from its source directory skips that step. No vehicle or video account is needed.

```sh
node checks/rezka-video-d.js --unix
make -C native/ytdec test
make -C native/ytdec VERSION=dev target
```

The version override matches the original source export. The target uses [this Dockerfile](native/ytdec/docker/Dockerfile). It builds link stubs from symbol lists. Actual hardware playback requires the system libraries on a compatible head unit. See the [decoder notes](native/ytdec/README.md) for further details.

To package the service locally, set MGU_STORE to an independent checkout of [MGU Store at 8acd232](https://github.com/robertnisipeanu/mgu-store/tree/8acd23203a2da35713e3e00cd803b57a821ad8df). The following command only builds an archive. The systemd unit is specific to the target system. Do not start it on a workstation.

```sh
sh tools/rezka-video-d/build.sh
shasum -a 256 native/ytdec/build/target/ytdec dist/rezka-video-d@0.2.9.tgz
```

Reference hashes for the distributed build are given below. Different toolchains or archive libraries can produce different bytes.

| File | SHA-256 |
| --- | --- |
| ytdec | `d6de415b64dbf6fc90a37a822d8f5bba2b1152be99a39ff4cb475005d60b10bd` |
| rezka-video-d@0.2.9.tgz | `3e68eaf27208d8d739bdb42a2d1c6999185410600b5bfb833471cee011501047` |

## License and credits

Read [the service notice](LICENSING.md) alongside the notices inside the packaged files.

Copyright © 2026 Artem Dubik for the Elet Media contributions in this directory. You may redistribute and modify these contributions under the [GNU General Public License](LICENSE), version 3 or any later version, without warranty to the extent permitted by law. This grant covers the service, client adapter, shared index writer, related packaging and test files and Elet changes to ytdec. It applies only to the material in this directory. Preserve the license and notices when sharing the source.

- RideTube by JustAnotherPU and code from Robert Nisipeanu’s waze-on-cluster are covered by GPL-3.0-or-later. See [credits](native/ytdec/NOTICE.txt) and [dated changes](native/ytdec/CHANGES.txt).
- The vsomeip symbol list retains [MPL 2.0](native/ytdec/MPL-2.0.txt). The Intel Media SDK header declarations retain their [MIT notice](native/ytdec/abi/include/mfx/LICENSE).
- The [original media client notice](LICENSES/media-client-MIT.txt) is preserved. On 26 December 2026 the packaging script was adjusted to read it from this directory’s LICENSES folder. The resulting archive retains the historical filename LICENSE for that MIT notice. Keep this source snapshot and its GPL terms with any distribution of the service.

Software licenses grant no rights to videos, brands or access to external video services.
