import React from "react";

function Pill({ status }) {
  return (
    <span className={"pill " + status.replace(" ", "-").toLowerCase()}>
      {status}
    </span>
  );
}

export default function RecentActivity({ activity }) {
  return (
    <section className="card">
      <h2>Recent status changes</h2>

      {activity.slice(0, 5).map((h) => (
        <div className="activity" key={h.id}>
          <b>{h.title}</b>

          <div>
            <Pill status={h.from} /> → <Pill status={h.to} />
          </div>

          <p>
            “{h.note}” · {new Date(h.at).toLocaleString()}
          </p>
        </div>
      ))}

      {!activity.length && (
        <p className="muted">Status changes will appear here.</p>
      )}
    </section>
  );
}