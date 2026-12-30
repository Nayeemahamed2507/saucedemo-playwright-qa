# Sauce Demo login checks

Three independent browser tests for https://www.saucedemo.com/ using Playwright and Node's built-in test runner. Each starts a clean Chromium session. Only the public practice accounts are used.

## Run from a clean checkout

Install Node.js 22 with npm. Open a terminal in the folder containing package.json. Internet access is required for installation and the live tests.

```sh
npm install
npx playwright install chromium
npm run check
npm test
```

On Linux machines missing browser libraries, use `npx playwright install --with-deps chromium` in place of the browser install step. On Windows, use Command Prompt if PowerShell blocks npm scripts.

| Test | Expected observation |
| --- | --- |
| standard_user with published password | Inventory URL and visible Products label. Login form is gone. |
| locked_out_user with published password | Epic sadface: Sorry, this user has been locked out. |
| standard_user with fictional-wrong | Epic sadface: Username and password do not match any user in this service |

Both rejection tests require the exact alert, the login button and no inventory. Success means three passing tests and exit code 0 from **npm test**. A browser launch or connection failure is an environment failure. Inspect the first error and any screenshot in failures/ before classifying a failure. Run npm test again to check repeatability.

**npm run check** only tests the assertion logic using synthetic states, including incorrect rejection text and partial navigation. It makes no requests. The optional GitHub Actions workflow runs on push and can also be run manually from Actions after publishing the repository.

## Optional evidence run

Run `npm run evidence` separately to capture product, cart and checkout comparisons. It uses new sessions for the standard and problem accounts on desktop and a narrow desktop viewport. It never clicks Finish. A changed catalog or a corrected bug can stop a sequence. Inspect the error and images before relying on them. Compare B05 photos visually. Record the actual browser version from environment.txt for this run. These captures do not establish physical phone coverage.

AI assistance was used to write the checks and documentation. Login expectations were taken from the public demo UI.
If Chromium is unavailable, set USE_CHROME=1 in your shell to use installed Google Chrome instead. The browser still starts with a clean temporary profile.

On Windows with Node.js installed, extract the ZIP and double-click Run-QA.cmd to install dependencies, test login and collect evidence. It uses installed Chrome if available. Inspect the output before sharing.
