const Landing = ({ onLogin, onRegister }) => {
  return (
    <section className="landing-shell rounded-3xl p-8 shadow-xl shadow-clay/20">
      <div className="landing-grid">
        <div className="landing-hero space-y-6">
          <div className="landing-chip">Built for real life money</div>
          <h2 className="font-display text-4xl md:text-5xl">
            Your money, staged like a control room.
          </h2>
          <p className="text-base text-dusk">
            Track income, expenses, and EMIs with a setup that feels intentional. Stay ahead of
            bills, keep your budgets clean, and make every month predictable.
          </p>
          <div className="landing-actions">
            <button
              onClick={onRegister}
              className="rounded-full bg-ink px-6 py-3 text-xs uppercase tracking-[0.2em] text-sand"
            >
              Start free
            </button>
            <button
              onClick={onLogin}
              className="rounded-full border border-ink px-6 py-3 text-xs uppercase tracking-[0.2em]"
            >
              I have an account
            </button>
          </div>
          <div className="landing-chips">
            {[
              "Income + expense flow",
              "Auto budget alerts",
              "Receipt vault",
              "PDF + Excel exports"
            ].map((text) => (
              <span key={text} className="landing-pill">
                {text}
              </span>
            ))}
          </div>
        </div>

        <div className="landing-orbit">
          <div className="landing-card">
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Total balance</p>
            <p className="mt-3 font-display text-3xl">Rs 74,920</p>
            <p className="text-sm text-dusk">Updated 2 min ago</p>
          </div>
          <div className="landing-card">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.2em] text-dusk">Spending pace</p>
              <span className="text-xs text-dusk">63%</span>
            </div>
            <div className="landing-meter">
              <div className="landing-meter-fill" style={{ width: "63%" }}></div>
            </div>
            <p className="text-sm text-dusk">Monthly budget usage</p>
          </div>
          <div className="landing-card">
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Upcoming EMI</p>
            <p className="mt-2 font-display text-2xl">Home Loan</p>
            <p className="text-sm text-dusk">Due in 5 days</p>
          </div>
          <div className="landing-card">
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">Receipts</p>
            <p className="mt-2 text-sm text-ink">12 uploads saved</p>
            <p className="text-xs text-dusk">Fast fetch, zero clutter</p>
          </div>
        </div>
      </div>

      <div className="landing-strip">
        {[
          { title: "Laser summaries", text: "Monthly reports you can hand to anyone." },
          { title: "EMI radar", text: "Overdue and upcoming in one glance." },
          { title: "Smart budgets", text: "Carry forward + suggestions baked in." }
        ].map((item) => (
          <div key={item.title} className="landing-card">
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">{item.title}</p>
            <p className="mt-2 text-sm text-ink">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Landing;
