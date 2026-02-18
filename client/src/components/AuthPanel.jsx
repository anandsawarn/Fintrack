import { useState } from "react";

const AuthPanel = ({ onAuth, loading, mode, onModeChange }) => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (mode === "login") {
      onAuth("/auth/login", { email: form.email, password: form.password });
    } else {
      onAuth("/auth/register", form);
    }
  };

  return (
    <section className="mt-10 rounded-3xl bg-white/80 p-6 shadow-xl shadow-clay/20">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">{mode === "login" ? "Welcome back" : "Create account"}</h2>
        <button
          onClick={() => onModeChange(mode === "login" ? "register" : "login")}
          className="text-xs uppercase tracking-[0.2em] text-dusk"
        >
          {mode === "login" ? "Need an account?" : "Have an account?"}
        </button>
      </div>
      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        {mode === "register" && (
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Name"
            className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
          />
        )}
        <input
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          placeholder="Email"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
        />
        <input
          type="password"
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
          placeholder="Password"
          className="w-full rounded-2xl border border-dusk/30 px-4 py-3"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-2xl bg-ink px-6 py-3 text-sm uppercase tracking-[0.2em] text-sand disabled:opacity-60"
        >
          {loading ? "Please wait" : mode === "login" ? "Login" : "Create"}
        </button>
      </form>
    </section>
  );
};

export default AuthPanel;
