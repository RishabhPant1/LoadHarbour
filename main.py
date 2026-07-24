from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    HTTPException,
    status,
    Header
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from typing import List, Optional
import threading
import io

from core.scheduler import schedule_files
from db.database import get_db_session, init_db
from core.storage import (
    get_all_files,
    get_file_by_name,
    delete_file_by_id,

    save_report_to_db,
    get_all_reports,
    get_report_by_id,
    delete_report_by_id,
    clear_all_reports
)

app = FastAPI(title="Load Harbour - File Processing Hub")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://load-harbour.netlify.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database and ensure table exists
init_db()

# Thread-safe job queue and lock
job_queue = []
queue_lock = threading.Lock()

# Choose scheduler here
scheduler = schedule_files  # can switch to schedule_least_loaded or schedule_priority



@app.post("/upload/")
async def upload_files(
    files: List[UploadFile] = File(...),
    priorities: List[str] = Form([]),
    session_id: str = Header(..., alias="X-Session-ID")
):
    db = get_db_session()

    print("Priorities received:", priorities)

    if priorities is None:
        priorities = []

    for index, file in enumerate(files):
        contents = await file.read()
        if index < len(priorities):
            priority = int(priorities[index])
        else:
            priority = 2
        with queue_lock:
            job = {
                "job_id": len(job_queue) + 1,
                "filename": file.filename,
                "content": contents,
                "db": db,

                # Scheduler metadata
                "session_id": session_id,
                "priority": priority,              # Default: Medium
                "arrival_order": len(job_queue) + 1,
                "status": "Waiting",

                # Will be filled later by the scheduler
                "assigned_worker": None,
                "algorithm_used": None,
                "start_time": None,
                "finish_time": None
            }

            job_queue.append(job)
    # Process the uploaded batch immediately
    with queue_lock:

        current_batch = job_queue.copy()

        job_queue.clear()

    result = scheduler(current_batch)

    return result

@app.get("/")
def read_root():
    return {"message": "Welcome to Load Harbour - A stable and efficient file processing hub"}

@app.get("/files/")
def list_files(
    session_id: str = Header(..., alias="X-Session-ID")
):
    db = get_db_session()
    files = get_all_files(session_id, db)
    return {"files": files}

@app.get("/files/{filename}")
def download_file(
    filename: str,
    session_id: str = Header(..., alias="X-Session-ID")
):
    db = get_db_session()
    file_record = get_file_by_name(session_id, filename, db)
    if file_record is None:
        raise HTTPException(status_code=404, detail="File not found")

    content = file_record[1]
    # If content is string, encode it to bytes
    if isinstance(content, str):
        content = content.encode('utf-8')

    return StreamingResponse(io.BytesIO(content), media_type="application/octet-stream", headers={
        "Content-Disposition": f"attachment; filename={filename}"
    })

@app.delete("/files/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_file(
    file_id: int,
    session_id: str = Header(..., alias="X-Session-ID")
):

    db = get_db_session()

    deleted_count = delete_file_by_id(session_id, file_id, db)

    if deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="File not found"
        )

    return {
        "message": "File deleted successfully."
    }

@app.get("/reports/")
def list_reports(
    session_id: str = Header(..., alias="X-Session-ID")
):

    db = get_db_session()

    reports = get_all_reports(session_id, db)

    return {"reports": reports}

@app.get("/reports/{report_id}")
def download_report(
    report_id: int,
    session_id: str = Header(..., alias="X-Session-ID")
):

    db = get_db_session()

    report = get_report_by_id(session_id, report_id, db)

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    report_name, report_content = report

    return StreamingResponse(
        io.BytesIO(report_content.encode("utf-8")),
        media_type="text/plain",
        headers={
            "Content-Disposition": f'attachment; filename="{report_name}"'
        }
    )

@app.delete("/reports/{report_id}")
def delete_report(
    report_id: int,
    session_id: str = Header(..., alias="X-Session-ID")
):

    db = get_db_session()

    deleted = delete_report_by_id(session_id, report_id, db)

    if deleted == 0:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return {
        "message": "Report deleted successfully."
    }

@app.delete("/reports/")
def delete_all_reports(
    session_id: str = Header(..., alias="X-Session-ID")
):

    db = get_db_session()

    clear_all_reports(session_id, db)

    return {
        "message": "All reports deleted successfully."
    }