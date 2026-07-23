import threading
import time
import os
from queue import PriorityQueue
from core.processor import process_file
from core.report import generate_report
from core.storage import save_report_to_db

def print_banner(title):
    print("\n" + "=" * 60)
    print(title)
    print("=" * 60)

workers = [
    {
        "id": 1,
        "semaphore": threading.Semaphore(1),
        "load": 0
    },
    {
        "id": 2,
        "semaphore": threading.Semaphore(1),
        "load": 0
    },
    {
        "id": 3,
        "semaphore": threading.Semaphore(1),
        "load": 0
    }
]

def select_worker(
    job,
    candidate_workers,
    priority_counter,
    batch_info
):
    """
    Implements the locked LoadHarbour scheduling policy.
    Returns:
        worker
        worker_allocator
        selection_reason
    """

    global rr_index

    priority = job["priority"]

    # -----------------------------
    # HIGH PRIORITY
    # -----------------------------
    if priority == 1:

        priority_counter[1] += 1
        position = priority_counter[1]

        # -----------------------------
        # Single High
        # -----------------------------
        if batch_info["high"] == 1:

            return (
                candidate_workers[0],
                "Priority Preference",
                "Single High Priority file."
            )

        # -----------------------------
        # Multiple High
        # -----------------------------
        if position == 1:

            return (
                candidate_workers[0],
                "Priority Preference",
                "First High Priority file."
            )

        elif position == 2:

            return (
                candidate_workers[0],
                "Least Loaded",
                "Second High Priority file."
            )

        candidate_workers.sort(key=lambda w: w["id"])

        worker = candidate_workers[
            rr_index % len(candidate_workers)
        ]

        rr_index += 1

        return (
            worker,
            "Round Robin",
            "Remaining High Priority files."
        )

    # -----------------------------
    # MEDIUM PRIORITY
    # -----------------------------
    elif priority == 2:

        priority_counter[2] += 1
        position = priority_counter[2]

        # Single Medium
        if batch_info["medium"] == 1:

            return (
                candidate_workers[0],
                "Least Loaded",
                "Single Medium Priority file."
            )

        # Multiple Medium
        if position == 1:

            return (
                candidate_workers[0],
                "Least Loaded",
                "First Medium Priority file."
            )

        candidate_workers.sort(key=lambda w: w["id"])

        worker = candidate_workers[
            rr_index % len(candidate_workers)
        ]

        rr_index += 1

        return (
            worker,
            "Round Robin",
            "Remaining Medium Priority files."
        )

    # -----------------------------
    # LOW PRIORITY
    # -----------------------------
    else:

        priority_counter[3] += 1
        position = priority_counter[3]

        # Single Low
        if batch_info["low"] == 1:

            candidate_workers.sort(key=lambda w: w["id"])

            worker = candidate_workers[
                rr_index % len(candidate_workers)
            ]

            rr_index += 1

            return (
                worker,
                "Round Robin",
                "Single Low Priority file."
            )

        # Multiple Low
        if position == 1:

            return (
                candidate_workers[0],
                "Least Loaded",
                "First Low Priority file."
            )

        candidate_workers.sort(key=lambda w: w["id"])

        worker = candidate_workers[
            rr_index % len(candidate_workers)
        ]

        rr_index += 1

        return (
            worker,
            "Round Robin",
            "Remaining Low Priority files."
        )

# Round Robin pointer
rr_index = 0

