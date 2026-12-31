import { progress } from "../data.js";
import React from "react";

function Pill({ status }) {
  return (
    <span className={"pill " + status.replace(" ", "-").toLowerCase()}>
      {status}
    </span>
  );
}

export default function ResolutionOverview({ goals, checkins }) {
  return (
    <section className="card">
      <h2>Resolution Overview</h2>

      <div className="resolution-table">
        <div className="resolution-header">
          <span>Resolution</span>
          <span>Progress</span>
          <span>Status</span>
          <span className="flagged-month">Flagged in</span>
        </div>

        {goals.length === 0 ? (
          <p className="muted">No resolutions added yet.</p>
        ) : (
          goals
            .slice()
            .sort((a, b) => progress(b) - progress(a))
            .map((g) => (
              <div className="resolution-row" key={g.id}>
                <span>{g.title}</span>

                <strong>{progress(g)}%</strong>

                <div className="resolution-status">
                  <Pill status={g.status} />
                </div>

                 <span className="flagged-month">
                  {checkins
                    .filter((c) => (c.attentionIds || []).includes(g.id))
                    .sort((a, b) => a.month - b.month)
                    .map((c) =>
                      new Date(2026, c.month).toLocaleString("en-GB", {
                       month: "short",
                   })
                  )
                   .join(", ") || "—"}
                </span>
              </div>
            ))
        )}
      </div>
    </section>
  );
}