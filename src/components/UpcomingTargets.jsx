import { dateText } from "../data.js";
import React from "react";

export default function UpcomingTargets({ goals, onView }) {
  const upcoming = goals
    .filter((g) => g.status !== "Completed" && g.targetDate)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
    .slice(0, 5);

  return (
    <section className="card">
      <h2>Upcoming target dates</h2>

      {upcoming.map((g) => (
        <button
          className="row-button"
          key={g.id}
          onClick={() => onView(g.id)}
        >
          <b>{g.title}</b>
          <span>{dateText(g.targetDate)}</span>
        </button>
      ))}

      {!upcoming.length && (
        <p className="muted">No upcoming targets.</p>
      )}
    </section>
  );
}