# Local validation

Run `.\.venv\Scripts\python.exe manage.py test bench` after installing the Python dependencies. Django tests exercise the isolated database, replay, import validation, role checks, CSRF, throttling and publication safeguards.

Run `node --check docs/app.js` and `node tests/browser.mjs` from the project root. Browser checks need Node.js with native WebSocket support (22 or later) and Chrome or Edge. Pass the absolute browser executable path as the first argument if the default Windows Chrome path differs. The script serves the site under the `/MT-Bench/` prefix and stores screenshots and a local browser profile in the ignored `artifacts` directory.

The browser smoke test uses the committed registry with zero performance results. It checks desktop, tablet and mobile layout, themes, navigation, language direction and persistence, filters, local documentation routes and empty evidence. It checks rendering code against detached, in-memory inputs that never enter the registry or screenshots.

To include the disposable Admin and Engine browser preview on Windows, use:

```powershell
$env:MT_BENCH_TEST_PYTHON = (Resolve-Path .\.venv\Scripts\python.exe).Path
node tests/browser.mjs
```

The preview harness starts a loopback server with disposable credentials on a separate SQLite database in ignored `artifacts/`. It saves Admin and isolated Engine screenshots and an Engine replay receipt inside that directory.
