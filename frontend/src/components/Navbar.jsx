function Navbar({ theme, setTheme }) {
  return (

    <div className="card shadow border-0 navbar-card">

      <div className="card-body d-flex justify-content-between align-items-center">

        <div>

          <h2 className="brand-title mb-1">

            LOAD HARBOUR

          </h2>

          <p className="text-muted mb-0">

            A Stable & Efficient File Processing Hub

          </p>

        </div>

        <button
          className={
            theme === "dark"
            ? "btn btn-light"
            : "btn btn-dark"
          }
          onClick={() =>
            setTheme(
              theme === "light"
              ? "dark"
              : "light"
            )
          }
        >

          {

            theme === "light"

            ? "🌙 Dark Mode"

            : "☀️ Light Mode"

          }

        </button>

      </div>

    </div>

  );
}

export default Navbar;