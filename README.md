# EasyGov

EasyGov is a full-stack citizen services portal for submitting public-service applications, securely sharing supporting documents, receiving status updates, and reviewing requests through an administrator workspace.

## Stack

- **Frontend:** React 18, Vite, React Router, Axios, Lucide React
- **API:** Node.js, Express, JWT, bcryptjs, Multer
- **Database:** MongoDB with Mongoose

## Requirements

- Node.js 20.19 or newer and npm
- MongoDB Community Server running locally, or a MongoDB connection URI

## Run locally

1. Configure the API:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   Update `MONGODB_URI`, `JWT_SECRET`, and the `ADMIN_*` values in `backend\.env`. Use a long, unique random value for `JWT_SECRET`; do not commit `.env`.

2. Install dependencies:

   ```powershell
   cd backend
   npm install
   cd ..\frontend
   npm install
   ```

3. Create the administrator account (uses the `ADMIN_*` values in `backend\.env`):

   ```powershell
   cd ..\backend
   npm run seed:admin
   ```

4. Start the API and frontend in separate terminals:

   ```powershell
   # Terminal 1
   cd backend
   npm run dev
   ```

   ```powershell
   # Terminal 2
   cd frontend
   npm run dev
   ```

   To start only the API from the repository root, run `node index.js`.

   Open `http://localhost:5173`. The REST API listens at port `5000`; `GET /api/health` is its health check. For LAN access over HTTPS, configure the local development certificate and install `frontend/certs/EasyGovLAN-CA.cer` as a trusted root on each client device. This local development CA is not for production.

   Set `VITE_API_URL` in `frontend/.env` if the API is hosted elsewhere. Set `CLIENT_ORIGIN` in the backend environment to the frontend origin.

## Features

The service directory includes Tamil Nadu certificate, ration card, welfare pension, land, transport, civil registration, police, payment, consumer, examination and scholarship categories as application-tracking modules. It does not submit data to tnesevai or another government portal unless an approved agency integration is configured.

- Citizen registration and login with bcrypt-hashed passwords and signed JWT sessions.
- The login page is cached after an online visit; a previously signed-in session can reopen offline, but a new sign-in and account data require a connection.
- Service directory, application submission, unique application references, and a public status-only tracking lookup.
- Private PDF/JPG/PNG uploads (5 MB each, up to 5 at a time), accessible only to their owner and administrators.
- Citizen dashboards, application timelines, document status, notifications, and profile overview.
- Administrator dashboard and application status/document verification workflows.
- Input validation, authentication and role checks, rate-limited authentication routes, security headers, and centralized API errors.

## API outline

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Signed in |
| POST / GET | `/api/applications` | Signed in |
| GET | `/api/applications/track/:applicationId` | Public, limited status fields |
| GET | `/api/applications/:id` | Owner or administrator |
| PATCH | `/api/applications/:id/status` | Administrator |
| POST | `/api/documents/upload` | Signed in, own application |
| GET | `/api/documents/:id` | Owner or administrator |
| PATCH | `/api/documents/:id/verify` | Administrator |
| GET | `/api/notifications` | Signed in |
| GET | `/api/notifications/:id` | Notification owner |
| GET | `/api/admin/dashboard` | Administrator |
| GET | `/api/admin/applications` | Administrator |
| GET | `/api/admin/documents` | Administrator |

## GitHub

The frontend is published to GitHub Pages at `https://hariharanrajkumar2012-ops.github.io/easygov/`. GitHub Actions builds it when changes are pushed to `main`.

The API must also be deployed; GitHub Pages cannot run the Node.js backend. To deploy it on Render:

1. Create a MongoDB Atlas database and database user. Allow connections from your Render service in the Atlas network access settings.
2. In Render, create a **Blueprint** from this repository using `render.yaml`. Enter the Atlas connection string for `MONGODB_URI`; Render generates `JWT_SECRET`.
3. After the API deploys, verify `https://easygov-k7h6.onrender.com/api/health` returns `{"status":"ok"}`.
4. The production frontend uses the API URL in `frontend/.env`. If Render assigns a different service URL, update `VITE_API_URL` there, including `/api`.

Push a new commit (or rerun the Pages workflow) after changing `VITE_API_URL` so the frontend is rebuilt with the deployed API URL. The API allows cross-origin requests for the frontend.

Mobile OTP sign-in and SMS password reset require `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` in the Render service environment. Add the values in Render; never commit them.

Render's free service uses temporary local storage, so uploaded documents may not persist across restarts. Configure persistent or external file storage before relying on document uploads in production.

`.env`, uploaded files, installed dependencies, and build output are excluded from Git. Never publish real environment values.
