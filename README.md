# TaskFlow — MERN Task Management System

A full-stack personal task management application built with MongoDB, Express.js, React.js and Node.js. Developed for the Frigga Cloud Software Developer Intern technical assessment.

## Overview

TaskFlow helps users organize daily work, prioritize responsibilities and track deadlines in a single workspace. It replaces scattered task lists with a dashboard, searchable task list and Kanban board. Each authenticated user manages their own tasks.

## Features

- Registration, login, logout and protected routes using JWT authentication.
- Create, view, edit and delete tasks with title, description, priority, status and optional deadline.
- Dashboard with total, pending, in-progress, completed and overdue task counts, completion progress and upcoming deadlines.
- List and Kanban views with drag-and-drop status changes and status selectors.
- Client-side search, status and priority filters, and sorting.
- Light and dark themes and remembered task view preference.
- Profile information and session controls in Settings.
- Responsive layout, reusable UI components, loading skeletons, empty states, confirmation dialogs and toast notifications.
- Backend validation, password hashing and task ownership checks.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router, Tailwind CSS, Lucide React |
| API communication | Axios |
| Backend | Node.js, Express 4, ES modules |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| Middleware | express-validator, Helmet, CORS, Morgan |
| Testing | Jest, Supertest, mongodb-memory-server, Vitest, React Testing Library, jsdom |
| Code quality | ESLint, Prettier configuration |
| AI development | Code0 VS Code extension — activity record below |

## Application architecture

```mermaid
flowchart TD
    U[User / Browser] --> R[React UI and Router]
    R --> C[Context providers and hooks]
    C --> A[Axios API service]
    A -->|HTTP JSON / Bearer JWT| E[Express routes]
    E --> M[Authentication and validation middleware]
    M --> K[Auth and task controllers]
    K --> O[Mongoose models]
    O --> D[(MongoDB: users and tasks)]
```

The frontend separates pages, reusable components, shared state, hooks and API communication. The backend separates routes, validation, authentication, controllers and database models. `createApp()` constructs the Express application independently of the server startup, allowing Supertest to exercise the API without starting the normal listener. Dashboard statistics and most task filters are calculated on the client from the user's task list.

### Project structure

```text
task-management/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── tasks/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── utils/taskUtils.js
│   │   ├── __tests__/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docs/
│   └── screenshots/
│       ├── login.png
│       ├── register.png
│       ├── dashboard.png
│       ├── tasks.png
│       ├── create-task.png
│       ├── settings.png
│       ├── frontend-tests.png
│       ├── backend-tests.png
│       └── build.png
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/api.test.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Node.js 24 LTS (recommended for the versions of Vite, ESLint and Mongoose declared in the project), with npm.
- MongoDB running locally, or a MongoDB Atlas deployment and database credentials.
- Git and VS Code (recommended).

### 1. Clone the repository

```bash
git clone https://github.com/kl2300030334/task-management-mern.git
cd task-management-mern
```

<!-- Replace the clone URL and directory if the final repository name differs. -->

### 2. Configure and install the backend

```bash
cd server
npm ci
```

Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell, or `cp .env.example .env` in Bash). Configure the following values:

```dotenv
PORT=3001
MONGO_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=24h
CLIENT_URL=http://localhost:5173
```

Generate a random secret locally using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. For Atlas, replace `MONGO_URI` with your own connection URI and configure database access and network access. Never commit actual credentials.

### 3. Configure and install the frontend

From the repository root:

```bash
cd client
npm ci
```

For local development, Vite proxies `/api` to `http://localhost:3001`, so no frontend environment file is required. Alternatively, create `client/.env` with:

```dotenv
VITE_API_URL=http://localhost:3001/api
```

`VITE_API_URL` is public browser configuration, not a place to store secrets.

### 4. Run the application

Open two terminals from the repository root.

**Terminal 1 — backend**

```bash
cd server
npm run dev
```

**Terminal 2 — frontend**

```bash
cd client
npm run dev
```

| Service | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3001 |
| API health endpoint | http://localhost:3001/api/health |

Register a new account to begin. Ensure MongoDB is available before starting the backend.

### Production build

