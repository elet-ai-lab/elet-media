"""Reconstruct the only allowed Store shape from a signed ID7 release."""
import base64
import hashlib
import io
import tarfile
import json
import re
from pathlib import Path

import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
APP = "rezka_touch"
INSTALLER = "elet-channel"
TOOLS = {"rezka-video-d", "rezka-vk-guest"}
LOCAL = {APP, INSTALLER} | TOOLS
PUBLIC = "https://ru.elet.ai/"



def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def compact(doc):
    return json.dumps(doc, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode()


def unique(pairs):
    value = dict(pairs)
    require(len(value) == len(pairs), "duplicate key")
    return value


def parse(raw):
    require(0 < len(raw) <= 32768, "metadata size")
    return json.loads(raw.decode("utf8"), object_pairs_hook=unique)


def version(text):
    require(re.fullmatch(r"(?:0|[1-9][0-9]{0,8})(?:[.](?:0|[1-9][0-9]{0,8})){2}", text), "version")
    return tuple(map(int, text.split(".")))


def parts(catalog):
    rows = catalog["components"]
    return unique([(item["id"], item) for item in rows])


def signed(raw, now=None):
    key = (ROOT / "verify.pem").read_bytes()
    require(digest(key) == "5da8a666270db8edf79cbd9923ac337f853feaf280164cedc0bb4499d01650d2", "public key")
    ota = parse(raw)
    signature = base64.b64decode(ota.pop("signature"), validate=True)
    with tempfile.NamedTemporaryFile() as f:
        f.write(signature)
        f.flush()
        result = subprocess.run(["/usr/bin/openssl", "dgst", "-sha256", "-verify",
                                 str(ROOT/"verify.pem"), "-signature", f.name],
                                input=b"Elet-install-bundle-v1\n"+compact(ota),
                                capture_output=True, timeout=10)
        require(result.returncode == 0, "OTA signature")
    require((ota["schema"], ota["distribution"], ota["channel"]) == (3, "id7", "pilot"), "wrong channel")
    start, end = ota["issued"], ota["expires"]
    require(type(start) == type(end) == int and end == start + 30*86400, "window")
    # Existing verified releases stay readable while upstream is down.
    if now is not None:
        require(start <= now + 60 and now < end, "stale or future signature")
    app, = ota["components"]
    require(app["id"] == APP and app["mguHmi"] == ["ID7"], "app")
    return ota


def reconstruct(ota, installer_version):
    raw = (ROOT / "base.json").read_bytes()
    require(digest(raw) == "6f51bebc72b5f4a96d1f6d01e4630c4000381745846dda9f58f6e28c69405fcb", "template")
    template = parse(raw)
    rows = parts(template)
    app = ota["components"][0]
    bundle = ota["eletBundle"]
    tools = unique([(tool["id"], tool) for tool in bundle["tools"]])
    require(set(tools) == TOOLS, "unexpected tool set")
    expected = {k: v["version"] for k, v in rows.items() if k not in LOCAL}
    expected["mgu-deploy"] = rows[APP]["requires"]["mgu-deploy"]
    require(bundle["base"] == expected, "external dependency change needs review")
    for name in LOCAL:
        row = rows[name]
        if name == APP:
            ver, artifact = app["version"], app["artifact"]
        elif name == INSTALLER:
            # The signed installer hash pins the bytes. Its version comes from Store.
            ver, artifact = installer_version, {"sha256": ota["installerSha256"]}
        else:
            ver, artifact = tools[name]["version"], tools[name]
        version(ver)
        filename = name + "@" + ver + ".tgz"
        if name == APP:
            require(artifact["name"] == artifact["url"] == filename, "app path")
        sha = artifact["sha256"]
        require(re.fullmatch("[0-9a-f]{64}", sha), "digest")
        size = artifact.get("size")
        if name != INSTALLER:
            require(type(size) == int and 0 < size <= 32*1024*1024, "archive size")
        row["version"] = ver
        row["artifact"].update(name=filename, url=filename, sha256=sha, size=size)
        if name != APP:
            rows[APP]["requires"][name] = ver
    return template


def candidate(raw, store, now=None):
    ota = signed(raw, now)
    data = parse(store)
    installer = parts(data)[INSTALLER]
    catalog = reconstruct(ota, installer["version"])
    size = installer["artifact"]["size"]
    require(type(size) == int and 0 < size <= 32*1024*1024, "installer size")
    parts(catalog)[INSTALLER]["artifact"]["size"] = size
    # Plain-language edits need no new executable trust. Publish only our vetted copy.
    app = parts(data)[APP]
    for field in ("description", "texts"):
        require(field in app, "missing app description")
        app[field] = parts(catalog)[APP][field]
    # Compare as JSON values. Keep the trusted component order for publication.
    require(data == catalog, "Store differs from signed assembly or approved template")
    for name, row in parts(catalog).items():
        if name in LOCAL:
            row["artifact"]["url"] = PUBLIC + row["artifact"]["name"]
    return catalog


def compare(previous, current):
    prev, new = parts(previous), parts(current)
    for name in LOCAL:
        old, fresh = prev[name], new[name]
        require(version(fresh["version"]) >= version(old["version"]), "downgrade")
        if old["version"] == fresh["version"]:
            require(old["artifact"] == fresh["artifact"], "immutable name reused")
    if prev[APP]["version"] == new[APP]["version"]:
        require(previous == current, "different release with same version")
        return False
    return True


def verified(data, spec):
    require(len(data) == spec["size"] and digest(data) == spec["sha256"], "archive mismatch")
    if spec["name"].startswith(INSTALLER + "@"):
        # OTA signs this archive by digest. Check its internal version before using its name.
        with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as tg:
            entry = tg.getmember("component.json")
            require(entry.isfile() and entry.size <= 32768, "installer manifest")
            manifest = parse(tg.extractfile(entry).read())
            require(manifest["id"] == INSTALLER and manifest["mguHmi"] == ["ID7"] and
                    spec["name"] == INSTALLER + "@" + manifest["version"] + ".tgz", "installer identity")
    return data


def archives(catalog):
    return [row["artifact"] for name, row in parts(catalog).items() if name in LOCAL]
