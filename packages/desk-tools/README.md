# Share one return rule

A workshop starts checking tools before putting them back on the shelf. A library wants the same improvement but requires membership and already has stricter rules for returns. This local comparison tool shows the conflict without opening either database.

## A file handoff without MCP

Build from the repository root using Node 24 and pnpm. Use the desk-tools branch for these commands.

```sh
pnpm install --frozen-lockfile
pnpm --filter @patchwork-studio/desk-tools build
cd packages/desk-tools
node dist/cli.js desk_share --markdown < samples/share.json
node dist/cli.js desk_share --feature < samples/share.json
node dist/cli.js desk_replay < samples/replay.json
node dist/cli.js desk_review < samples/review.json
```

### Try the offline screen

After the build, open `dist/review.html` locally. Type “Only at the original counter” and select **Suggest a rule**. The small local classifier compares word overlap with English and Spanish examples. It can be wrong and abstains on some ambiguous phrases. Select Inspect yourself and prepare a feature. Compare it with the example library. A conflict offers a choice. Keeping the local rule produces no patch. Proposing the incoming one still needs local approval. Use **Save feature JSON** and **Save instructions** to take just the selected rule with you. Inspect both files. They omit the description, desk references, membership and records. Only a freshly prepared selection enables the downloads. To receive a feature, choose **Open a shared rule** and select the JSON file or paste it in Feature JSON. Confirm the original rule independently. Paste your current desk design under Local design and compare again.

The page works without network requests. It embeds the compiled registry. Keep descriptions fictional. A model hosted by a client could see text supplied to that client. To check the page with Playwright and Chromium available, run `CHROMIUM=$(command -v chromium) node --test test/browser.mjs` from this package.

### Exchange files

1. **Donor.** Replace the fictional donor in [share.json](samples/share.json) with a counter design and confirm the original rule. Only the selected return mode and its baseline cross the boundary. Save the Markdown or feature output and review it before sharing. Never send a SQLite file, spreadsheet, inventory, backup, target-specific patch or full example folder.
2. **Recipient.** Paste the feature into [replay.json](samples/replay.json) beside your local design. The simulation uses synthetic loan numbers. Compare a walk-in, duplicate checkout, late return and return at another counter. Compare immediate reuse with reuse after inspection. A refused return is retried at the lending counter. The simulation uses no database.
3. **Review.** Use [review.json](samples/review.json). The shared baseline is shelf, the donor suggests inspect and the recipient already requires quarantine. The result is a conflict with no patch. Preserve the local rule with `"resolution": "keep"`. Choosing `"resolution": "adopt"` in the request explicitly asks for a proposal to change the return rule. Membership is never editable here. Always use the current local design and the revision you originally reviewed.
4. **Operator.** For a deliberate adoption, run the command below. Take only the resulting patch to a compatible desk. Check the diff and decide whether to apply it there. The receiving desk checks the target, revision and reviewed return mode in `desk-change/2`. After a restore, regenerate any older proposal. The same revision can describe a different rule. Changing the input file alone cannot update an app.

```sh
node dist/cli.js desk_review --patch < samples/adopt.json
```

Shelf allows immediate reuse. Inspect holds an item for the lending counter. Quarantine additionally requires return at that counter. A design file identifies a counter but grants no authority over it. Treat an incoming baseline as a claim to compare with your own records.

## Use another client

The same operations are available through four interfaces. Each consumes a JSON object with exactly the fields shown in the samples. For `desk_suggest`, send only `{"goal":"Check for damage"}`. Keep packets under 16 KiB.

- **Module.** Import `invoke` and `operations` from `dist/index.js`. Call `invoke("desk_review", input)` to obtain the comparison.
- **CLI.** Send one object on stdin. By default the result is JSON. The flags above extract one field. Refused requests return a nonzero exit code.
- **API.** Pass a Fetch `Request` to the exported `handle` function. Use POST, `application/json` and `/operations/desk_review`, `/operations/desk_share`, `/operations/desk_replay` or `/operations/desk_suggest`. No HTTP server starts. A host must provide its own access controls and input limits.
- **MCP.** A compatible local client can launch `node` with the absolute path to `dist/mcp.js` as its only argument. Use stdio, initialize, send the initialized notification, list tools and call one of the same four operations. There is no apply tool. Use the file workflow if the client cannot run a local process.

Client sign-in stays with that client. These operations neither require nor call a model provider. Sending a packet to a hosted client may disclose its contents. Check the client’s data policy and costs first. No compatibility claim is made for a specific provider.
