import threading
from core.logger import log_event  # ← added

db_lock = threading.Lock()

def save_file_to_db(session_id, filename, content, db):
    with db_lock:
        try:
            cursor = db.cursor()
            cursor.execute(
                """
                INSERT INTO files (
                    session_id,
                    filename,
                    content
                )
                VALUES (?, ?, ?)
                """,
                (session_id, filename, content)
            )
            db.commit()
            log_event(operation="UPLOAD", filename=filename, status="SUCCESS")  # ← added
        except Exception as e:
            log_event(operation="UPLOAD", filename=filename, status="FAILURE", error=str(e))  # ← added
            raise

def get_all_files(session_id, db):
    with db_lock:

        cursor = db.cursor()

        cursor.execute("""
            SELECT id, filename
            FROM files
            WHERE session_id = ?
            ORDER BY id
        """, (session_id,))

        rows = cursor.fetchall()

        return [

            {
                "id": row[0],
                "filename": row[1]
            }

            for row in rows

        ]

def get_file_by_name(session_id, filename, db):
    with db_lock:
        cursor = db.cursor()
        cursor.execute(
            "SELECT filename, content FROM files WHERE session_id = ? AND filename = ?",
            (session_id, filename)
        )
        return cursor.fetchone()

def delete_file_by_id(session_id, file_id, db):
    with db_lock:
        cursor = db.cursor()

        cursor.execute(
            "SELECT filename FROM files WHERE id = ? AND session_id = ?",
            (file_id, session_id)
        )

        row = cursor.fetchone()

        if row is None:
            return 0

        filename = row[0]

        cursor.execute(
            "DELETE FROM files WHERE id = ? AND session_id = ?",
            (file_id, session_id)
        )

        db.commit()

        log_event(
            operation="DELETE",
            filename=filename,
            status="SUCCESS"
        )

        return cursor.rowcount
    
def save_report_to_db(session_id, report_name, report_content, db):
    with db_lock:
        cursor = db.cursor()

        cursor.execute(
            """
            INSERT INTO reports (
                session_id,
                report_name,
                report_content
            )
            VALUES (?, ?, ?)
            """,
            (session_id, report_name, report_content)
        )

        db.commit()

def get_all_reports(session_id, db):
    with db_lock:

        cursor = db.cursor()

        cursor.execute("""
            SELECT id,
           report_name,
           created_at
            FROM reports
            WHERE session_id = ?
            ORDER BY id DESC
        """, (session_id,))

        rows = cursor.fetchall()

        return [
            {
                "id": row[0],
                "report_name": row[1],
                "created_at": row[2]
            }
            for row in rows
        ]
    
def get_report_by_id(session_id, report_id, db):
    with db_lock:

        cursor = db.cursor()

        cursor.execute("""
            SELECT report_name,
            report_content
            FROM reports
            WHERE id = ?
            AND session_id = ?
        """, (report_id, session_id))

        return cursor.fetchone()
    
def delete_report_by_id(session_id, report_id, db):
    with db_lock:

        cursor = db.cursor()

        cursor.execute(
            "DELETE FROM reports WHERE id = ? AND session_id = ?",
            (report_id, session_id)
        )

        db.commit()

        return cursor.rowcount
    
def clear_all_reports(session_id, db):
    with db_lock:

        cursor = db.cursor()

        cursor.execute(
            "DELETE FROM reports WHERE session_id = ?",
            (session_id,)
        )

        db.commit()

        return cursor.rowcount