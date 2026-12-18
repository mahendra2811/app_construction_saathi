"""Build a versioned Play AAB on the release Mac using the local upload key."""
import argparse
from datetime import datetime
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import ssl
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / ".android-build"
RELEASES = BUILD / "play-releases"
PACKAGE = "com.pooniya.constructionsaathi"
UPLOAD_SHA256 = "29a3f345077a2edbf55829aa3f3cec15a08ce508b4709da8a85018752a3eb4e8"
KEY_DIR = Path.home() / "Documents/p_project/___credential/construction_saathi_app/play-upload-reset-2026-12-15"


def metadata(current):
    paths = [ROOT / "package.json", ROOT / "package-lock.json"]
    original = [p.read_text() for p in paths]
    package, lock = map(json.loads, original)
    version, code = package["version"], package["androidVersionCode"]
    if lock["version"] != version or lock["packages"][""]["version"] != version:
        raise ValueError("Package and lockfile versions must match.")
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version) or type(code) is not int:
        raise ValueError("Use a major.minor.patch version and an integer androidVersionCode.")
    if not current:
        major, minor, patch = version.split(".")
        version = f"{major}.{minor}.{int(patch) + 1}"
        code += 1
    if not 4 < code <= 2100000000:
        raise ValueError("Production version code is outside the supported range.")
    package.update(version=version, androidVersionCode=code)
    lock["version"] = lock["packages"][""]["version"] = version
    updated = [json.dumps(obj, indent=2, ensure_ascii=False) + "\n" for obj in (package, lock)]
    return version, code, list(zip(paths, original, updated))


def signing_properties():
    directory = Path(os.environ.get("CS_UPLOAD_KEY_DIR", KEY_DIR))
    credentials = dict(line.split("=", 1) for line in
                       (directory / "keystore-credentials.txt").read_text().splitlines() if line.strip())
    return {"store.file": str((directory / "upload-keystore.jks").resolve(strict=True)),
            "store.password": credentials["storepass"], "key.alias": credentials["alias"],
            "key.password": credentials["keypass"]}


def bundletool():
    if shutil.which("bundletool"):
        return ["bundletool"]
    jar = Path(os.environ.get("BUNDLETOOL_JAR", BUILD / "play-release-2.0.0-5/bundletool.jar"))
    return ["java", "-jar", str(jar.resolve(strict=True))]


def verify(bundle, version, code, tool):
    subprocess.run([*tool, "validate", f"--bundle={bundle}"], check=True, stdout=subprocess.DEVNULL)
    manifest = ET.fromstring(subprocess.check_output([*tool, "dump", "manifest", f"--bundle={bundle}"]))
    ns = "{http://schemas.android.com/apk/res/android}"
    identity = manifest.get("package"), manifest.get(ns + "versionName"), manifest.get(ns + "versionCode")
    if identity != (PACKAGE, version, str(code)):
        raise ValueError(f"Unexpected Android release identity: {identity}")
    verification = subprocess.check_output(["jarsigner", "-J-Duser.language=en", "-verify", str(bundle)], text=True)
    if "jar verified." not in verification or "unsigned entries" in verification:
        raise ValueError("Bundle signature verification failed.")
    certs = subprocess.check_output(["keytool", "-printcert", "-jarfile", str(bundle), "-rfc"], text=True)
    pem = re.search(r"-----BEGIN CERTIFICATE-----.*?-----END CERTIFICATE-----", certs, re.S)
    if not pem or hashlib.sha256(ssl.PEM_cert_to_DER_cert(pem[0])).hexdigest() != UPLOAD_SHA256:
        raise ValueError("Bundle signer differs from the registered upload certificate.")


def build(current):
    version, code, files = metadata(current)
    name = f"construction-saathi-{version}-{code}-play-signed.aab"
    output = RELEASES / name
    if output.exists():
        raise ValueError(f"Release already exists: {output}")
    tool = bundletool()
    signing = signing_properties()
    env = dict(os.environ, APP_VARIANT="production", CI="1", EXPO_NO_DOTENV="1", NODE_ENV="production")
    subprocess.run(["npm", "run", "release:check", "--", "production"], cwd=ROOT, env=env, check=True)
    print(f"Building {PACKAGE} {version} (code {code})", flush=True)
    with tempfile.TemporaryDirectory(dir=BUILD, prefix="play-build-") as temp:
        stage = Path(temp)
        subprocess.run(["rsync", "-a", "--exclude-from=.easignore", "--exclude=.cxx/",
                        "./", str(stage) + "/"], cwd=ROOT, check=True)
        (stage / "node_modules").symlink_to(ROOT / "node_modules", target_is_directory=True)
        for path, _, updated in files:
            (stage / path.name).write_text(updated)
        subprocess.run([ROOT / "node_modules/.bin/expo", "prebuild", "--platform", "android",
                        "--no-install"], cwd=stage, env=env, check=True)
        gradle_env = env | {f"ORG_GRADLE_PROJECT_android.injected.signing.{k}": v for k, v in signing.items()}
        subprocess.run(["./gradlew", ":app:bundleRelease", "--build-cache", "--max-workers=3"],
                       cwd=stage / "android", env=gradle_env, check=True)
        bundle = stage / "android/app/build/outputs/bundle/release/app-release.aab"
        verify(bundle, version, code, tool)
        with bundle.open("rb") as stream:
            checksum = hashlib.file_digest(stream, "sha256").hexdigest()
        if any(path.read_text() != original for path, original, _ in files):
            raise ValueError("Version files changed during the build. Retry with the current checkout.")
        # Keep failed builds retryable and never overwrite a previously published local artifact.
        release_date = datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%d-%m-%Y")
        root_copy = ROOT / f"play-release-{release_date}.aab"
        staged_copy = stage / root_copy.name
        shutil.copyfile(bundle, staged_copy)
        os.link(bundle, output)
        changed = []
        try:
            for path, original, updated in files:
                if original != updated:
                    replacement = stage / (path.name + ".new")
                    replacement.write_text(updated)
                    replacement.replace(path)
                    changed.append((path, original))
            staged_copy.replace(root_copy)
        except BaseException:
            for path, original in changed:
                path.write_text(original)
            output.unlink()
            raise
    print(f"Verified {PACKAGE} {version} (code {code})\nAAB: {root_copy}\nArchive: {output}\nSHA-256: {checksum}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--current", action="store_true", help="build the already prepared version and code")
    args = parser.parse_args()
    if os.environ.get("CS_PLAY_RELEASE_ENV") != "1":
        command = "CS_PLAY_RELEASE_ENV=1 python3 scripts/release-play.py"
        if args.current:
            command += " --current"
        subprocess.run(["eas", "env:exec", "production", command], cwd=ROOT, check=True)
        return
    RELEASES.mkdir(parents=True, exist_ok=True)
    with (RELEASES / ".build.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            sys.exit("Another Play release build is running.")
        build(args.current)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        sys.exit(f"Play release failed: {error}")