```bash
cd client
npm run build
npm run preview
```

For a production backend, run `npm start` from `server/`. When deploying separately, set the frontend `VITE_API_URL` to the deployed backend URL ending in `/api`, and set the backend `CLIENT_URL` to the deployed frontend origin. Configure the frontend host to serve `index.html` for React Router paths. The development proxy is not a production reverse proxy.

## User workflow

1. Register or log in with an existing account.
2. Open the dashboard to review task counts and deadlines.
3. Create a task and choose its priority, status and optional due date.
4. Open Tasks to search, filter, sort or switch between list and Kanban views.
5. Update task details or move a task between statuses; confirm before deleting.
6. Open Settings to view profile information, change appearance or log out.

## Database design

### User model

| Field | Type / constraint |
| --- | --- |
| `_id` | MongoDB ObjectId |
| `name` | Required trimmed string |
| `email` | Required unique, lowercase, trimmed string |
| `passwordHash` | Required string; hashed using bcrypt before saving |
| `createdAt`, `updatedAt` | Date timestamps |

### Task model

| Field | Type / constraint |
| --- | --- |
| `_id` | MongoDB ObjectId |
| `title` | Required trimmed string |
| `description` | Optional string |
| `status` | `todo`, `in-progress`, `done`; default `todo` |
| `priority` | `low`, `medium`, `high`; default `medium` |
| `dueDate` | Optional date |
| `userId` | Required ObjectId referencing User |
| `createdAt`, `updatedAt` | Date timestamps |

One user can own multiple tasks. The Task model defines indexes on `{ userId: 1, status: 1 }` and `{ status: 1 }`. The API scopes task listing to the authenticated user and checks ownership for individual task operations.

## REST API documentation

Base URL: `http://localhost:3001/api`. Protected endpoints require `Authorization: Bearer <token>`. Send JSON bodies with `Content-Type: application/json`.

| Method | Path | Auth | Success | Purpose |
| --- | --- | --- | --- | --- |
| GET | `/health` | No | 200 | API health and timestamp |
| POST | `/auth/register` | No | 201 | Register and return user/token |
| POST | `/auth/login` | No | 200 | Authenticate and return user/token |
| GET | `/auth/me` | Yes | 200 | Retrieve current user profile |
| GET | `/tasks` | Yes | 200 | List owned tasks, newest first |
| POST | `/tasks` | Yes | 201 | Create a task |
| GET | `/tasks/:id` | Yes | 200 | Retrieve an owned task |
| PATCH | `/tasks/:id` | Yes | 200 | Partially update an owned task |
| DELETE | `/tasks/:id` | Yes | 200 | Delete an owned task |

The server also exposes `GET /` for basic service status. `GET /api/tasks?status=todo` filters tasks by status on the server. Search, priority filtering, sorting options and dashboard statistics are handled in the frontend; there is no separate statistics endpoint.

### Registration request

