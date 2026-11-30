"""Persistence helpers for the legacy ``API`` table.

Superseded by the per-user columns on ``Users`` that ``POST /api/save``
writes; nothing calls this module today.
"""

from __future__ import annotations

import logging

from backend.sql.db import Database

log = logging.getLogger(__name__)


def save_credentials(api: str, key: str, database: Database) -> None:
    database.cursor.execute(
        "INSERT OR REPLACE INTO API (api, key) VALUES (?, ?)",
        (api, key),
    )
    database.connection.commit()
    log.info("[Credentials] Stored credentials for %s", api)
