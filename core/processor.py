import time
import threading
from core.storage import save_file_to_db
from core.logger import log_event  # ← added

MAX_RETRIES = 3
RETRY_DELAY = 2  # seconds

def process_file(job, worker):
    filename = job["filename"]
    content = job["content"]
    db = job["db"]
    session_id = job["session_id"]
    worker_id = worker["id"]

    # Update job status
    job["status"] = "Running"
    job["assigned_worker"] = worker_id
    job["start_time"] = time.perf_counter()

    with worker["semaphore"]:
        worker["load"] += 1
        start_time = time.perf_counter()
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                print(f"[Worker-{worker_id}] Processing {filename} (Attempt {attempt})")
                time.sleep(2)  # Simulate I/O delay
                save_file_to_db(session_id, filename, content, db)
                elapsed = time.perf_counter() - start_time

                job["finish_time"] = time.perf_counter()
                job["processing_time"] = elapsed
                job["status"] = "Completed"

                print(
                    f"[Worker-{worker_id}] Completed {filename} "
                    f"({elapsed:.2f} sec)"
                )
                worker["load"] -= 1
                log_event(operation="UPLOAD", filename=filename, status="SUCCESS")  # ← added log
                break  # ✅ Success: exit loop
            except Exception as e:
                print(f"[Error] {filename} failed on attempt {attempt}: {e}")
                if attempt < MAX_RETRIES:
                    print(f"[Retrying] {filename} in {RETRY_DELAY} seconds...")
                    time.sleep(RETRY_DELAY)
                else:
                    print(f"[Failed Permanently] {filename} after {MAX_RETRIES} attempts.")
                    job["status"] = "Failed"
                    worker["load"] -= 1
                    log_event(operation="UPLOAD", filename=filename, status="FAILURE", error=str(e))  # ← added log
