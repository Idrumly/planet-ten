# Spelling adventure migration

The existing Planet Ten Pages site and its other classroom games must remain available.
The current spelling adventure is a separate Sites/Cloudflare app, not the older public
flower-garden demo in this repository. Copying the old demo is not a Chapter 1 migration.

## Release scope

Publish the student adventure and teacher progress/assignment dashboard. Keep all
character studios, scene previews, model/rig tools, voice generation, casting and
other creation pages in the private development workspace. Chapter 2 is developed
there until ready for a later release. Teacher links to creation tools may point to
that private workspace; their server implementation is not part of Pages.

Use the finished movies in the Spelling Bee Drive folder for opening titles,
prologue, Chapter 1 challenge and finale. Do not ship their real-time 3D scene
builders or cutscene-only models. Keep models shared with gameplay. The prologue
already includes subtitles, so do not add a second subtitle layer.

## Export checkpoint

The protected export copied 221 approved recorded words, 10 finalized dialogue
scenes and 1,284 unique media URLs (144,353,410 bytes). Its report found no missing
referenced clips. This does not validate word coverage, every required clue kind,
or production game behavior. Full word-level/assignment data is still required.
The complete export stays outside the public repository. Release only the spoken
scenes needed for gameplay; movie dialogue is already embedded in the movies.

Four Drive movie originals total 344,949,887 bytes. Keep them intact and prepare
smaller MP4 copies with `tools/prepare-cutscene-movies.mjs`. This preserves speech,
uses 720p/30 fps, H.264/AAC and fast-start playback, and rejects output files over
100 MiB. Verify the resulting movies before publishing them.

Prepared release movies total 128,574,760 bytes (originals: 344,949,887 bytes).
The student media candidate contains 7 gameplay dialogue scenes, 1,174 audio
files and 4 movies, totaling 263,704,148 media bytes. It is staged separately,
not deployed as a playable game. Model/texture/runtime dependencies are additional.
All 1,284 exported media files passed SHA-256 integrity checks. The temporary
export route was replaced with a closed handler and verified to return HTTP 403.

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
