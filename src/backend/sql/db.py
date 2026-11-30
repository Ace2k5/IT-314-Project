"""SQLite storage for the caches and the account rows.

Locally the file sits next to this module.  A Vercel Function, however, runs from
a read-only bundle whose only writable directory is /tmp, so there the database
is created in scratch space: it lasts as long as the function instance and is
discarded with it.  That trade is deliberate for the demo deployment -- accounts
and saved keys are throwaway, while everything else is refetched from GDACS or
re-ingested from the tracked GeoJSON.  DATABASE_PATH overrides both.
"""

import os
import sqlite3
import tempfile
from pathlib import Path


def _database_path() -> Path:
    """Return the SQLite file to use, preferring local storage when possible."""
    override = os.getenv("DATABASE_PATH")
    if override:
        return Path(override)

    # Vercel sets this in the function runtime; /tmp is per instance.
    if os.getenv("VERCEL"):
        return Path(tempfile.gettempdir()) / "Database.db"

    local = Path(__file__).parent / "Database.db"
    if os.access(local.parent, os.W_OK):
        return local

    # Read-only bundle without the VERCEL marker: scratch space still works.
    return Path(tempfile.gettempdir()) / "Database.db"


class Database:
    def __init__(self):
        self.path = _database_path()
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.connection = sqlite3.connect(self.path, check_same_thread=False)
        self.connection.row_factory = sqlite3.Row
        self.cursor = self.connection.cursor()
        self._init_db()
    
    def _init_db(self):
        self.cursor.execute('PRAGMA foreign_keys = ON;')
        self.cursor.executescript('''
        CREATE TABLE IF NOT EXISTS Earthquake (
            eventid       TEXT PRIMARY KEY,
            description   TEXT,
            severity      INTEGER,
            severitytext  TEXT,
            alertlevel    TEXT,
            initialdate   TEXT,
            enddate       TEXT
            );

        CREATE TABLE IF NOT EXISTS Intensity (
            intensity_id  INTEGER PRIMARY KEY AUTOINCREMENT,
            eventid       TEXT NOT NULL,
            intensity     REAL,
            width         REAL,
            height        REAL,
            west          REAL,
            south         REAL,
            east          REAL,
            north         REAL,
            hull          TEXT,   -- JSON-encoded coordinates
            FOREIGN KEY (eventid) REFERENCES Earthquake(eventid)
                ON DELETE CASCADE
            );                 
    
        CREATE TABLE IF NOT EXISTS Typhoon (
            eventid        TEXT PRIMARY KEY,
            description    TEXT,
            severity       REAL,
            severitytext   TEXT,
            alertlevel     TEXT,
            initialdate    TEXT,
            enddate        TEXT,
            center_lon     REAL,
            center_lat     REAL,
            position_lon   REAL,   -- latest track position, [lon, lat]
            position_lat   REAL,
            radius_km      REAL,   -- outermost (60 km/h) wind radius
            west           REAL,
            south          REAL,
            east           REAL,
            north          REAL,
            hull           TEXT,   -- JSON-encoded green wind polygon
            wind_timestamp TEXT    -- advisory the wind field came from
            );

        CREATE TABLE IF NOT EXISTS WindField (
            windfield_id  INTEGER PRIMARY KEY AUTOINCREMENT,
            eventid       TEXT NOT NULL,
            intensity     REAL,    -- wind threshold in km/h (60, 90, 120)
            radius_km     REAL,
            width         REAL,
            height        REAL,
            west          REAL,
            south         REAL,
            east          REAL,
            north         REAL,
            hull          TEXT,    -- JSON-encoded coordinates
            FOREIGN KEY (eventid) REFERENCES Typhoon(eventid)
                ON DELETE CASCADE
            );

        CREATE TABLE IF NOT EXISTS API (
            api TEXT NOT NULL PRIMARY KEY,
            key TEXT NOT NULL
            );
    
        CREATE INDEX IF NOT EXISTS idx_intensity_eventid ON Intensity(eventid);
        CREATE INDEX IF NOT EXISTS idx_windfield_eventid ON WindField(eventid);

        CREATE TABLE IF NOT EXISTS TrackPoint (
            track_id  INTEGER PRIMARY KEY AUTOINCREMENT,
            eventid   TEXT NOT NULL,
            ordinal   INTEGER NOT NULL,   -- order along the track, oldest first
            longitude REAL NOT NULL,
            latitude  REAL NOT NULL,
            timestamp TEXT,
            FOREIGN KEY (eventid) REFERENCES Typhoon(eventid)
                ON DELETE CASCADE
            );

        CREATE INDEX IF NOT EXISTS idx_trackpoint_eventid ON TrackPoint(eventid);
        
        CREATE TABLE IF NOT EXISTS Shelters (
            id INTEGER PRIMARY KEY,        -- OSM element id
            name TEXT,
            lat REAL NOT NULL,
            lon REAL NOT NULL,
            type TEXT,
            address TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_shelters_lat_lon ON shelters(lat, lon);

        CREATE TABLE IF NOT EXISTS Users (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            username    TEXT NOT NULL UNIQUE,
            password    TEXT NOT NULL,
            api         TEXT NOT NULL DEFAULT '',
            api_key     TEXT NOT NULL DEFAULT '',
            search_key  TEXT NOT NULL DEFAULT '',
            model       TEXT NOT NULL DEFAULT ''
        );
                            '''
        )

        # CREATE TABLE IF NOT EXISTS never widens a table that already exists,
        # so a database made before a column was added needs it here.
        users_columns = {row["name"] for row in self.cursor.execute("PRAGMA table_info(Users)")}
        if "model" not in users_columns:
            self.cursor.execute("ALTER TABLE Users ADD COLUMN model TEXT NOT NULL DEFAULT ''")

        self.connection.commit()
        
    def check_db(self):
        self.cursor.execute("SELECT * FROM Typhoon")
        rows = self.cursor.fetchall()
        for row in rows:
            for key in row.keys():
                print(f"{key} : {row[key]}")
        
        
if "__main__" == __name__:
    
    sql = Database()
    sql.check_db()