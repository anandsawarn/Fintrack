const BudgetAlerts = ({ alerts }) => {
  if (!alerts.length) {
    return <p className="mt-4 text-sm text-dusk">No alerts yet.</p>;
  }

  return (
    <div className="mt-4 space-y-3">
      {alerts.map((alert) => (
        <div key={alert.category} className="rounded-2xl bg-sand px-4 py-3">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.2em] text-dusk">{alert.category}</p>
            <span className="text-xs text-dusk">{alert.usagePercent.toFixed(0)}%</span>
          </div>
          <p className="mt-2 text-sm">
            Spent ₹{alert.spent.toFixed(2)} / ₹{alert.effectiveLimit.toFixed(2)}
          </p>
          {alert.alertLevel !== "ok" && (
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-red-500">
              Alert {alert.alertLevel}%
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default BudgetAlerts;
