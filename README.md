# goharbormaster.github.io

Project website for [HarborMaster](https://github.com/goharbormaster/harbormaster),
published with GitHub Pages from this repository's default branch.

Plain static site — no build step: `index.html`, `styles.css`, `script.js`,
plus copied logo/favicon/screenshot assets under `assets/` (keep them in sync
with the main repository's `assets/` when they change).

Styling mirrors the app's **Default** theme family (same palette variables as
`frontend-react/src/index.css` in the main repo), with a dark/light toggle.

## Preview locally

```bash
python -m http.server 8000
# then open http://127.0.0.1:8000
```

## Publishing

Create the `goharbormaster/goharbormaster.github.io` repository on GitHub,
push this folder's contents to its default branch - GitHub Pages serves it
automatically at <https://goharbormaster.github.io/>.

## Plugin index

`index/plugins.json` maps bare plugin names to their repositories. The
`Plugin index sync` workflow in the main repo rewrites it daily and signs
it: `index/plugins.json.sig` is an Ed25519 signature over the raw
`plugins.json` bytes, which the HarborMaster CLI verifies before
`drydock install <name>` / `barrelman install <name>` use the index.
Never edit `plugins.json` by hand without re-signing it
(`go run ./cmd/tools/signpluginindex index/plugins.json` in the main
repo). `index/plugins.pub` is the public key (hex) for reference - the
CLI compiles it in; it is not the trust root.
