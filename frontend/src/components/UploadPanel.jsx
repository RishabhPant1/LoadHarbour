import { useRef, useState } from "react";
import { FaTrash } from "react-icons/fa";
import {
    PRIORITY,
    PRIORITY_OPTIONS
} from "../constants/priority";
import { STATUS } from "../constants/status";
import api from "../services/api";

function UploadPanel({

    selectedFiles,

    setSelectedFiles,

    onSchedulingComplete

}) {

    const fileInputRef = useRef(null);

    const [isDragging, setIsDragging] = useState(false);

    const [isUploading, setIsUploading] = useState(false);

    const resetDashboard = () => {

        onSchedulingComplete(previous => ({

            ...previous,

            console: "",

            summary: null

        }));

    };

    const processFiles = (files) => {

        const formattedFiles = Array.from(files).map(file => ({
            id: crypto.randomUUID(),
            file,
            priority: PRIORITY.MEDIUM,
            status: STATUS.WAITING
        }));

        setSelectedFiles(previousFiles => {

            const existingNames = new Set(
                previousFiles.map(item => item.file.name)
            );

            const uniqueFiles = formattedFiles.filter(
                item => !existingNames.has(item.file.name)
            );

            return [...previousFiles, ...uniqueFiles];

        });

    };

    const handleFileSelection = (event) => {

        processFiles(event.target.files);

    };

    const handleDragOver = (event) => {

        event.preventDefault();
        setIsDragging(true);

    };

    const handleDragLeave = (event) => {

        event.preventDefault();
        setIsDragging(false);

    };

    const handleDrop = (event) => {

        event.preventDefault();

        setIsDragging(false);

        processFiles(event.dataTransfer.files);

    };

    const removeFile = (indexToRemove) => {

        setSelectedFiles(previousFiles =>
            previousFiles.filter(
                (_, index) => index !== indexToRemove
            )
        );

        resetDashboard();

    };

    const updatePriority = (indexToUpdate, newPriority) => {

        setSelectedFiles(previousFiles =>
            previousFiles.map((item, index) => {

                if (index === indexToUpdate) {

                    return {
                        ...item,
                        priority: Number(newPriority)
                    };

                }

                return item;

            })
        );

        resetDashboard();

    };

    const startScheduling = async () => {

        const formData = new FormData();

            selectedFiles.forEach((item) => {

                formData.append("files", item.file);

                formData.append("priorities", item.priority);

            });

            try {

                setIsUploading(true);

                const response = await api.post(
                    "/upload/",
                    formData
            );

                console.log(response.data);

                onSchedulingComplete({

                    console: response.data.console,

                    summary: response.data.summary,

                    refreshReports: Date.now(),

                    refreshDatabase: Date.now()

                });

                setIsUploading(false);

            }

            catch (error) {

                console.error("Upload Error:", error);

                if (error.response) {

                    console.log("Status:", error.response.status);
                    console.log("Data:", error.response.data);

                    alert(
                        `Upload failed\n\nStatus: ${error.response.status}\n\n${JSON.stringify(error.response.data)}`
                    );

                }

                else if (error.request) {

                    alert("Backend server is not responding.");

                }

                else {

                    alert(error.message);

                }

                setIsUploading(false);

            } finally {

                setIsUploading(false);

            }

    };

    return (

        <div className="card shadow-sm dashboard-card">

            <div className="card-header bg-primary text-white fw-bold">

                Upload Files

            </div>

            <div className="card-body position-relative">

                {
                    isUploading && (
                        <div className="upload-overlay">

                            <div className="text-center">

                                <div
                                    className="spinner-border text-primary mb-3"
                                    role="status"
                                />

                                <h5>
                                    Scheduling Files...
                                </h5>

                                <small className="text-muted">
                                    Please wait...
                                </small>

                            </div>

                        </div>
                    )
                }

                <div
                    className={`upload-drop-zone mb-3 ${isDragging ? "dragging" : ""}`}
                    onClick={() => fileInputRef.current.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >

                    <div className="fs-1 mb-2">
                        📂
                    </div>

                    <h5 className="mb-2">
                        Drag & Drop Files
                    </h5>

                    <p className="text-muted mb-3">
                        or click here to browse
                    </p>

                    <button
                        type="button"
                        className="btn btn-primary"
                        disabled={isUploading}
                    >   
                        Select Files
                    </button>

                </div>

                <input
                    type="file"
                    multiple
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileSelection}
                />

                <hr />

                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-2">

                    <h6 className="fw-bold mb-0">

                        Selected Files

                    </h6>

                    {

                        selectedFiles.length > 0 && (

                            <button

                                className="btn btn-outline-danger btn-sm"

                                onClick={() => {

                                    setSelectedFiles([]);

                                    resetDashboard();

                                }}

                            >

                                <FaTrash className="me-1" />

                                    Clear All

                            </button>

                        )

                    }

                </div>


                {
                    selectedFiles.length === 0 ?

                    (
                        <p className="text-muted">
                            No files selected.
                        </p>
                    )

                    :

                    (
                         <div
                            style={{
                                maxHeight: "350px",
                                overflowY: "auto"
                            }}
                        >
                        
                            <ul className="list-group">

                                {
                                    selectedFiles.map((item, index) => (

                                        <li
                                            key={index}
                                            className="list-group-item d-flex flex-column flex-sm-row align-items-start align-items-sm-center"
                                        >

                                            <div style={{ flex: 1 }}>

                                                <div
                                                    className="text-truncate fw-semibold"
                                                    style={{
                                                        maxWidth: "100%",
                                                        wordBreak: "break-word"
                                                    }}
                                                >
                                                    📄 {item.file.name}
                                                </div>

                                                <select
                                                    className="form-select form-select-sm mt-2 w-100"
                                                    value={item.priority}
                                                    onChange={(e) =>
                                                        updatePriority(index, e.target.value)
                                                    }
                                                >

                                                    {
                                                        PRIORITY_OPTIONS.map((option) => (

                                                            <option
                                                                key={option.value}
                                                                value={option.value}
                                                            >
                                                                {option.label}
                                                            </option>

                                                        ))
                                                    }

                                                </select>

                                            </div>

                                            <button
                                                className="btn btn-outline-danger btn-sm mt-3 mt-sm-0 ms-sm-3"
                                                onClick={() => removeFile(index)}
                                            >
                                                <FaTrash />
                                            </button>

                                        </li>

                                    ))
                                }

                            </ul>
                        </div>
                    )

                }

                <hr />

                <button
                    className="btn btn-success w-100 fw-bold py-2"
                    disabled={
                        selectedFiles.length === 0 ||
                        isUploading
                    }
                    onClick={startScheduling}
                >
                    {
                        isUploading ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm me-2"
                                    role="status"
                                />
                                Scheduling...
                            </>
                        ) : (
                            <>
                                ▶ START SCHEDULING
                            </>
                        )
                    }
                </button>

            </div>

        </div>

    );

}

export default UploadPanel;