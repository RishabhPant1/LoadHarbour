import { useEffect, useRef, useState } from "react";

function SchedulerConsole({ consoleText, onClearConsole, theme }) {

    const terminalRef = useRef(null);

    const [autoScroll, setAutoScroll] = useState(true);

    useEffect(() => {

        if (autoScroll && terminalRef.current) {

            terminalRef.current.scrollTop =
                terminalRef.current.scrollHeight;

        }

    }, [consoleText, autoScroll]);

    return (

        <div className="card shadow-sm dashboard-card">

            <div
                className="card-header text-white"
                style={{
                    backgroundColor:
                        theme === "dark"
                            ? "#0d6efd"
                            : "#198754"
                }}
            >

                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">

                    <span className="fw-bold">

                        Live Scheduler Console

                    </span>

                    <div className="d-flex gap-2">

                        <button
                            className={`btn btn-sm ${
                                autoScroll
                                ? "btn-light"
                                : "btn-outline-light"
                            }`}
                            onClick={() => setAutoScroll(!autoScroll)}
                        >
                            {autoScroll ? "Auto Scroll: ON" : "Auto Scroll: OFF"}
                        </button>

                        <button
                            className="btn btn-light btn-sm"
                            onClick={onClearConsole}
                        >
                            Clear
                        </button>

                    </div>

                </div>

            </div>

            <div

                ref={terminalRef}

                className="card-body console-terminal"

                style={{
                    fontFamily: "Consolas, 'Courier New', monospace",
                    fontSize: "15px",
                    lineHeight: "1.9",
                    whiteSpace: "pre-wrap",
                    overflowY: "auto",
                    maxHeight: "600px",

                    backgroundColor:
                        theme === "dark"
                            ? "#0d1117"
                            : "#ffffff",

                    color:
                        theme === "dark"
                            ? "#58a6ff"
                            : "#157347",

                    border:
                        theme === "dark"
                            ? "1px solid #30363d"
                            : "1px solid #dee2e6",

                    borderRadius: "8px",

                    padding: "22px"
                }}

            >

                {

                    consoleText ||

`============================================================
           LOAD HARBOUR - SMART SCHEDULER
============================================================

✓ Scheduler initialized.

Waiting for scheduling request...

Click "START SCHEDULING" to begin.
`

                }

            </div>

        </div>

    );

}

export default SchedulerConsole;