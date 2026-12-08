# CareerConnect Frontend

CareerConnect is a React job portal for browsing jobs, with recruiter/admin tools for managing jobs, candidates, and applications.

- Live frontend: https://career-route-frontend.vercel.app/
- Frontend repository: https://github.com/patidarritesh73-cmd/CareerRoute-Frontend
- Backend API: deployed separately on Render

## Features

- Public job browsing, job details, search, location filtering, and pagination.
- Public application submission is intentionally disabled. The job details page displays an unavailable notice, and no application is submitted through the public form.
- Candidate registration and login with JWT authentication.
- Session validation against `/api/auth/me`, role-protected routes, and automatic local logout on `401`.
- Recruiter/admin dashboard, job management, candidate management, and application status management.
- Shared API response handling for JSON and non-JSON errors, network failures, and Render cold starts.
- Responsive layouts, loading feedback, and accessible form labels.

## Technology

- React, React Router, JavaScript, and Vite
- Fetch API
- ESLint
- Vercel for frontend hosting

## Project layout

```text
src/
  components/       Pages and reusable UI
  config/           Vite API configuration
  context/          Authentication session provider
  hooks/            Shared React hooks
  services/         API client and domain API functions
  App.jsx           Routes and authentication provider
  main.jsx          React entry point
```

## Local setup

Requirements: Node.js and npm, plus the CareerConnect API and MongoDB configured separately.

```bash
npm install
```

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the backend API base URL, including its `/api` path. Then run:

```bash
npm run dev
npm run lint
npm run build
```

The `.env.local` file is ignored by Git. Never put secrets in Vite environment variables; `VITE_` variables are included in browser code.

## Authentication and access

Registration creates a candidate account. A successful login stores the JWT in browser storage and loads the current role from the backend. Protected pages require a valid session; recruiter/admin tools additionally require an allowed role. A `401` clears the local session. Logout clears browser storage; JWTs are otherwise stateless and expire according to the backend configuration.

Recruiter/admin accounts must be provisioned securely outside public registration. Public application submission is intentionally disabled; the job details page tells visitors that online applications are unavailable. The public form does not create candidate or application records.

## Deployment

The frontend is hosted on Vercel and uses the `VITE_API_BASE_URL` deployment environment variable to reach the separately hosted Render API. Keep the configured API origin in sync with the backend CORS allowlist. Vercel rewrites client-side routes to `index.html`.

## License and author

This is a portfolio project by Ritesh Patidar. See the repository for current licensing information.
