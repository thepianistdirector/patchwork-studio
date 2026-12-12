# Rehearse a SQLite restore

Prove that an upgraded database can survive a move. Use a small local **test copy** on a private filesystem with hard link support. Use Node 24 LTS. The SQLite backup API requires at least Node 22.16. This standalone utility covers one SQLite file up to 64 MiB. Keep the matching source and application version separately. It cannot restore a Postgres service, runtime settings or external files.

## First prove the exercise

From the repository root, run the following commands.

```sh
pnpm install --frozen-lockfile
pnpm --filter @patchwork-studio/sqlite-rehearsal test
```

The test upgrades an invented loan table, creates an encrypted backup, opens it in a different directory, compares the original history and attempts a second loan. Check for a rejection on the second attempt. The tests also cover committed changes still in the SQLite write-ahead log, bad passphrases, tampering, invalid references and existing destinations.

## Take a copy

Stop the example app. Keep the original intact. For a desk export, preserve a pre-upgrade copy, then run `node app.js upgrade` on the working copy. From the repository root set the paths below to your own private locations. Run the following in Bash with shell tracing off. Use a long, unique passphrase for this exercise and keep it separately. Do not put it in the command, terminal history, repository or chat.

```bash
tool=packages/sqlite-rehearsal/dist/cli.js
read -rs -p 'Backup passphrase: ' pass
printf '\n'
printf '%s' "$pass" | node "$tool" create "$HOME/desk/desk.sqlite" "$HOME/desk-backup.pw"
unset pass
```

## Verify in another folder

Prepare a clean folder containing only the matching application source and selected inventory. Do not start it until the database has been restored. Use an empty destination without any SQLite sidecars. The command refuses an existing file. Never restore over a running app.

```bash
read -rs -p 'Backup passphrase: ' pass
printf '\n'
printf '%s' "$pass" | node "$tool" restore "$HOME/desk-backup.pw" "$HOME/restored-desk/desk.sqlite"
unset pass
```

With both apps stopped, compare the restored copy against the unchanged original before doing any new work.

```bash
node "$tool" compare "$HOME/desk/desk.sqlite" "$HOME/restored-desk/desk.sqlite"
```

Expect **Snapshots match** and the same schema version. Two distinct files are required. The tool compares two fresh SQLite snapshots locally, including history and rules, without printing row values or digests. Equal row counts alone could hide a different borrower. This check is intentionally strict. A vacuum, a later transaction or a different page layout can cause a mismatch even if visible rows agree. On a mismatch, keep both copies, check which archive you restored and repeat with an unchanged source. Never replace the original.

Run the copied app independently. Compare item IDs, membership rules, active loans and history. Refuse a duplicate loan and confirm a valid return. Keep the original until all checks pass. A successful decryption alone cannot prove the application still works.

## Boundaries

The format uses scrypt with a random 16-byte salt, AES-256-GCM with a random 12-byte nonce and a 16-byte tag, and an encrypted SQLite user version. Restoring validates authentication, SQLite integrity, foreign keys and version consistency. Only use archives from trusted operators. A private staging directory briefly contains a plaintext snapshot. Normal exits clean it up. An interruption can leave that directory behind. Use encrypted local storage. This small in-memory rehearsal has no key recovery or production durability guarantee. It is separate from the proposed portable v1 archive.
