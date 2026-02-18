import { useState } from "react";

const Navbar = ({ isAuthed, view, onNavigate, onLogout, user, authMode, onAuthModeChange }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const items = [
    { key: "dashboard", label: "Dashboard" },
    { key: "income", label: "Income" },
    { key: "expenses", label: "Expenses" },
    { key: "budgets", label: "Budgets" },
    { key: "emis", label: "EMIs" },
    { key: "reports", label: "History" }
  ];

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm uppercase tracking-[0.2em] text-dusk">Expense Tracker</p>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl">Keep every rupee in view.</h1>
        {user && <p className="mt-2 text-sm text-dusk">Hi {user.name}</p>}
      </div>

      <div className="flex items-center gap-3">
        {isAuthed && (
          <>
            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-2 rounded-full border border-dusk/20 bg-white/70 p-1 text-xs uppercase tracking-[0.2em]">
              {items.map((item) => (
                <button
                  key={item.key}
                  onClick={() => onNavigate(item.key)}
                  className={`rounded-full px-4 py-2 transition ${view === item.key ? "bg-ink text-sand" : "text-dusk"}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Mobile toggle */}
            <button
              onClick={() => setMenuOpen((s) => !s)}
              className="md:hidden rounded-full border border-dusk/20 bg-white/70 px-3 py-2"
              aria-expanded={menuOpen}
              aria-label="Toggle menu"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </>
        )}

        {isAuthed ? (
          <button
            onClick={onLogout}
            className="rounded-full border border-ink px-5 py-2 text-sm uppercase tracking-wide"
          >
            Logout
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onAuthModeChange("login")}
              className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.2em] ${authMode === "login" ? "border-ink text-ink" : "border-dusk/40 text-dusk"}`}
            >
              Login
            </button>
            <button
              onClick={() => onAuthModeChange("register")}
              className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] ${authMode === "register" ? "bg-ink text-sand" : "bg-white/70 text-dusk"}`}
            >
              Get Started
            </button>
          </div>
        )}
      </div>

      {/* Mobile menu panel */}
      {isAuthed && menuOpen && (
        <nav className="mt-3 flex flex-col gap-2 md:hidden">
          {items.map((item) => (
            <button
              key={item.key}
              onClick={() => { onNavigate(item.key); setMenuOpen(false); }}
              className={`w-full rounded-lg px-4 py-2 text-left ${view === item.key ? "bg-ink text-sand" : "bg-white/90 text-dusk"}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
