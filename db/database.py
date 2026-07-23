import sqlite3
from threading import Lock
import os

db_lock = Lock()

DB_FILE = "files.db"

def get_db_session():
    conn = sqlite3.connect(DB_FILE, check_same_thread=False)
    return conn

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS files (

            id INTEGER PRIMARY KEY,

            session_id TEXT NOT NULL,

            filename TEXT,

            content BLOB
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reports (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            session_id TEXT NOT NULL,

            report_name TEXT NOT NULL,

            report_content TEXT NOT NULL,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        )
    ''')
    conn.commit()
    conn.close()
