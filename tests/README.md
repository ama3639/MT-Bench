# Local validation

Run `node --check docs/app.js` and `node tests/browser.mjs` from the project root. Browser checks need Node.js with native WebSocket support (22 or later) and Chrome or Edge. Pass the absolute browser executable path as the first argument if the default Windows Chrome path differs. The script serves the site under the `/MT-Bench/` prefix and stores screenshots and a local browser profile in the ignored `artifacts` directory.

The smoke test uses the committed empty registry. It checks desktop and mobile layout, navigation, language direction and persistence, market selection, system filter controls, documentation routes, and empty evidence presentation.
