"""Logging setup: every record goes to a log file and to an in-memory buffer.

The buffer is what ``POST /log`` returns to the frontend debug panel.  It grows
for the lifetime of the process, so it is deliberately capped by the caller.
"""

from __future__ import annotations

import logging
from io import StringIO
from pathlib import Path

from backend.config import writable_path

INFO_LOG_PATH = Path(__file__).resolve().parents[1] / "info.log"

LOG_FORMAT = "DATE: {asctime} | LEVEL: {levelname} | MSG: {message}"
DATE_FORMAT = "%Y-%m-%d %H:%M"

log = logging.getLogger(__name__)

_configured = False


def _open_file_handler(log_path: Path) -> logging.Handler | None:
    """Return a file handler, or None when the path cannot be written."""
    try:
        log_path.parent.mkdir(parents=True, exist_ok=True)
        return logging.FileHandler(log_path, mode="a", encoding="UTF-8")
    except OSError:
        # A read-only deployment must still start: stdout and the in-memory
        # buffer keep working without the file.
        return None


def setup_log(log_buffer: StringIO, log_path: Path | None = None) -> None:
    """Attach the buffer and file handlers exactly once per process."""
    global _configured
    if _configured:
        return

    formatter = logging.Formatter(LOG_FORMAT, style="{", datefmt=DATE_FORMAT)

    buffer_handler = logging.StreamHandler(log_buffer)
    buffer_handler.setFormatter(formatter)

    target = log_path or writable_path(INFO_LOG_PATH, "LOG_PATH")
    file_handler = _open_file_handler(target)
    if file_handler is not None:
        file_handler.setFormatter(formatter)

    root = logging.getLogger()
    root.setLevel(logging.INFO)
    root.addHandler(buffer_handler)
    if file_handler is not None:
        root.addHandler(file_handler)
    else:
        log.warning("[Logger] %s is not writable; logging to the buffer only.", target)

    _configured = True
