"""Application entry point: ``uv run uvicorn main:app --reload --port 9999``."""

from __future__ import annotations

import logging
import sys
from io import StringIO
from pathlib import Path

# Vercel loads this file from the repository root as "src.backend.main", so
# "/var/task" is on sys.path while "/var/task/src" is not, and the project is not
# installed into the bundle's environment.  Putting the parent of the "backend"
# package on the path keeps the absolute imports below working there.  Locally
# the package is already installed, so this insert changes nothing.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend import logger
from backend.api import routes, shelters
from backend.config import load_env_file
from backend.sql import db

FRONTEND_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Read the repository .env before anything looks at os.environ.
load_env_file()

# Every log record lands in this buffer, which POST /log returns to the frontend.
log_buffer = StringIO()
logger.setup_log(log_buffer)

log = logging.getLogger(__name__)

app = FastAPI()

# Every endpoint is mounted under "/api" so a single rewrite in vercel.json can
# separate the two services: "/api/(.*)" goes to this FastAPI service and every
# other path goes to the built Vite app. Locally that means the frontend talks
# to "http://localhost:9999/api"; see src/WebSys/.env.development.
api = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

database = db.Database()
log.info("[Database] Using %s", database.path)
shelters.check_table(database)

routes.register_weather_routes(api)
routes.register_earthquake_routes(api, database)
routes.register_typhoon_routes(api, database)
routes.register_status_routes(api)
routes.register_log_routes(api, log_buffer)
routes.register_credential_routes(api, database)
routes.register_auth_routes(api, database)
routes.register_model_routes(api)
routes.register_chat_routes(api)
routes.register_shelter_routes(api, database)
routes.register_route_routes(api)

app.mount("/api", api)

log.info("[Server started]")
