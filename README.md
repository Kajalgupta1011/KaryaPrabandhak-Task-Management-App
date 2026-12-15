# KaryaPrabandhak – Task Management System

KaryaPrabandhak is a full-stack task management application built with **React** and **PHP REST APIs**, using **MySQL/MariaDB** for data storage. It includes role-based access for administrators and users, task management, JWT authentication with refresh tokens, and admin audit logs.

## Features

- User registration and login
- JWT access-token authentication and refresh-token rotation
- Role-based access control (`admin` and `user`)
- Create, view, update, and delete tasks
- Task status (`todo`, `in_progress`, `completed`) and priority (`low`, `medium`, `high`)
- Task ownership: regular users manage their own tasks
- Admin dashboard to view users and tasks and update tasks
- Admin audit logs for important actions
- React frontend with responsive UI

## Technology stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router, Axios |
| Styling and animation | Tailwind CSS 4, Framer Motion |
| Charts and icons | Recharts, Lucide React |
| Backend | PHP 8.2+ REST API |
| Authentication | JWT (`firebase/php-jwt`) and refresh tokens |
| Database | MySQL / MariaDB |
| PHP dependencies | Composer, `vlucas/phpdotenv` |

## Requirements

Install the following before running the project:

- **PHP 8.2 or newer** with PDO and PDO MySQL extensions enabled
- **Composer**
- **Node.js** compatible with Vite 8 (Node.js 20.19+ or 22.12+ recommended)
- **MySQL or MariaDB** (XAMPP is suitable for local development)
- **Git** (optional, for cloning the repository)

## Project structure

```text
 taskmanager/
 ├── frontend/          # React + Vite application
 │   ├── src/
 │   ├── package.json
 │   └── .env.example
 ├── backend/           # PHP REST API
 │   ├── config/
 │   ├── public/
 │   ├── src/
 │   ├── composer.json
 │   └── .env.example
 ├── database/
 │   └── karyaprabandhak_db.sql
 └── README.md
```

## 1. Get the project

If you are using Git:

```bash
git clone <repository-url>
cd taskmanager
```

If you already have the project folder, open a terminal in the `taskmanager` root directory.

## 2. Set up the database

1. Start **MySQL** from XAMPP (or start your local MySQL/MariaDB service).
2. Open phpMyAdmin: <http://localhost/phpmyadmin>
3. Create a database named:

   ```sql
   CREATE DATABASE karyaprabandhak_db
       CHARACTER SET utf8mb4
       COLLATE utf8mb4_unicode_ci;
   ```

4. Select `karyaprabandhak_db` in phpMyAdmin.
5. Open the **Import** tab, choose `database/karyaprabandhak_db.sql`, and click **Import**.
6. Confirm that these tables are present: `users`, `roles`, `tasks`, `refresh_tokens`, `password_reset_tokens`, and `audit_logs`.

> **Database dump note:** The supplied SQL export contains development/sample user, task, refresh-token, and audit-log records. It is intended for local development. Review or remove personal/test records before sharing the dump publicly or using it outside a local environment. Never use development credentials or token records in production.

## 3. Configure the PHP backend

Open a terminal in the backend directory:

```bash
cd backend
```

Install PHP dependencies:

```bash
composer install
```

Create your local environment file by copying `.env.example` to `.env`.

On Windows Command Prompt:

```cmd
copy .env.example .env
```

On PowerShell:

```powershell
Copy-Item .env.example .env
```

Update the values in `backend/.env` for your local database:

```env
APP_NAME=KaryaPrabandhak
APP_ENV=development
APP_DEBUG=true
APP_URL=http://localhost:8000
LOCAL_URL=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=karyaprabandhak_db
DB_USER=root
DB_PASSWORD=

JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
JWT_ACCESS_TTL=1800
REFRESH_TOKEN_TTL=2592000
```

- Set `DB_USER` and `DB_PASSWORD` to the credentials configured in your MySQL installation. In a default local XAMPP installation, the user is often `root` with an empty password; use your own configured credentials if different.
- Replace `JWT_SECRET` with a unique, strong random secret. Do not publish your real `.env` file or commit it to Git.
- The values above show the keys present in the supplied backend `.env.example`. Keep environment-variable names aligned with the names actually read by the backend configuration/services. In particular, verify the refresh-token lifetime key in your backend code before changing it; the current project implementation has also used `JWT_REFRESH_TOKEN_EXPIRY`.

