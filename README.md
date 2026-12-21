# CampusTask — Student Assignment Tracker

CampusTask is a small full-stack MERN application for students who manage multiple academic assignments and deadlines. It replaces scattered notes with a single dashboard for tracking upcoming work, prioritizing tasks and monitoring completion.

## Features

- Create, view, edit and delete assignments.
- Record assignment title, subject, due date, priority, status and optional notes.
- Mark assignments completed or reopen them in one click.
- See total, pending, completed and overdue counts and completion progress.
- Search title, subject and notes; filter by priority/status; sort by due date, priority or creation time.
- Store records persistently in MongoDB.
- Responsive interface, confirmation before deletion, accessible form labels, loading states, validation and clear server errors.

An overdue assignment is pending and its due date is earlier than the user's local calendar date. A due date is stored as a date-only string to avoid accidental timezone shifts.

## Technologies and architecture

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Database | MongoDB | Store assignment documents |
| Data access | Mongoose | Schema, queries and persistence |
| Backend | Node.js, Express.js | REST API, validation and error handling |
| Frontend | React, Vite, CSS, Lucide icons | Dashboard, forms, filtering and interactions |
| Testing | Node test runner, Supertest, Playwright Core | API, database integration and browser smoke testing |

```mermaid
flowchart LR
  A[React dashboard] -->|HTTP JSON| B[Express routes]
  B --> C[Validation and error handling]
  C --> D[Mongoose repository]
  D --> E[(MongoDB)]
  E --> D --> B --> A
```

```text
campus-task/
├── client/
│   ├── src/
│   │   ├── components/      # TaskCard, TaskForm
│   │   ├── App.jsx          # Dashboard and state
│   │   ├── api.js           # HTTP requests
│   │   ├── dates.js         # Local date and overdue helpers
│   │   └── styles.css
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── models/          # Assignment schema
│   │   ├── repositories/    # MongoDB data access
│   │   ├── routes/          # Assignment endpoints
│   │   ├── middleware/      # Error handler
│   │   ├── validation.js
│   │   ├── app.js           # Express app factory
│   │   ├── index.js         # Database connection and server
│   │   └── seed.js          # Optional sample records
│   ├── test/                # Automated workflow tests
│   └── .env.example
├── docs/
├── package.json
└── package-lock.json
```

## Installation and execution

### Prerequisites

- Node.js **20.19+** (Node 22 LTS recommended) and npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection string.
- Git and VS Code.

### Step 1: Get the source

Clone your GitHub repository (substitute its actual owner and name), or extract the project ZIP.

```bash
git clone https://github.com/YOUR_USERNAME/campus-task.git
cd campus-task
npm ci
```

### Step 2: Configure MongoDB

Copy `server/.env.example` to `server/.env`. On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

On macOS or Linux:

```bash
cp server/.env.example server/.env
```

Default settings:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/campus_task
PORT=5000
```

Start your local MongoDB service first. Alternatively, create a MongoDB Atlas database and database user, allow your current IP in Atlas Network Access, and replace `MONGODB_URI` with your actual driver connection string including the database name. Keep the database password private. The real `.env` is ignored by Git. The development proxy assumes API port 5000.

### Step 3: Run the application

```bash
npm run dev
```

- React: http://localhost:5173
- Express health endpoint: http://localhost:5000/api/health

Optional sample data, in a second terminal:

```bash
npm run seed
```

The seed command adds four example assignments if missing. It does not overwrite existing matching records.

### Production-like local execution

```bash
npm run build
npm start
```

Visit http://localhost:5000. Express serves the built React app and the API from the same origin.

## REST API

Base URL: `/api/assignments`

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/` | List assignments | 200 |
| GET | `/:id` | Retrieve assignment | 200 |
| POST | `/` | Create assignment | 201 |
| PATCH | `/:id` | Edit assignment or change status | 200 |
| DELETE | `/:id` | Delete assignment | 204 |

Example POST body:

```json
{
  "title": "MERN mini project",
  "subject": "Web Development",
  "dueDate": "2028-01-20",
  "priority": "High",
  "status": "Pending",
  "notes": "Complete the README and testing."
}
```

Title: 2–100 characters, subject: 2–60 characters, due date: valid YYYY-MM-DD, priority: Low/Medium/High, status: Pending/Completed, notes: up to 500 characters. The API validates input types and rejects unsupported fields. Invalid input/IDs return 400, missing records return 404, oversized requests return 413, database-network errors return 503 and unexpected errors return a safe 500 response.

## Demonstration

Screenshots captured from the running React app, Express API and real MongoDB with demo assignments.

![Assignment dashboard](docs/screenshots/dashboard.png)

