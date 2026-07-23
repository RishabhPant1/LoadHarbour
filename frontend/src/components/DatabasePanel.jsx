import { useEffect, useState } from "react";
import { FaDownload, FaTrash } from "react-icons/fa";

import {
    getFiles,
    downloadFile,
    deleteFile
} from "../services/api";

function DatabasePanel({ refreshTrigger }) {

    const [storedFiles, setStoredFiles] = useState([]);

    const [loading, setLoading] = useState(true);

    const loadFiles = async () => {

        try {

            setLoading(true);

            const response = await getFiles();

            setStoredFiles(response.data.files);

        }

        catch (error) {

            console.error(error);

        }

        finally {

            setLoading(false);

        }

    };

    const clearAllFiles = async () => {

        if (storedFiles.length === 0) return;

        if (!window.confirm("Delete all stored files?")) {

            return;

        }

        try {

            for (const file of storedFiles) {

                await deleteFile(file.id);

            }

            loadFiles();

        }

        catch (error) {

            console.error("Clear All Error:", error);

        }

    };

    useEffect(() => {

        loadFiles();

    }, [refreshTrigger]);

    return (

        <div className="card shadow-sm dashboard-card">

            <div className="card-header bg-secondary text-white fw-bold">

                Stored Files (Database)

            </div>

            <div className="card-body">

                {
                    loading ? (

                        <div className="text-center py-5">

                            <div
                                className="spinner-border text-secondary"
                                role="status"
                            />

                            <p className="mt-3 mb-0">
                                Loading files...
                            </p>

                        </div>

                    ) : (

                        <>

                            <div className="d-flex justify-content-center justify-content-sm-end mb-3">

                                <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={clearAllFiles}
                                >

                                    <FaTrash className="me-1" />

                                        Clear All

                                </button>

                            </div>

                            <div className="table-responsive">

                                <table className="table table-hover align-middle">

                                    <thead className="table-light">

                                        <tr>

                                            <th>Filename</th>

                                            <th className="text-center">

                                                Download

                                            </th>

                                            <th className="text-center">

                                                Delete

                                            </th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {
                                            storedFiles.length === 0 ? (

                                                <tr>

                                                    <td
                                                        colSpan="3"
                                                        className="text-center py-5 text-muted"
                                                    >

                                                        <div className="fs-1 mb-2">
                                                            📂
                                                        </div>

                                                        <h6>No files stored yet</h6>

                                                    </td>

                                                </tr>

                                            ) : (

                                                    storedFiles.map((file) => (

                                                        <tr key={file.id}>

                                                            <td>

                                                                <div
                                                                    className="text-truncate"
                                                                    style={{
                                                                        maxWidth: "280px"
                                                                    }}
                                                                    title={file.filename}
                                                                >
                                                                    📄 {file.filename}
                                                                </div>

                                                            </td>

                                                            <td className="text-center">

                                                                <button
                                                                    className="btn btn-outline-primary btn-sm px-3"
                                                                    onClick={async () => {

                                                                        const response = await downloadFile(file.filename);

                                                                        const url = window.URL.createObjectURL(
                                                                            new Blob([response.data])
                                                                        );

                                                                        const link = document.createElement("a");

                                                                        link.href = url;

                                                                        link.download = file.filename;

                                                                        link.click();

                                                                    }}
                                                                >

                                                                    <FaDownload />

                                                                </button>

                                                            </td>

                                                            <td className="text-center">

                                                            <button
                                                                className="btn btn-outline-danger btn-sm px-3"
                                                                onClick={async () => {

                                                                    if (!window.confirm(`Delete "${file.filename}"?`)) {

                                                                        return;

                                                                    }

                                                                    await deleteFile(file.id);

                                                                    loadFiles();

                                                                }}
                                                            >

                                                                <FaTrash />

                                                            </button>

                                                        </td>

                                                    </tr>

                                                ))

                                            )   
                                        }

                                    </tbody>

                                </table>

                            </div>  

                        </>

                    )

                }

            </div>

        </div>

    );

}

export default DatabasePanel;