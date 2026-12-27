# ID7 release workflow

The [ID7 releases workflow](https://github.com/elet-ai-lab/elet-media/actions/workflows/id7-releases.yml) reconciles the public Store packages with the signed ID7 update. Installation instructions live in [Install or update](../../INSTALL.md).

## Maintainers

Publish the packages to the ID7 branch before publishing both catalogs. Verify the Store and OTA endpoints. From a current checkout of main on the publishing host, run `python3 -IB .github/release/run.py confirm` with the authorized GitHub CLI account. It checks the live endpoints, records the verification on the Store commit and sends the `id7-published` event. An unattended runner receiving HTTP 403 from the primary edge requires that publisher receipt for the exact release and a live match from the independent Store mirror. Other download failures or a mismatch stop the run. The schedule provides a fallback. A manual run without the option verifies the existing release, including all nine downloads.

The workflow only accepts a signed update and a matching Store catalog. It never signs an update or executes downloaded packages. It checks the playback sources before uploading the four Elet packages. Five external packages remain at their original publishers.

The catalog release keeps one active `catalog.json`. A temporary upload is checked before the old file is renamed. Earlier catalogs remain as backups. A new runner can recover an interrupted rename by matching the backup to the pending asset ID. The two renames are separate operations and a read may need to be retried.

A single job can publish. The presence of the reviewed `enabled` marker allows the write job to run. The job updates the beta, catalog and documentation while preserving prior version tags. If a dependency, public source or documentation check fails, review the mismatch before retrying. Do not move tags or create a competing release.

## Local checks

With Python 3, OpenSSL, curl, Git and an authenticated GitHub CLI, run these from the root of the repository.

```sh
python3 -IB .github/release/test_sync.py
python3 -IB .github/release/run.py check
```

The first command is offline. The second downloads the full set of packages for verification. Both are read-only.
