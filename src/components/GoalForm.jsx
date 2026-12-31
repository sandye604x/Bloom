import React from "react";
import { categories, statuses } from "../data.js";

export default function GoalForm({
  form,
  setForm,
  isEditing,
  onSave,
  onCancel,
}) {
  return (
    <form className="form-grid" onSubmit={onSave}>
      <label className="full">
        Title *
        <input
          required
          maxLength={120}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </label>

      <label>
        Category
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Target date
        <input
          type="date"
          min="2027-01-01"
          value={form.targetDate}
          onChange={(e) =>
            setForm({ ...form, targetDate: e.target.value })
          }
        />
      </label>

      <label>
        Measurable target
        <input
          type="number"
          min="1"
          step="any"
          value={form.target}
          onChange={(e) =>
            setForm({ ...form, target: e.target.value })
          }
        />
      </label>

      <label>
        Progress (%)
        <input
          type="number"
          min="0"
          max="100"
          value={form.progress}
          onChange={(e) =>
            setForm({ ...form, progress: e.target.value })
          }
        />
      </label>

      <label className="full">
        Why this matters
        <textarea
          value={form.reason}
          maxLength={1000}
          onChange={(e) =>
            setForm({ ...form, reason: e.target.value })
          }
        />
      </label>

      <label className="full">
        Notes
        <textarea
          value={form.notes}
          maxLength={4000}
          onChange={(e) =>
            setForm({ ...form, notes: e.target.value })
          }
        />
      </label>

      {isEditing && (
        <label className="full">
          Status
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value })
            }
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <small>Changing status requires an explanation.</small>
        </label>
      )}

      <div className="form-actions full">
        <button
          className="secondary"
          type="button"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button className="primary" type="submit">
          Save resolution
        </button>
      </div>
    </form>
  );
}