import React from "react";
import { X } from "lucide-react";
import { months } from "../data.js";

export default function MonthlyReflection({
  checkForm,
  setCheckForm,
  month,
  year,
  goals,
  onSave,
  onClose,
}) {
  return (
    <section className="card check-editor">
      <div className="section-head">
        <h2>
          {months[month]} {year} reflection
        </h2>

        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close reflection"
        >
          <X />
        </button>
      </div>

      <form className="form-grid" onSubmit={onSave}>
        {[
          ["reflection", "Overall reflection"],
          ["wentWell", "What went well?"],
          ["better", "What could have gone better?"],
          ["challenges", "Challenges encountered"],
          ["lessons", "Lessons learned"],
          ["priorities", "Priorities for next month"],
        ].map(([k, label]) => (
          <label key={k}>
            {label}
            <textarea
              value={checkForm[k]}
              onChange={(e) =>
                setCheckForm({
                  ...checkForm,
                  [k]: e.target.value,
                })
              }
            />
          </label>
        ))}

        {[
          ["progressIds", "Resolutions making progress"],
          ["attentionIds", "Resolutions needing attention"],
        ].map(([k, label]) => (
          <fieldset key={k}>
            <legend>{label}</legend>

            {goals.map((g) => (
              <label className="checkline" key={g.id}>
                <input
                  type="checkbox"
                  checked={checkForm[k].includes(g.id)}
                  onChange={(e) =>
                    setCheckForm({
                      ...checkForm,
                      [k]: e.target.checked
                        ? [...checkForm[k], g.id]
                        : checkForm[k].filter((x) => x !== g.id),
                    })
                  }
                />
                {g.title}
              </label>
            ))}
          </fieldset>
        ))}

        <label>
          Monthly rating
          <select
            value={checkForm.rating}
            onChange={(e) =>
              setCheckForm({
                ...checkForm,
                rating: Number(e.target.value),
              })
            }
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>

        <div className="form-actions">
          <button
            type="button"
            className="secondary"
            onClick={onClose}
          >
            Cancel
          </button>

          <button className="primary" type="submit">
            Save check-in
          </button>
        </div>
      </form>
    </section>
  );
}