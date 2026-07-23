function BatchSummary({ summary }) {

    if (!summary) {

        summary = {

            jobsReceived: 0,

            jobsCompleted: 0,

            workerNodes: 3,

            batchTime: "--"

        };

    }

    return (

        <div className="card shadow-sm dashboard-card">

            <div className="card-header bg-success text-white fw-bold">

                Batch Summary

            </div>

            <div className="card-body">

                <div className="row text-center">

                    <div className="col-md-3">

                        <h6 className="text-muted">
                            Jobs Received
                        </h6>

                        <h3>{summary.jobsReceived}</h3>

                    </div>

                    <div className="col-md-3">

                        <h6 className="text-muted">
                            Jobs Completed
                        </h6>

                        <h3>{summary.jobsCompleted}</h3>

                    </div>

                    <div className="col-md-3">

                        <h6 className="text-muted">
                            Worker Nodes
                        </h6>

                        <h3>{summary.workerNodes}</h3>

                    </div>

                    <div className="col-md-3">

                        <h6 className="text-muted">
                            Batch Time
                        </h6>

                        <h3>{summary.batchTime}</h3>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default BatchSummary;