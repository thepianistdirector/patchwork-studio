# Run your lending desk

Use Node 24 LTS (minimum 22.13). In this folder, run `node app.js` and open the loopback address it prints. Only local, trusted operators should use this exercise. Use fictional data. Counter selection is a staff decision and supplies no authentication. Keep the server off shared networks. Stop with Ctrl+C.

Open two tabs to operate the same inventory. Reload both tabs after any restart. Regenerate old proposals with the current review tool. Each desk-change/2 proposal includes the reviewed return mode as well as the revision. The Library requires a membership check. The Workshop accepts walk-ins. A stale return is refused. Refresh before retrying. Select Review a return rule to try an inspection hold. Only the lending counter can release that hold.

The first start reads inventory.json. Later starts keep the records in desk.sqlite. Edit the heading in desk.html and restart. To upgrade a copy, stop the app, back up the database, run `node app.js upgrade` and start again. Upgrade requires a previously initialized desk. When restoring, put the database in the clean source folder before launching the app. An incomplete loan or inspection stops startup. Keep the rejected file and recover from an intact copy. Format 2 indexes item history and timestamps new events. Never overwrite a live database.

The source folder includes inventory. Keep the whole folder private. Share only the design text from Review a return rule. Its random reference identifies this counter, never a borrower. This exercise is distributed under AGPL-3.0-only. See LICENSE.
