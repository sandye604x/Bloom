import React from "react";

export default function CategoryBreakdown({ byCategory }) {
  return (
    <section className="card">
      <h2>Category breakdown</h2>

      {byCategory.length ? (
        byCategory.map((c) => (
          <div className="category-line" key={c.name}>
            <div>
              <span>{c.name}</span>
              <b>{c.progress}%</b>
            </div>

            <div className="bar">
              <div
                style={{
                  width: `${c.progress}%`,
                  background: c.color,
                }}
              />
            </div>
          </div>
        ))
      ) : (
        <p className="muted">Add a resolution to begin.</p>
      )}
    </section>
  );
}
