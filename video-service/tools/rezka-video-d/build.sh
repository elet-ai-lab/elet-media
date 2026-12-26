#!/bin/sh
set -eu

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
ytdec=${1:-"$root/native/ytdec/build/target/ytdec"}
out=${2:-"$root/dist"}
: "${MGU_STORE:?set MGU_STORE to an mgu-store checkout}"
if ! file -b "$ytdec" | grep -Eq '^ELF 64-bit .*executable, x86-64'; then
    echo "Expected the patched x86-64 Linux ytdec from native/ytdec (make target)" >&2
    exit 1
fi

stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
trap 'exit 1' HUP INT TERM
mkdir "$stage/systemd"
cp "$here/component.json" "$here/profile-recovery.js" "$here/daemon.js" "$here/ipc.js" "$here/download-store.js" "$here/session-key.js" "$stage/"
cp "$here/systemd/rezka-video-d.service" "$stage/systemd/"
cp "$root/tools/rezka-update/preserve-history.js" "$root/apps/rezka_touch/mgyi.js" "$stage/"
cp "$root/LICENSES/media-client-MIT.txt" "$stage/LICENSE"
install -m 0755 "$ytdec" "$stage/ytdec"
cp "$here/NOTICE.txt" "$stage/"
cp "$root/tools/rezka-update/notices/MPL-2.0.txt" "$stage/"
# Keep paths, owners and timestamps independent of the packaging host.
python3 -I -B - "$root/native/ytdec" "$stage" <<'PYTHON'
import gzip, sys, tarfile
from pathlib import Path
src, stage = map(Path, sys.argv[1:])
files = {name: src / name for name in ('LICENSE', 'README.md', 'CHANGES.txt', 'Makefile')}
for folder in ('src', 'test', 'abi', 'docker', 'tools'):
    for path in (src / folder).rglob('*'):
        if path.is_symlink() or path.name.startswith('.') or path.name == '__pycache__':
            raise ValueError('Unexpected decoder source path: ' + path.name)
        if path.is_file():
            files[path.relative_to(src).as_posix()] = path
files.update({name: stage / name for name in ('NOTICE.txt', 'MPL-2.0.txt')})
with (stage / 'ytdec-source.tgz').open('xb') as raw, gzip.GzipFile(filename='', fileobj=raw, mode='wb', mtime=0) as stream:
    with tarfile.open(fileobj=stream, mode='w|', format=tarfile.USTAR_FORMAT) as tar:
        for name, path in sorted(files.items()):
            if path.is_symlink() or not path.is_file():
                raise ValueError(name)
            item = tarfile.TarInfo(name)
            item.size = path.stat().st_size
            item.mode = 0o755 if path.stat().st_mode & 0o111 else 0o644
            with path.open('rb') as body:
                tar.addfile(item, body)
PYTHON
node "$MGU_STORE/deploy/hu" artifact "$stage" --out "$out"
