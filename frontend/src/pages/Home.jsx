import { useEffect, useState } from "react";
import "../styles/theme.css";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import UploadPanel from "../components/UploadPanel";
import SchedulerConsole from "../components/SchedulerConsole";
import ReportPanel from "../components/ReportPanel";
import DatabasePanel from "../components/DatabasePanel";
import BatchSummary from "../components/BatchSummary";

function Home() {

    const [theme, setTheme] = useState(() => {

        return localStorage.getItem("theme") || "light";

    });

    const [collapsed, setCollapsed] = useState(false);

    const [activePage, setActivePage] = useState("dashboard");

    const [dashboardData, setDashboardData] = useState({

        console: "",

        summary: null,

        refreshReports: 0,

        refreshDatabase: 0

    });

    const [selectedFiles, setSelectedFiles] = useState([]);

    useEffect(() => {

        localStorage.setItem("theme", theme);

    }, [theme]);

   // useEffect(() => {

      //  localStorage.setItem("activePage", activePage);

    //}, [activePage]);

    return (

        <div className={`${theme}-theme`}>

            <div className="container-fluid py-3">

                <Navbar
                    theme={theme}
                    setTheme={setTheme}
                />

                <div className="d-flex flex-column flex-lg-row mt-3">

                    <Sidebar

                        collapsed={collapsed}

                        setCollapsed={setCollapsed}

                        activePage={activePage}

                        setActivePage={setActivePage}

                    />

                    <div className="flex-grow-1 ps-lg-4 pt-3 pt-lg-0">

                        {

                            activePage === "dashboard" && (

                                <>

                                    <div className="row g-4 mt-4">

                                        <div className="col-12 col-lg-4 mb-4 mb-lg-0">

                                            <UploadPanel
                                                selectedFiles={selectedFiles}
                                                setSelectedFiles={setSelectedFiles}
                                                onSchedulingComplete={setDashboardData}
                                            />

                                        </div>

                                        <div className="col-12 col-lg-8">

                                            <SchedulerConsole
                                                consoleText={dashboardData.console}
                                                theme={theme}
                                                onClearConsole={() =>
                                                    setDashboardData(previous => ({
                                                        ...previous,
                                                        console: ""
                                                    }))
                                                }
                                            />

                                        </div>

                                    </div>

                                    <div className="mt-4">

                                        <BatchSummary
                                            summary={dashboardData.summary}
                                        />

                                    </div>

                                </>

                            )

                        }

                        {

                            activePage === "reports" && (

                                <ReportPanel
                                    refreshTrigger={dashboardData.refreshReports}
                                />

                            )

                        }

                        {
                            activePage === "database" && (
                                <DatabasePanel
                                    refreshTrigger={dashboardData.refreshDatabase}
                                    theme={theme}
                                />
                            )
                        }

                    </div>

                </div>

            </div>

        </div>

    );

}

export default Home;