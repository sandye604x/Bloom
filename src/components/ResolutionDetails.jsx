import React from "react";

import { progress, dateText } from "../data.js";

function Pill({ status }) {
  return (
    <span className={"pill " + status.replace(" ", "-").toLowerCase()}>
      {status}
    </span>
  );
}

export default function ResolutionDetails({ goal, onClose, onEdit }) {
  if (!goal) return null;

  return (
    <>
      <h2>{goal.title}</h2>
      <Pill status={goal.status} />

      <div className="detail-grid">
        <div>
          <small>Category</small>
          <b>{goal.category}</b>
        </div>

        <div>
          <small>Progress</small>
          <b>{progress(goal)}%</b>
        </div>

        <div>
          <small>Target</small>
          <b>{goal.target}</b>
        </div>

        <div>
          <small>Target date</small>
          <b>{dateText(goal.targetDate)}</b>
        </div>

        <div>
          <small>Last updated</small>
          <b>{new Date(goal.updatedAt).toLocaleString()}</b>
        </div>
      </div>

      <h3>Why it matters</h3>
      <p>{goal.reason || "Not added."}</p>

      <h3>Notes</h3>
      <p>{goal.notes || "Not added."}</p>

      <h3>Status history</h3>

      {(goal.history || [])
        .slice()
        .reverse()
        .map((h) => (
          <div className="activity" key={h.id}>
            <Pill status={h.from} /> → <Pill status={h.to} />
            <p>
              {h.note} · {new Date(h.at).toLocaleString()}
            </p>
          </div>
        ))}

      {!goal.history?.length && (
        <p className="muted">No status changes yet.</p>
      )}

      <div className="form-actions">
        <button className="secondary" onClick={onClose}>
          Close
        </button>

        <button className="primary" onClick={() => onEdit(goal)}>
          Edit
        </button>
      </div>
    </>
  );
}