# Basic Round Robin Scheduler
def schedule_files(queue):
    batch_start = time.perf_counter()
    console_log = []

    def log(message=""):
        console_log.append(message)

    print_banner("LOAD HARBOUR - SMART SCHEDULER")
    log("=" * 60)
    log("LOAD HARBOUR - SMART SCHEDULER")
    log("=" * 60)
    log()

    log(f"[INFO] Batch Started")
    log(f"[INFO] Jobs Received : {len(queue)}")
    log(f"[INFO] Worker Nodes : {len(workers)}")
    log()

    log("[INFO] Creating Priority Queue...")

    print(f"Jobs Received        : {len(queue)}")
    print(f"Worker Nodes         : {len(workers)}")
    
    print("-" * 60)
    print("Dispatching Jobs...\n")

    completed_jobs = []
    priority_queue = PriorityQueue()

    # ---------------------------------
    # Batch Information
    # ---------------------------------

    priority_counter = {
        1: 0,
        2: 0,
        3: 0
    }

    batch_info = {
        "high": 0,
        "medium": 0,
        "low": 0
    }

    # Execution order (Locked)
    execution_order = 1


    for job in queue:

        if job["priority"] == 1:
            batch_info["high"] += 1

        elif job["priority"] == 2:
            batch_info["medium"] += 1

        else:
            batch_info["low"] += 1

        priority_queue.put(
            (
                job["priority"],
                job["arrival_order"],
                job
            )
        )

    queue.clear()
    log("[SUCCESS] Priority Queue Ready")
    log()

    threads = []

    while not priority_queue.empty():
        _, _, job = priority_queue.get()

        job["execution_order"] = execution_order

        execution_order += 1

        filename = job["filename"]
        session_id = job["session_id"]
        priority_names = {
            1: "HIGH",
            2: "MEDIUM",
            3: "LOW"
        }

        priority = priority_names[job["priority"]]
        content = job["content"]
        db = job["db"]

        # ---------------------------------
        # Least Loaded Worker Search
        # ---------------------------------

        minimum_load = min(
            worker["load"]
            for worker in workers
        )

        candidate_workers = [

            worker

            for worker in workers

            if worker["load"] == minimum_load

        ]

        # ---------------------------------
        # Locked Policy Engine
        # ---------------------------------

        worker, worker_allocator, selection_reason = select_worker(

            job,

            candidate_workers,

            priority_counter,

            batch_info

        )

        worker_id = worker["id"]

        # ---------------------------------
        # Live Scheduler Console
        # ---------------------------------

        log("-" * 60)

        log(f"[{priority}] {filename}")

        log("")

        log("Job Selection")
        log("→ Priority Scheduling")

        log("")

        log("Worker Search")
        log("→ Least Loaded Search")

        log("")

        log("Worker Allocation")
        log(f"→ {worker_allocator}")

        log("")

        log("Reason")
        log(f"→ {selection_reason}")

        log("")

        log("Assigned Worker")
        log(f"→ Worker-{worker_id}")

        log("")

        log("Thread")
        log("→ Started")

        log()

        # -----------------------------
        # Job Selection (Always Priority Queue)
        # -----------------------------

        job_scheduler = "Priority Scheduling"

        # -----------------------------
        # Worker Selection
        # -----------------------------

        

        MAX_NAME_LENGTH = 35

        display_name = (
            filename[:MAX_NAME_LENGTH - 3] + "..."
            if len(filename) > MAX_NAME_LENGTH
            else filename
        ) 

        print(
            f"[Dispatch] [{priority:^6}] "
            f"{display_name:<35} -> Worker-{worker_id}"
        )

        job["job_scheduler"] = "Priority Scheduling"

        job["worker_allocator"] = worker_allocator

        job["selection_reason"] = selection_reason

        job["execution_order"] = job.get(
            "execution_order",
            job["arrival_order"]
        )

        job["assigned_worker"] = worker_id

        job["worker_id"] = worker_id   

        completed_jobs.append(job)

        thread = threading.Thread(
            target=process_file,
            args=(job, worker)
        )

        thread.start()
        threads.append(thread)

        time.sleep(0.1)
    print("\n" + "-" * 60)
    print("All jobs have been dispatched to worker nodes.")
    print("Waiting for workers to finish...")
    print("-" * 60)

    log("-" * 60)
    log("[INFO] All jobs have been dispatched.")
    log("[INFO] Waiting for worker nodes to finish...")
    log()

    for thread in threads:
        thread.join()

    for job in completed_jobs:

        log(
            f"[SUCCESS] Worker-{job['assigned_worker']} completed {job['filename']}"
        )

    log()

    report_text = generate_report(completed_jobs)

    report_name = f"LoadHarbour_Report_{int(time.time())}.txt"

    save_report_to_db(
        session_id,
        report_name,
        report_text,
        db
    )

    print("\n" + "=" * 60)
    print("BATCH SUMMARY")
    print("=" * 60)

    print(f"Jobs Received      : {len(completed_jobs)}")
    print(f"Jobs Completed     : {len(completed_jobs)}")
    print(f"Worker Nodes       : {len(workers)}")
    
    batch_time = time.perf_counter() - batch_start

    log("=" * 60)
    log("BATCH COMPLETED")
    log("=" * 60)
    log(f"Jobs Received : {len(completed_jobs)}")
    log(f"Jobs Completed : {len(completed_jobs)}")
    log(f"Worker Nodes : {len(workers)}")
    log(f"Batch Time : {batch_time:.2f} sec")
    log("=" * 60)

    print(f"Batch Time         : {batch_time:.2f} sec")

    print("\nReport Generated : Ready for Download")

    print("=" * 60)

    return {

        "console": "\n".join(console_log),

        "summary": {

            "jobsReceived": len(completed_jobs),

            "jobsCompleted": len(
                [
                    job
                    for job in completed_jobs
                    if job["status"] == "Completed"
                ]
            ),

            "workerNodes": len(workers),

            "batchTime": f"{batch_time:.2f} sec"

        },

        "report": report_text

    }