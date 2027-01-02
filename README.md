# PropertyCare LK

[![PropertyCare LK CI](https://github.com/pereraksu/PropertyCare-LK/actions/workflows/ci.yml/badge.svg)](https://github.com/pereraksu/PropertyCare-LK/actions/workflows/ci.yml)

A full-stack property and maintenance management system designed to centralize property operations, maintenance workflows, contractor management, expenses, reporting, and administrative activities.

## Application Preview

### Dashboard

![PropertyCare LK Dashboard](docs/screenshots/dashboard.png)

### Business Management Interfaces

| Property Management | Maintenance Management |
|---|---|
| ![Properties](docs/screenshots/properties.png) | ![Maintenance](docs/screenshots/Maintenance.png) |

### Financial Reports

![Financial Reports](docs/screenshots/reports.png)

### Responsive Mobile Interface

<img src="docs/screenshots/mobile-dashboard.png" alt="Responsive mobile dashboard" width="300">


## Overview

Managing multiple properties involves coordinating units, maintenance requests, contractors, quotations, work orders, expenses, and operational reports. Handling these processes separately can lead to fragmented information, manual work, and limited visibility.

PropertyCare LK brings these activities together in a centralized, role-based management platform with automated business workflows and a responsive user interface.

This project was developed as a portfolio application to demonstrate practical full-stack software engineering skills, including application architecture, database design, security, testing, performance optimization, and deployment preparation.

## Key Features

| Module | Functionality |
|---|---|
| Authentication | Secure login, logout, password changes, and session management |
| Dashboard | Real-time operational overview and summary statistics |
| Properties | Property information and occupancy management |
| Units | Unit management with automatic property status reconciliation |
| Maintenance | Maintenance request tracking and status management |
| Contractors | Contractor information and management |
| Quotations | Quotation tracking and approval workflows |
| Work Orders | Work order assignment, tracking, and completion |
| Expenses | Expense management and payment status tracking |
| Reports | Financial and operational reports with export functionality |
| Notifications | In-app notifications and unread notification management |
| Settings | User profile, company information, and preferences |
| User Management | Admin-controlled users, roles, and account status |

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- Axios
- Recharts
- React Hook Form
- Zod

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JSON Web Tokens
- bcryptjs
- Helmet
- Express Rate Limit

### Testing and DevOps

- ESLint
- Supertest
- Docker
- GitHub Actions
- npm dependency auditing

## System Architecture

```mermaid
flowchart TD
    U[Admin / Manager / Staff] --> F[React Frontend]
    F --> A[Express REST API]
    A --> S[Authentication and Security Middleware]
    S --> B[Business Logic and Services]
    B --> M[(MongoDB)]
    B --> N[Notification Service]
    B --> R[Reporting Service]
```

The application uses a modular architecture with a React frontend and a REST API backed by MongoDB.

In production mode, Express serves the compiled frontend and API from the same origin, preserving the existing cookie-based authentication model and supporting client-side routing.

## Role-Based Access Control

| Capability | Admin | Manager | Staff |
|---|---|---|---|
| View business records | Yes | Yes | Yes |
| Create business records | Yes | Yes | No |
| Update business records | Yes | Yes | No |
| Delete business records | Yes | No | No |
| Financial reports | Yes | Yes | No |
| Operational reports | Yes | Yes | Yes |
| User administration | Yes | No | No |

Permissions are enforced at the backend API level, rather than relying solely on frontend visibility.

## Automated Business Workflows

### Property Status Synchronization

Property occupancy status is automatically reconciled based on the status of its registered units.

### Maintenance Status Synchronization

Maintenance request status is automatically reconciled with its associated work orders, reducing manual status updates.

### Expense Monitoring

A scheduled backend job checks overdue expenses while the application is running.

### Notifications

The application generates in-app notifications for supported business events and status changes.

## Security

The application includes the following security controls:

- JWT-based authentication using HttpOnly cookies.
- Secure cookies in production mode.
- SameSite Strict cookie policy.
- Role-based API authorization.
- CSRF protection for state-changing requests.
- Login and password-change rate limiting.
- Password hashing using bcrypt.
- Token expiration and session invalidation.
- Environment variable validation.
- HTTP security headers using Helmet.
- Centralized API error handling.
- Restricted public registration.
- Dependency vulnerability auditing.

## Performance Optimization

Route-based lazy loading separates page-specific JavaScript bundles from the main application bundle.

During development, the main JavaScript bundle size was reduced from approximately 1.17 MB to 308 KB, representing an improvement of approximately 74% in the main bundle size.

This measurement refers to build output, not the total application size or a measured page-load time.

Additional optimizations include:

- Route loading boundaries.
- Query caching and data-fetching management.
- Production static asset serving.
- Pagination and filtering in supported modules.

## Testing and Quality Assurance

| Verification | Result |
|---|---|
| RBAC read access regression | 68/68 passed |
| RBAC write restriction regression | 28/28 passed |
| Session and CSRF regression | 10/10 passed |
| Isolated production routing tests | 10/10 passed |
| Automated Docker smoke tests | 10/10 passed |
| Frontend lint and production build | Passed |
| Backend TypeScript build | Passed |
| GitHub Actions CI pipeline | Passed |

The 106 security regression cases were executed against the development API. The repository also includes a reusable automated Docker smoke test suite.

These checks validate the tested scenarios and do not constitute a comprehensive security audit.

## CI Pipeline

The GitHub Actions workflow runs on pushes and pull requests targeting the main branch.

The pipeline performs:

1. Clean dependency installation.
2. Frontend linting.
3. Frontend production build.
4. Frontend dependency security audit.
5. Backend TypeScript build.
6. Backend dependency security audit.
7. Production Docker image build.
8. Automated isolated container smoke tests.

View workflow results in the repository's [Actions tab](https://github.com/pereraksu/PropertyCare-LK/actions).

## Project Structure

```text
PropertyCare-LK/
|-- client/
|   |-- src/
|   |-- package.json
|   `-- .env.example
|-- server/
|   |-- src/
|   |-- package.json
|   `-- .env.example
|-- scripts/
|   `-- docker-smoke.mjs
|-- .github/
|   `-- workflows/
|       `-- ci.yml
|-- Dockerfile
|-- .dockerignore
`-- README.md
```

## Getting Started

### Prerequisites

- Node.js 22.18 or later within the Node.js 22 series.
- npm.
- A MongoDB database.
- Git.
- Docker Desktop, if using the containerized setup.

### Clone the Repository

```bash
git clone https://github.com/pereraksu/PropertyCare-LK.git
cd PropertyCare-LK
```

### Environment Configuration

Create local environment files using the supplied `.env.example` templates.

PowerShell:

```powershell
if (-not (Test-Path server/.env)) {
    Copy-Item server/.env.example server/.env
}

if (-not (Test-Path client/.env)) {
    Copy-Item client/.env.example client/.env
}
```

Backend environment variables:

```dotenv
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-unique-random-secret>
```

The JWT secret must contain at least 32 characters. Use a strong, randomly generated secret.

Frontend environment variables:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Never commit actual environment files or credentials.

### Start the Backend

From the repository root:

```bash
cd server
npm ci
npm run dev
```

### Start the Frontend

Open another terminal from the repository root:

```bash
cd client
npm ci
npm run dev
```

The local application is available at:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

Login requires an existing, securely provisioned user account. A fresh database requires initial administrator provisioning. No public default credentials are provided.

## Docker Setup

Build the production image from the project root:

```bash
docker build -t propertycare-lk:local .
```

Run the isolated container smoke tests on PowerShell:

```powershell
Get-Content .\scripts\docker-smoke.mjs -Raw |
    docker run --rm -i --network none propertycare-lk:local node --input-type=module -
```

The multi-stage Dockerfile builds the frontend and backend separately and combines the compiled application with the backend runtime dependencies.

The runtime container uses a non-root user and includes a health check endpoint.

For live deployment, configure the database connection, JWT secret, HTTPS origin, and other environment settings through the hosting provider. Development, demo, and real production environments should use isolated databases and credentials.

## Project Status

- Core application functionality: Implemented.
- Security controls and development regression tests: Implemented.
- Responsive dashboard: Verified during development.
- Docker containerization: Verified.
- GitHub Actions CI: Configured and verified.
- Live demo deployment: Planned.

## Future Improvements

- Public portfolio demo deployment.
- Expanded automated integration and end-to-end test coverage.
- Production monitoring and backup procedures.
- Further reporting and accessibility improvements.

## Developer

Developed as an independent full-stack software engineering portfolio project.

GitHub: [pereraksu](https://github.com/pereraksu)
