# Project Setup: Django + PostgreSQL

This guide gets a new developer from a fresh clone to a running Django app with a local PostgreSQL database.

## Requirements

- Python 3.10+
- Git
- Docker Desktop (recommended) **or** a local PostgreSQL install

---

## 1. Python dependencies

`requirements.txt` must contain at least:

```
Django>=5.0
psycopg[binary]>=3.1
python-dotenv>=1.0
```

- `psycopg[binary]` is the PostgreSQL driver Django uses.
- `python-dotenv` loads variables from the `.env` file.

To pin exact versions of everything installed (recommended once the project works):

```bash
pip freeze > requirements.txt
```

---

## 2. Clone and create a virtual environment

```bash
git clone <repo-url>
cd <project-folder>

python -m venv venv

# Linux / macOS
source venv/bin/activate
# Windows PowerShell
venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

---

## 3. Environment variables

Copy the example file and fill in your own values:

```bash
# Linux / macOS
cp .env.example .env
# Windows PowerShell
Copy-Item .env.example .env
```

`.env.example` (committed to Git):

```
SECRET_KEY=
DEBUG=True
DB_NAME=mydb
DB_USER=myuser
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=5432
```

Rules:

- `.env` lives in the project root, next to `manage.py`.
- `.env` must be listed in `.gitignore` and **never committed**.
- Every developer chooses their own local `DB_PASSWORD`.

Generate a `SECRET_KEY`:

```bash
python -c "from django.core.management.utils import get_random_secret_key as g; print(g())"
```

---

## 4. Database

### Option A: Docker (recommended)

Make sure `docker-compose.yml` is in the project root:

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: ${DB_NAME}
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

Start it:

```bash
docker compose up -d
```

Docker creates the database and user from your `.env` values automatically.

Useful commands:

```bash
docker compose ps          # check it is running
docker compose logs db     # see logs
docker compose down        # stop (data is kept)
docker compose down -v     # stop and DELETE all data
```

### Option B: Local PostgreSQL install

1. Install PostgreSQL (postgresql.org installer, or `sudo apt install postgresql postgresql-contrib`).
2. Open the shell (`sudo -u postgres psql` on Linux, "SQL Shell (psql)" on Windows).
3. Run, using the same values as in your `.env`:

```sql
CREATE DATABASE mydb;
CREATE USER myuser WITH PASSWORD 'your-password';
ALTER ROLE myuser SET client_encoding TO 'utf8';
ALTER ROLE myuser SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE mydb TO myuser;
ALTER DATABASE mydb OWNER TO myuser;
\c mydb
GRANT ALL ON SCHEMA public TO myuser;
```

The last two lines are required on PostgreSQL 15+, otherwise migrations fail with `permission denied for schema public`.

---

## 5. Django settings

In `settings.py`:

```python
import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")
DEBUG = os.getenv("DEBUG", "False") == "True"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.getenv("DB_NAME"),
        "USER": os.getenv("DB_USER"),
        "PASSWORD": os.getenv("DB_PASSWORD"),
        "HOST": os.getenv("DB_HOST", "localhost"),
        "PORT": os.getenv("DB_PORT", "5432"),
    }
}
```

---

## 6. Run the project

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Open http://127.0.0.1:8000/ (admin at `/admin/`).

Migration files live in each app's `migrations/` folder and **are committed to Git**. `migrate` builds the whole schema from them, so nobody creates tables by hand.

---

## 7. Git: what to commit

| Commit | Do NOT commit |
|---|---|
| `.env.example` | `.env` |
| `requirements.txt` | Passwords, secret keys |
| `docker-compose.yml` | `venv/` |
| `migrations/` files | Local DB data |

`.gitignore` should contain at least:

```
.env
venv/
__pycache__/
*.pyc
db.sqlite3
```

Verify `.env` is ignored:

```bash
git check-ignore -v .env
```

If `.env` was ever committed:

```bash
git rm --cached .env
git commit -m "Stop tracking .env"
```

If it was pushed to a remote, change the passwords: they remain in the history.

---

## 8. Daily workflow

```bash
# After pulling changes from teammates
pip install -r requirements.txt
python manage.py migrate

# After changing a model
python manage.py makemigrations
python manage.py migrate
git add */migrations/
```

If two people create migrations at the same time, Django may report conflicting migrations. Fix with:

```bash
python manage.py makemigrations --merge
```

---

## 9. Troubleshooting

| Error | Cause / fix |
|---|---|
| `connection refused` | Postgres not running (`docker compose up -d`), or wrong host/port |
| `password authentication failed` | `.env` values differ from the DB user. With Docker, run `docker compose down -v` and `up -d` again after changing the password, because the DB is only initialised on first start |
| `permission denied for schema public` | Run the `GRANT ALL ON SCHEMA public` and `OWNER TO` commands from section 4B |
| `No module named psycopg` | Virtual environment not active, or `pip install -r requirements.txt` not run |
| `port 5432 already in use` | Another Postgres is running locally. Stop it, or map Docker to another port (`"5433:5432"`) and set `DB_PORT=5433` |
| `SECRET_KEY` empty / `ImproperlyConfigured` | `.env` missing or not in the project root |

---

## 10. Production notes

- Do not use a `.env` file on the server. Set environment variables in your hosting platform.
- Set `DEBUG=False` and configure `ALLOWED_HOSTS`.
- Use a strong, unique database password and a separate database from development.
- Share real secrets through a password manager (Bitwarden, 1Password), never through chat or email.