`POST /api/auth/register`

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "Example123"
}
```

Passwords must contain at least eight characters, one uppercase letter and one digit. Use a unique password for actual accounts. The response includes `message`, `user` and `token`. Login accepts `email` and `password` and returns the same response fields.

### Create a task

`POST /api/tasks`

```json
{
  "title": "Complete project documentation",
  "description": "Review setup instructions and test results",
  "status": "todo",
  "priority": "high",
  "dueDate": "2027-01-15"
}
```

Returns HTTP 201 with `{ "task": { ... } }`. The server assigns `userId` from the authenticated session.

### Update task status

`PATCH /api/tasks/:id`

```json
{
  "status": "done"
}
```

Returns HTTP 200 with the updated `task`. Only supplied supported fields are updated. List responses contain `{ "tasks": [...] }`; deletion returns `{ "message": "Task deleted" }`.

### Error handling

| Status | Meaning |
| --- | --- |
| 400 | Invalid validated input or duplicate registration email |
| 401 | Missing/invalid authentication or invalid login credentials |
| 403 | Attempt to access another user's task |
| 404 | Task, user or route not found |
| 500 | Unexpected server error; malformed task IDs can currently reach this path |

Validation errors may return an `errors` array; controller errors generally return a `message` string. Task validation checks titles, status and priority enums, description type and non-empty due date format.

## Testing and debugging

### Automated tests

Run from the repository root in separate terminals:

```bash
cd server
npm test
```

```bash
cd client
npm test
```

The backend uses Jest and Supertest with an isolated MongoDB instance provided by `mongodb-memory-server`. The first run may need to download a MongoDB binary. Tests clear test collections between cases and close the connection afterward. The frontend uses Vitest and React Testing Library with jsdom.

| Suite | Defined cases | Coverage focus |
| --- | ---: | --- |
| Backend `api.test.js` | 11 | Registration, duplicate email, login, weak password, CRUD, ownership and authentication |
| DashboardPage | 6 | Statistics, creation, title validation, deletion confirmation, status updates and empty state |
| LoginPage | 5 | Form rendering, submission, errors, validation and password visibility |
| ProtectedRoute | 4 | Redirects, authenticated layout, sidebar counts and theme |
| TasksPage | 6 | List, filters, search, Kanban, PATCH contract and empty state |
| ThemeToast | 3 | Theme persistence and toast notifications |
| **Total** | **35** | |

### Verification results

The supplied terminal results confirm that all 35 automated tests passed across six test files.

| Suite | Passed | Failed | Duration |
| --- | ---: | ---: | ---: |
| Backend (Jest + Supertest) | 11/11 | 0 | 22.95 s |
| Frontend (Vitest) | 24/24 | 0 | 17.62 s |
| **Total** | **35/35** | **0** | — |

**Overall pass rate: 100%.**

#### Backend code coverage

| Metric | Coverage |
| --- | ---: |
| Statements | 71.25% |
| Branches | 60.00% |
| Functions | 68.18% |
| Lines | 75.81% |

The backend tests verify registration, duplicate email rejection, valid and invalid login, weak password rejection, task CRUD, owner-specific listing, HTTP 401 without a token and HTTP 403 for cross-user access. The frontend tests verify dashboard behavior, login, protected routes, task views, themes and notifications.

The Node.js experimental VM Modules warning did not prevent the backend tests from passing. Passing tests do not imply complete coverage; exceptional database failures, malformed identifiers and token expiry deserve additional testing.

| Additional check | Result |
| --- | --- |
| Frontend production build | Passed — Vite 8.4.2, 8.16 s, 2,308 modules transformed |
| Frontend lint | Passed — ESLint reported no errors |
| Backend lint | Not yet verified |
| Manual browser workflows | Not yet verified |

The frontend production build generated HTML (1.26 kB), CSS (34.66 kB) and JavaScript (322.44 kB), totaling 109.46 kB after gzip compression. The build emitted a non-blocking Vite React Babel plugin `esbuild` deprecation warning and a plugin timing notice. Frontend ESLint completed without reported errors. Run `npm run lint` in the server to verify backend lint separately. The backend currently includes a legacy ESLint configuration; if ESLint 10 rejects it, migrate to a flat configuration and rerun.

#### Testing evidence

**Frontend test results**

![Frontend test results](docs/screenshots/frontend-tests.png)

**Backend test results and coverage**

![Backend test results and coverage](docs/screenshots/backend-tests.png)

**Production build and frontend lint results**

![Production build and frontend lint results](docs/screenshots/build.png)


## Screenshots and demonstration


| Screen | Screenshot to add |
| --- | --- |
| Login |[Login Page](docs/screenshots/login.png) |
| Registration | [Registration Page](docs/screenshots/register.png) |
| Dashboard | [Dashboard](docs/screenshots/dashboard.png) |
| Tasks | [Task Management](docs/screenshots/tasks.png) |
| Create/edit task | [Create Task](docs/screenshots/create-task.png) |
| Settings | [Settings Page](docs/screenshots/settings.png) |
| Backend test output | [Backend Testing](docs/screenshots/backend-tests.png) |
| Frontend test output |[Frontend Testing](docs/screenshots/frontend-tests.png) |
| Production build |[Production Build](docs/screenshots/build.png) |

<!--
![Dashboard](docs/screenshots/dashboard.png)
![Task list](docs/screenshots/tasks.png)
![Kanban board](docs/screenshots/kanban.png)
![Dark mode](docs/screenshots/dark-mode.png)
-->

**Live demo / recorded walkthrough:** [Add actual accessible URL before submission, if available.]

## AI development experience — Code0

Code0 is the VS Code extension specified for the Frigga Cloud assessment: [Code0 on VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=frigga.code0).

I used Code0 to assist with structured planning, project initialization, backend design and testing strategy. The following activities describe the assistance recorded in the development conversation and the verification supported by the test results.

### 1. Project planning and architecture

- **Task:** Design a modular MERN application suitable for the 72-hour assessment.
- **Code0 assistance:** Defined functional and non-functional requirements, proposed client/server separation, MongoDB schemas, REST APIs and authentication requirements. Created an approved plan with four phases and eleven development tasks.
- **Independent verification:** Approved the proposed plan and compared the resulting project structure and tested workflows with the assessment requirements.
- **Outcome:** A structured roadmap covering scaffolding, backend APIs, frontend UI and testing.

### 2. Project scaffolding and configuration

- **Task:** Initialize the frontend and backend development environments.
- **Code0 assistance:** Created client and server directories, dependency manifests, `.gitignore` and environment templates; assisted with initial Express and MongoDB configuration.
- **Independent verification:** Executed the frontend and backend test suites in their respective project directories. Both completed successfully.
- **Outcome:** Separate client and server packages with working automated test environments.

### 3. Database design and backend API planning

- **Task:** Design user and task models and authenticated task management APIs.
- **Code0 assistance:** Proposed Mongoose schemas, bcrypt password hashing, JWT authentication, task ownership checks and CRUD endpoints; assisted with initial user model development.
- **Independent verification:** Ran backend integration tests covering registration, login, duplicate emails, weak passwords, CRUD operations, owner-specific listing and HTTP 401/403 authorization responses.
- **Outcome:** All eleven backend integration tests passed. The initial AI-generated code still required review; the recorded conversation is not evidence that every generated implementation was correct.

### 4. Testing strategy and application validation

- **Task:** Define and execute a testing strategy for the application.
- **Code0 assistance:** Recommended Jest, Supertest and React Testing Library, identified authentication and ownership scenarios and included testing in the development roadmap.
- **Independent verification:** Executed the frontend and backend test suites and reviewed the reported results and coverage.
- **Outcome:** All 35 automated tests passed (24 frontend and 11 backend). Backend line coverage was 75.81%.

### Overall experience

Code0 helped accelerate planning and initial development. Plan approval and automated test execution provided independent checkpoints. AI suggestions should be reviewed rather than assumed correct, particularly for password hashing, access control and sensitive configuration. The available conversation supports testing recommendations, not a claim that Code0 generated every test or resolved every bug.

<!-- Optional: add sanitized Code0 screenshots or relevant commit references. Confirm all first-person verification statements reflect your own work before submission. -->

## Security and known limitations

The current implementation uses bcrypt password hashing, expiring JWTs, protected routes, ownership checks, Helmet, CORS and request validation. The following limitations are identified from source inspection and should be reviewed before production use:

- JWTs are stored in browser localStorage, which exposes them to successful XSS attacks; consider a secure cookie-based session design for production.
- Authentication endpoints do not currently have dedicated rate limiting.
- Invalid MongoDB ObjectIds can result in HTTP 500 instead of HTTP 400.
- The global error handler can return internal error messages; production responses should be sanitized.
- Registration does not explicitly validate `name` in the route middleware; the database schema requires it.
- Task listing has no pagination; client-side filtering and dashboard calculations are best suited to small personal task collections.
- The application is designed for personal task management rather than shared team workspaces.

Before publishing, exclude `.env` files, dependencies, build artifacts, coverage output and temporary database debugging scripts. Inspect staged files and Git history for secrets. Rotate any credentials that have been exposed. Keep only safe example configuration in the repository.

## Author

**Sai Krishna Kolliseti**  
GitHub: [kl2300030334](https://github.com/kl2300030334)

Submitted as part of the Frigga Cloud Software Developer Intern technical assessment.
