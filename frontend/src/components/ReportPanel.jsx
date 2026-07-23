import { useState, useEffect } from "react";
import { FaDownload, FaTrash } from "react-icons/fa";
import api from "../services/api";

function ReportPanel({ refreshTrigger }) {

    const [reports, setReports] = useState([]);

    const [loading, setLoading] = useState(true);

    const [downloadingId, setDownloadingId] = useState(null);

    const loadReports = async () => {

        try {

            setLoading(true);

            const response = await api.get("/reports/");

            const data = response.data;

            setReports(
                data.reports.map(report => ({
                    id: report.id,
                    name: report.report_name,
                    created_at: report.created_at
                }))
            );

        }

        catch (error) {

            console.error(error);

        }

        finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        loadReports();

    }, [refreshTrigger]);

    const downloadReport = async (selectedReport) => {

        try {

            setDownloadingId(selectedReport.id);

            const response = await api.get(

                `/reports/${selectedReport.id}`,

                {

                    responseType: "blob"

                }

            );

            const blob = new Blob(

                [response.data],

                {

                    type: "text/plain"

                }

            );

            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download = selectedReport.name;

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            window.URL.revokeObjectURL(url);

        }

        catch (error) {

            console.error("Download failed:", error);

        }

        finally {

            setDownloadingId(null);

        }

    };

    const deleteReport = async (id, name) => {

        if (!window.confirm(`Delete "${name}"?`)) {

            return;

        }

        try {

            await api.delete(`/reports/${id}`);

            setReports(previous =>
                previous.filter(report => report.id !== id)
            );

        } catch (error) {

            console.error(error);

        }

    };

    const clearAllReports = async () => {

        if (reports.length === 0) return;

        if (!window.confirm("Delete all reports?")) {

            return;

        }

        try {

            await api.delete("/reports/");

            setReports([]);

        } catch (error) {

            console.error(error);

        }

    };

    return (

        <div className="card shadow-sm dashboard-card">

            <div className="card-header bg-info text-white fw-bold">

                Scheduling Report

            </div>

            <div className="card-body">

                {
                    loading ? (

                        <div className="text-center py-5">

                            <div
                                className="spinner-border text-info"
                                role="status"
                            />

                            <p className="mt-3 mb-0">
                                Loading reports...
                            </p>

                        </div>

                    ) : reports.length > 0 ? (

                        <>

                            <div className="d-flex justify-content-center justify-content-sm-end mb-3">

                                <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={clearAllReports}
                                >

                                    <FaTrash className="me-1" />

                                    Clear All

                                </button>

                            </div>

                            <div className="table-responsive">

                                <table className="table table-hover align-middle">

                                    <thead className="table-light">

                                        <tr>

                                            <th>Report File</th>

                                            <th className="text-center">Created</th>

                                            <th className="text-center">Download</th>

                                            <th className="text-center">Delete</th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {reports.map((item) => (

                                            <tr key={item.id}>

                                                <td>

                                                    <div
                                                        className="text-truncate"
                                                        style={{ maxWidth: "280px" }}
                                                        title={item.name}
                                                    >
                                                        📄 {item.name}
                                                    </div>

                                                </td>

                                                <td className="text-center">

                                                    <div>

                                                        {

                                                            new Date(item.created_at).toLocaleDateString(

                                                                "en-IN",

                                                                {

                                                                    day: "2-digit",

                                                                    month: "short",

                                                                    year: "numeric"

                                                                }

                                                            )

                                                        }

                                                    </div>

                                                    <small className="text-muted">

                                                        {

                                                            new Date(item.created_at).toLocaleTimeString(

                                                                "en-IN",

                                                                {

                                                                    hour: "2-digit",

                                                                    minute: "2-digit"

                                                                }

                                                            )

                                                        }

                                                    </small>

                                                </td>

                                                <td className="text-center">

                                                    <button
                                                        className="btn btn-outline-primary btn-sm px-3 py-1"

                                                        disabled={downloadingId === item.id}

                                                        onClick={() => downloadReport(item)}
                                                    >

                                                        {

                                                            downloadingId === item.id ?

                                                            (

                                                                <span
                                                                    className="spinner-border spinner-border-sm"
                                                                    role="status"
                                                                />

                                                            )

                                                            :

                                                            (

                                                                <FaDownload />

                                                            )

                                                        }

                                                    </button>

                                                </td>

                                                <td className="text-center">

                                                    <button
                                                        className="btn btn-outline-danger btn-sm px-3 py-1"
                                                        onClick={() => deleteReport(item.id, item.name)}
                                                    >

                                                        <FaTrash />

                                                    </button>

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        </>

                    ) : (

                        <div className="text-center py-5 text-muted">

                            <div className="fs-1 mb-2">
                                📊
                            </div>

                            <h6>No scheduling reports generated yet</h6>

                            <small>
                                Run a scheduling task to generate reports.
                            </small>

                        </div>

                    )
                }

            </div>

        </div>

    );

}

export default ReportPanel;