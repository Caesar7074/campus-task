# Mandatory Code0 development evidence

Complete four actual activities inside the **CodeZero (Code0)** VS Code extension, save the resulting changes after review, and replace the pending section of the README with your own factual log. Do not fabricate an activity or screenshot.

## Setup

1. Open the extracted `campus-task` folder in VS Code.
2. Open Extensions (Ctrl+Shift+X), search for **CodeZero** / extension ID `frigga.code0` and install it from https://marketplace.visualstudio.com/items?itemName=frigga.code0.
3. Initialize Git and create an initial commit if starting from the ZIP. Install project dependencies using `npm ci`.
4. Open the CodeZero Activity Bar panel. Follow the current sign-in prompts for Frigga and connect a provider (e.g. OpenRouter or a supported CLI). Add your repository through the Files view if requested, and wait for indexing.
5. Open CodeZero Chat and submit the activities below individually. Read its suggestions, approve only safe, useful edits, and run verification commands yourself. Never put database credentials in a prompt or screenshot.

## Suggested development activities (not completed yet)

| # | Paste into Code0 Chat | Independently verify |
| --- | --- | --- |
| 1 | Trace how the New assignment form sends data to Express and MongoDB. Review the project architecture and propose one small maintainability improvement. Explain why. | Inspect App.jsx, api.js, routes, validation and repository. Accept only a sensible change; run npm test and npm run build. |
| 2 | Review server/src/validation.js for edge cases. Add a focused test in server/test/api.test.js for a validation case that is not currently tested, and make the smallest fix if required. | Check the before/after diff. Try the invalid input and a valid assignment. Run npm test yourself. |
| 3 | Review the React dashboard and TaskForm for form state, accessibility, and responsive layout. Make one small improvement, avoiding a large rewrite. | Open the app, try creating/editing with keyboard and narrow window; check browser console and run npm run build. |
| 4 | Review the REST API tests for missing workflow or error coverage; add a meaningful regression test and tell me how to reproduce it. | Review test logic, ensure it fails for the intended problem if appropriate, run npm test and npm run test:integration with MongoDB running. |

## Actual activity log (fill after each completed activity)

| Activity and date | What Code0 actually suggested or changed (file names) | What I independently checked (commands and manual steps) | Actual final outcome (accepted/rejected; pass/fail) |
| --- | --- | --- | --- |
| 1. Architecture | Pending | Pending | Pending |
| 2. Validation | Pending | Pending | Pending |
| 3. React UI | Pending | Pending | Pending |
| 4. Test coverage | Pending | Pending | Pending |

Capture 3–5 screenshots showing actual prompts and results if your instructor expects evidence. Save in `docs/code0/`, after removing credentials and private account information. Update README's Code0 section with the completed table, not this planning template.

### Verification commands

```bash
npm test
npm run build
npm run test:integration
git diff
git status
```

The three tests/build commands require project dependencies; the integration command also requires MongoDB. Save the test output and record failures honestly. For each accepted change, briefly explain why it improves the application.