### Start the backend

From the `backend` directory, run:

```bash
php -S localhost:8000 -t public
```

Keep this terminal running. The backend base URL is:

- API: <http://localhost:8000>
- Health check: <http://localhost:8000/>

The Composer `start` script in the supplied `composer.json` currently uses port `800`. The command above deliberately uses **8000** to match the frontend API URL and the supplied backend environment example. If you prefer `composer start`, update that script to use `localhost:8000` first.

## 4. Configure and start the React frontend

Open a **second terminal** in the project root, then run:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Create `frontend/.env` by copying `frontend/.env.example`.

Windows Command Prompt:

```cmd
copy .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

The frontend environment file should contain:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start Vite:

```bash
npm run dev
```

Open the frontend in your browser:

- **Application:** <http://localhost:5173>

Keep the frontend terminal running. If you change a Vite environment variable, restart the Vite development server.

## 5. Local URLs at a glance

| Service | URL |
|---|---|
| React frontend | <http://localhost:5173> |
| PHP REST API | <http://localhost:8000> |
| API health check | <http://localhost:8000/> |
| phpMyAdmin (XAMPP default) | <http://localhost/phpmyadmin> |
| MySQL / MariaDB | `127.0.0.1:3306` |

## 6. User roles and first admin account

The database uses two roles:

- `admin` – can access the admin dashboard and administrative endpoints.
- `user` – can manage their own tasks.

For a clean installation, register an account through the application's registration page. To make that account an administrator, run the following SQL in phpMyAdmin after replacing the email with the email used during registration:

```sql
UPDATE users
SET role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE email = 'your-admin-email@example.com';
```

Sign out and sign in again after changing the role so a new access token is issued with the updated role. Do not expose administrator credentials in the README or source control.

## 7. API endpoints

All endpoints use the backend base URL `http://localhost:8000`.

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in and receive tokens |
| POST | `/api/auth/refresh` | Refresh/rotate authentication tokens |
| POST | `/api/auth/logout` | Revoke the refresh token and log out |

### Tasks

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List the signed-in user's tasks |
| GET | `/api/tasks/{id}` | Get a task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

### Admin

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/users` | List users (admin only) |
| GET | `/api/admin/tasks` | List tasks (admin only) |
| PUT | `/api/admin/tasks/{id}` | Update a task as admin |
| GET | `/api/admin/audit-logs` | View audit logs (admin only) |

Protected endpoints require an access token in the header:

```http
Authorization: Bearer <access_token>
```

## 8. Common troubleshooting

### Frontend cannot connect to the API

- Confirm the PHP server is running on port `8000`.
- Confirm `frontend/.env` contains `VITE_API_BASE_URL=http://localhost:8000`.
- Restart Vite after changing `.env`.
- Check the browser Network tab and PHP terminal for the actual error.

### Database connection failed

- Confirm MySQL is running in XAMPP.
- Confirm the database is named `karyaprabandhak_db`.
- Check `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` in `backend/.env`.
- Confirm the SQL import completed and the required tables exist.

### Composer command not found

Install Composer and reopen the terminal so its executable is available on your system PATH. Then run `composer install` inside `backend`.

### npm command not found

Install Node.js, reopen the terminal, and check `node -v` and `npm -v`.

### Port 8000 is already in use

Stop the other process using port 8000, or choose another port and update both `APP_URL` and `VITE_API_BASE_URL` to match. The frontend and backend URLs must agree.

### 401 Unauthorized

A 401 usually means the access token is missing, invalid, or expired, or the refresh token cannot be used. Sign in again and inspect the `/api/auth/refresh` response in the browser Network tab if automatic refresh does not work.

## 9. Production and security checklist

Before deploying this project:

- Set `APP_ENV=production` and disable debug output.
- Use HTTPS for both frontend and API.
- Generate a strong, private JWT secret and keep it outside source control.
- Use a dedicated database user with only the permissions the application needs; do not use the MySQL root account.
- Do not commit `.env` files, real tokens, passwords, or development database dumps.
- Remove development/sample records from any database export intended for distribution.
- Configure production CORS origins and secure hosting/web-server settings.