![New assignment form](docs/screenshots/create-assignment.png)

[View mobile screenshot](docs/screenshots/mobile.png)

1. Open the dashboard.
2. Click **New assignment**. Enter a title, subject, due date and priority.
3. Add the assignment and check the summary counts.
4. Edit it, search by subject, and mark it completed.
5. Reload to verify persistence.
6. Reopen it and delete it after confirming the prompt.

## Testing

Run the automated API suite (uses an isolated in-memory test repository, no database required):

```bash
npm test
```

Run the real MongoDB integration test while a local MongoDB server is running:

```bash
npm run test:integration
```

The integration test uses and drops a temporary database named `campus_task_test_<timestamp>`, not the app database. Set `TEST_MONGODB_URI` to a dedicated MongoDB test server if needed.

Run a UI smoke test against the production-like local app (start the app first):

```bash
npx playwright-core install chromium --only-shell
npm run test:browser
```

If an existing Chromium browser is preferred, set `CHROMIUM_PATH` to its absolute executable path. Set `APP_URL` if not using http://localhost:5000. The test creates and cleans up its own records. Set `CAPTURE_SCREENSHOTS=1` to capture dashboard and form screenshots into `docs/screenshots` (use demo data for a readable dashboard).

### Verified results

| Test | Result |
| --- | --- |
| API: health and empty list | Pass |
| API: create, get, list, defaults | Pass |
| API: update, complete, reopen, delete | Pass |
| API: missing fields, types, length and invalid calendar dates | Pass |
| API: unsupported fields and empty update | Pass |
| API: malformed IDs, missing records | Pass |
| API: invalid JSON and unknown routes | Pass |
| API: safe database failure response | Pass |
| MongoDB integration: create, retrieve through second app, update, delete | Pass |
| React production build | Pass |
| Browser smoke: validation, create/edit, complete/reopen, search/status/priority filters, reload persistence, delete, mobile width, no uncaught page errors | Pass |

All 8 API tests, the real MongoDB integration test, the browser smoke test and production build passed in the development environment. See [the verification report](docs/TEST-REPORT.md).

## Known limitations

- Single-user classroom/demo application: no login, authorization or multi-user isolation. Do not expose the API publicly with private data.
- No automated notifications, file attachments, recurring tasks or collaboration.
- Dashboard filtering is client-side; large datasets need server-side pagination and search.
- The sample data is optional and intended for demonstration only.
- The repository is intended for public source-code submission, not public hosting of an unauthenticated database-backed service.

## Code0 Usage Experience

The CodeZero (Code0) VS Code extension was used during the review, testing and improvement of CampusTask, with OpenRouter as the AI provider. Its recommendations were reviewed before accepting changes.

### Activity 1: Application Architecture Review

- **How Code0 helped:** Analyzed the React frontend, Express API, Mongoose repository, database model and assignment creation workflow. It suggested centralizing validation rules using Joi to improve maintainability.
- **Independent verification:** Compared the architecture with the existing project structure and executed the automated API tests.
- **Outcome:** Improved understanding of the application architecture. The existing validation structure was retained to avoid unnecessary dependencies.

### Activity 2: Input Validation and Regression Testing

- **How Code0 helped:** Reviewed the validation logic and identified additional test cases. Initially, it suggested rejecting past due dates.
- **Independent verification:** Reviewed the proposed restriction and identified that past due dates are necessary for the overdue assignment feature. The restriction was rejected, and the proposed changes were corrected.
- **Outcome:** Added regression tests for notes exceeding 500 characters and acceptance of valid past due dates. All 10 API tests passed after this activity.

### Activity 3: Database Error Handling

- **How Code0 helped:** Improved the Express error-handling middleware to handle MongoNetworkTimeoutError with a 503 Service Unavailable response. It also added a regression test.
- **Independent verification:** Reviewed the changes, independently executed the automated API tests and ran the MongoDB integration test.
- **Outcome:** Database timeout errors now return a generic error message without exposing internal error details. All 11 API tests and the MongoDB integration test passed.

### Overall Experience

Code0 helped with understanding the codebase, identifying validation edge cases, improving error handling and generating regression tests. Its suggestions were not accepted blindly; they were evaluated against application requirements and verified through testing.

### Final Testing Results

| Test Suite | Passed | Failed |
|---|---:|---:|
| Automated API Tests | 11 | 0 |
| MongoDB Integration Test | 1 | 0 |

The frontend was previously built and tested in a separate development environment. Windows Application Control blocked the native Rollup dependency on my local machine, so the compiled React frontend was served through Express on port 5000. The application was successfully launched and assignment creation was verified locally.
