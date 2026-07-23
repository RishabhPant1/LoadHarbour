import {
    FaBars,
    FaHome,
    FaFileAlt,
    FaDatabase
} from "react-icons/fa";

function Sidebar({
    collapsed,
    setCollapsed,
    activePage,
    setActivePage
}) {

    const menuItems = [

        {
            id: "dashboard",
            label: "Dashboard",
            icon: <FaHome />
        },

        {
            id: "reports",
            label: "Reports",
            icon: <FaFileAlt />
        },

        {
            id: "database",
            label: "Database",
            icon: <FaDatabase />
        }

    ];

    return (

        <div
            className={`sidebar ${
                collapsed ? "collapsed" : ""
            }`}
        >

            <button
                className="sidebar-toggle"
                onClick={() =>
                    setCollapsed(!collapsed)
                }
            >

                <FaBars />

            </button>

            <hr />

            {

                menuItems.map((item) => (

                    <button

                        key={item.id}

                        className={`sidebar-item ${
                            activePage === item.id
                                ? "active"
                                : ""
                        }`}

                        onClick={() =>
                            setActivePage(item.id)
                        }

                    >

                        <span className="sidebar-icon">

                            {item.icon}

                        </span>

                        {

                            !collapsed && (

                                <span>

                                    {item.label}

                                </span>

                            )

                        }

                    </button>

                ))

            }

        </div>

    );

}

export default Sidebar;