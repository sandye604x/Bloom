import React from "react";

function AnnualProgress ({ value, categories = [] }) {

      let position = 0;

  const total = categories.reduce(
    (sum, category) => sum + category.count,
    0
  );

  const segments = categories.map((category) => {
    const contribution =
      total > 0
        ? (category.progress * category.count) / total
        : 0;

    const start = position;
    position += contribution;

    return `${category.color} ${start}% ${position}%`;
  });

  const gradient =
    segments.length > 0
      ? `conic-gradient(${segments.join(", ")}, #e5edf9 ${position}% 100%)`
      : "#e5edf9";

  return (
    <div className="ring" style={{ background: gradient }}>
      <div>
        <strong>{value}%</strong>
        <small>annual progress</small>
      </div>
    </div>
    );
}

export default AnnualProgress;