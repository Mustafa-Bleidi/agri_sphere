# Backend (Laravel)

This folder contains the Laravel (PHP) API for Agri Sphere. It exposes endpoints used by the web frontend and mobile app.

## Prerequisites
- PHP 8.0+
- Composer
- MySQL / MariaDB (or other supported database)
- Node.js and npm (for compiling frontend assets if applicable)

## Setup
1. Copy `.env.example` to `.env` and configure DB and other environment variables.
2. Install PHP dependencies: `composer install`
3. Generate application key: `php artisan key:generate`
4. Install Node dependencies for assets (if needed): `cd frontend && npm install` or run from root if using mix.
5. Run migrations and seeders: `php artisan migrate --seed`

## Local development
- Start the dev server: `php artisan serve --host=127.0.0.1 --port=8000`
- API will be available at `http://127.0.0.1:8000` by default.

## Environment variables
- Set `APP_URL`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `MAIL_...`, and any third-party API keys in `.env`.

## Deploying to Railway
1. Create a project and add a **PostgreSQL** database. Do not use SQLite: its file is deleted on every deploy.
2. Add a service from this GitHub repository. In its settings, set **Root Directory** to `/backend`. Railway then builds the `Dockerfile`.
3. Add these variables to the service. `Postgres` is the name of the database service.

   | Variable | Value |
   |---|---|
   | `APP_KEY` | A new key, see below. Keep it secret and do not change it later. |
   | `APP_ENV` | `production` |
   | `APP_DEBUG` | `false` |
   | `APP_URL` | The public address from step 5 |
   | `DB_CONNECTION` | `pgsql` |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
   | `LOG_CHANNEL` | `stderr` |
   | `CORS_ALLOWED_ORIGINS` | `https://mustafa-bleidi.github.io` |
   | `GEMINI_API_KEY` | Optional, for Plant Doctor |
   | `JITSI_BASE_URL` | Optional, your own Jitsi Meet server for video calls. The default is `https://meet.jit.si`. |

4. Add a **Volume** to the service, mounted at `/app/public/uploads`. Without it, product photos are deleted on every deploy.
5. Under **Networking**, generate a public domain.
6. Put that address, followed by `/api`, in `frontend/.env.production` and push to `main`.

Create the key with `php artisan key:generate --show`, or without PHP:

```bash
echo "base64:$(openssl rand -base64 32)"
```

To get the first administrator, open a shell in the running service and run the command below. It asks for the password. Then log in on the website as usual.

```bash
php artisan admin:create you@example.com
```

Every start runs the migrations and adds the roles, and the categories if there are none. Do not run the full `php artisan db:seed` in production: it creates admin accounts with a publicly known password.

## Common commands
- Run tests: `php artisan test`
- Run queues: `php artisan queue:work`
- Run scheduler: `php artisan schedule:work`

## Notes about AI model integration
- Place exported model artifacts (ONNX/TorchScript) into `storage/app/models/` or configure a path in `.env`.
- Provide a service class (e.g., `App\Services\ModelInferenceService`) to load model files and perform inference.

