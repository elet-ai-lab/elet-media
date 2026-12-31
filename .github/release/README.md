# ID7 release workflow

The [ID7 releases workflow](https://github.com/elet-ai-lab/elet-media/actions/workflows/id7-releases.yml) reconciles the public Store packages with the signed ID7 update. Installation instructions live in [Install or update](../../INSTALL.md).

## Maintainers

Publish the packages to the ID7 branch before publishing both catalogs. Verify the Store and OTA endpoints. Use the publisher’s release command after the approved files reach all channels. It checks the approved bundle, verifies renewal coverage, records the verification on the Store commit and sends the `id7-published` event. The underlying `confirm` step alone does not enroll a release for renewal. The publisher checks the public URLs directly. Hosted runners read the same live OTA, Store and short URL responses through fixed HTTPS relay paths. They also check the independent Store mirror and read the publisher receipt through the authenticated GitHub API. A missing receipt, failed request or mismatch stops synchronization. The schedule provides a fallback. A manual run without the option verifies the existing release, including all nine downloads.

The workflow only accepts a signed update and a matching Store catalog. It never signs an update or executes downloaded packages. It checks the playback sources before uploading the four Elet packages. Five external packages remain at their original publishers.

The catalog release keeps one active `catalog.json`. A temporary upload is checked before the old file is renamed. Earlier catalogs remain as backups. A new runner can recover an interrupted rename by matching the backup to the pending asset ID. The two renames are separate operations and a read may need to be retried.

A single job can publish. The presence of the reviewed `enabled` marker allows the write job to run. The job updates the beta, catalog and documentation while preserving prior version tags. If a dependency, public source or documentation check fails, review the mismatch before retrying. Do not move tags or create a competing release.

## Documentation checks

The [status badge](../../README.md#update-status) follows this workflow on main. The release check compares current version labels, notes, download sizes, app SHA-256, tool versions and source links with the signed release and the matching Store catalog. It requires the GitHub Releases installation route and rejects legacy download addresses in the user guides and generated notes. It checks links to local files, sections, issue forms and version tags. Dated test results keep their original version numbers. A proposed release is checked before staging the beta and verified again after publication.

## Local checks

With Python 3, OpenSSL, curl, Git and an authenticated GitHub CLI, run these from the root of the repository.

```sh
python3 -IB .github/release/test_sync.py
python3 -IB .github/release/run.py check
```

The first command is offline. The second downloads the full set of packages for verification. Both are read-only.

## Signed mirror renewal

A release publisher authorizes future signature windows separately for each approved version. The scheduled job checks the signed metadata against a read-only HTTPS relay. A renewal can advance only the timestamps and signature of `ota.json` on the ID7 branch. The current Store catalog, release assets and signed payload must agree. The job checks the proposed commit and current branch tips before a fast-forward update. A renewal leaves release tags and packages unchanged.

If a check reports an overdue renewal, verify the upstream timer and remaining authorization windows before the current signature expires. For a changed release, finish publishing the matching ID7 files and verify both origins before confirming. Never edit signed metadata by hand.
