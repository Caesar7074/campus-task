# Development verification report

The application was tested on the provided development workspace using Node.js 24.24.0, npm 11.21.3, MongoDB 7.0.14 and a headless Chromium browser. The application's minimum Node requirement is 20.19; other operating systems have not been tested here.

## Final automated checks

| Command | Result | Details |
| --- | --- | --- |
| npm test | PASS | 8/8 API tests, zero failures |
| npm run test:integration | PASS | 1/1 integration test on a real, local MongoDB database |
| npm run build | PASS | Vite compiled the production React app |
| npm run test:browser | PASS | Actual running production-like React/Express/MongoDB app; validation, add/edit, complete/reopen, search, status and priority filtering, page reload persistence, delete, mobile width, no uncaught page errors |

The screenshots in docs/screenshots are from the actual browser session. Seeded records are demonstration data; no personal information or credentials were used.

## Issues found and addressed

1. **Browser form labels:** The nested priority select did not have a reliably matchable accessible name. The browser test timed out while selecting it. Explicit accessible names were added for the priority and status controls. The full smoke test subsequently passed.
2. **Unexpected-property validation:** The error-field map used a regular object, so reserved property names such as `__proto__` could escape the unknown-field detection. Replaced it with a null-prototype map and added a regression assertion rejecting that request. All API tests passed.
3. **MongoDB startup on the development workspace:** Initial database startup was blocked by a socket/diagnostics permission issue. The test environment was configured with a loopback-only TCP listener, no Unix-domain socket, and diagnostic collection disabled. The MongoDB integration test then passed.
4. **Browser runtime:** The default system Chromium executable and initial browser download were unavailable. An alternate local headless Chromium runtime was used. This is an environment workaround, not an application change.

## Remaining independent verification

Run these tests again after your Code0 changes. Check the application on your own machine and record the real results in the README. Do not claim Code0 usage unless you completed the extension activities.
