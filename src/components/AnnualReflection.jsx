import React from "react";

export default function AnnualReflection({ review, onUpdate }) {
  const fields = [
    ["achievements", "Biggest achievements"],
    ["challenges", "Biggest challenges"],
    ["lessons", "Lessons learned"],
    ["reflection", "Final reflection"],
  ];

  return (
    <section className="card">
      <h2>My annual reflection</h2>

      <p className="muted">
        Automatically saved locally. Private unless you choose to
        share it.
      </p>

      <div className="form-grid">
        {fields.map(([key, label]) => (
          <label key={key}>
            {label}

            <textarea
              value={review[key] || ""}
              onChange={(e) => onUpdate(key, e.target.value)}
            />
          </label>
        ))}
      </div>

      <p className="save-note">✓ Saved automatically</p>
    </section>
  );
}