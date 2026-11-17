"""Local PostgreSQL inside the venv (no Docker / system install needed).

Uses the binaries shipped with the `pgserver` pip package and the DB_* values
from .env. Data lives in backend/.pgdata (git-ignored).

    python devdb.py start   # init on first run, then start on DB_PORT
    python devdb.py stop
    python devdb.py status
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import pgserver
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

BIN = Path(pgserver.__file__).parent / "pginstall" / "bin"
DATA = BASE_DIR / ".pgdata"
LOG = BASE_DIR / ".pgdata.log"
NAME = os.environ["DB_NAME"]
USER = os.environ["DB_USER"]
PASSWORD = os.environ["DB_PASSWORD"]
PORT = os.getenv("DB_PORT", "5432")


def run(*args, **kwargs):
    return subprocess.run([str(BIN / args[0]), *args[1:]], check=True, **kwargs)


def init():
    with tempfile.NamedTemporaryFile("w", delete=False, suffix=".pw") as pw:
        pw.write(PASSWORD)
    try:
        run("initdb", "-D", str(DATA), "-U", USER, "--pwfile", pw.name,
            "-A", "scram-sha-256", "-E", "UTF8", "--locale", "C")
    finally:
        os.unlink(pw.name)


def ensure_timezones():
    """pgserver's Windows build ships without tz files; borrow them from `tzdata`."""
    target = BIN.parent / "share" / "postgresql" / "timezone"
    if target.exists():
        return
    import shutil
    import tzdata

    shutil.copytree(Path(tzdata.__file__).parent / "zoneinfo", target,
                    ignore=shutil.ignore_patterns("*.py", "__pycache__"))


def is_running():
    return DATA.exists() and subprocess.run(
        [str(BIN / "pg_ctl"), "-D", str(DATA), "status"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    ).returncode == 0


def start():
    ensure_timezones()
    if is_running():
        print(f"PostgreSQL already running on localhost:{PORT}, database '{NAME}'.")
        return
    first_run = not DATA.exists()
    if first_run:
        init()
    # The server inherits pg_ctl's handles; without DEVNULL the caller hangs on Windows.
    run("pg_ctl", "-D", str(DATA), "-l", str(LOG), "-o", f"-p {PORT}", "-w", "start",
        stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if first_run:
        env = {**os.environ, "PGPASSWORD": PASSWORD}
        run("createdb", "-h", "localhost", "-p", PORT, "-U", USER, NAME, env=env)
    print(f"PostgreSQL running on localhost:{PORT}, database '{NAME}'.")


def stop():
    run("pg_ctl", "-D", str(DATA), "-w", "stop")


def status():
    subprocess.run([str(BIN / "pg_ctl"), "-D", str(DATA), "status"])


if __name__ == "__main__":
    {"start": start, "stop": stop, "status": status}[
        sys.argv[1] if len(sys.argv) > 1 else "start"
    ]()
