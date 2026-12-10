# Spelling adventure migration

The existing Planet Ten Pages site and its other classroom games must remain available.
The current spelling adventure is a separate Sites/Cloudflare app, not the older public
flower-garden demo in this repository. Copying the old demo is not a Chapter 1 migration.

## Available now

`save-check/` tests an anonymous browser POST from Pages to the deployed Google pilot.
The access code is entered by the teacher and held in memory only. It is never committed,
placed in the URL, or saved to browser storage. Only the shared pretend bee is modified.
Repeated writes use the same request ID until acknowledged. A stale revision is rejected.

Open `/planet-ten/save-check/`, connect with the pilot code, save, and reload on a second
device. Test this on the school network before preparing individual student links.
Both Google's script endpoint and its redirected response host must be reachable.

## Build the migration candidate

```
node tools/prepare-spelling-pages.mjs <current-hosted-public-directory> <new-output-directory>
node --test save-check/google-save.test.mjs tools/prepare-spelling-pages.test.mjs
```

The builder creates an isolated candidate for `/planet-ten/spelling/`, relocates quoted
root URLs, and reports unresolved server routes, external resources and asset sizes.
This is a preparation artifact, not a student-ready build. Do not publish it as the game
until the release checks below pass. Keep original source and hosted runtime intact.

## Production work required

1. Export approved words, word levels, finalized audio and uploaded cinematic movies.
   Export only student-facing content; never publish speech-provider keys, drafts,
   teacher credentials or the full database. Preserve stable word and recording IDs.
2. Extend Google storage beyond the pilot's chapter/honey/seed fields. Preserve tutorial,
   garden and story channels, assignments, word mastery, attempt history, missed-word
   retention, flower variants, wallet ledger and milestone/library gates. Partition saves
   by a per-bee access credential; a bee name or public roster alone is not authorization.
3. Port game service contracts (landing, garden, progress, admission, scanner, questions,
   competitions and library memory). Test reward idempotency and concurrent writes.
   Keep provider-backed creation tools on the existing owner-only service during migration.
4. Build the teacher progress/assignment interface against owner-authorized Google storage.
   Do not embed teacher access credentials in a public JavaScript bundle.
5. Validate start → prologue → tutorial → ten seeds → test → rewards → next garden,
   failed-word practice, journals, automatic challenge, 30/50/80 milestones, movie gates,
   and resume on another device. Check at class-sized concurrency on school Chromebooks.
6. Publish the complete new adventure under `/planet-ten/spelling/`; only then switch
   student links. Keep the previous hosted release available for rollback.

Google deployment already used by the pilot:
https://script.google.com/macros/s/AKfycbzxAvLPX05ib3wyjmh-wDEHYeX-wfKsZZhuOs58WdJFeoJSBzoKLsU0EtdCPgbgp14ZGg/exec
