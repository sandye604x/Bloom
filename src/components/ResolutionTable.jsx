import React from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { statuses, progress, dateText } from "../data.js";

export default function ResolutionTable({
  shown,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return shown.length ? (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {[
              "RESOLUTION",
              "CATEGORY",
              "REASON",
              "TARGET DATE",
              "PROGRESS",
              "STATUS",
              "UPDATED",
              "ACTIONS",
            ].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {shown.map((g) => (
            <tr key={g.id}>
              <td>
                <b>{g.title}</b>
              </td>

              <td>{g.category}</td>

              <td className="reason">{g.reason || "—"}</td>

              <td>{dateText(g.targetDate)}</td>

              <td>
                <b>{progress(g)}%</b>
                <div className="bar">
                  <div style={{ width: `${progress(g)}%` }} />
                </div>
              </td>

              <td>
                <select
                  aria-label={`Status for ${g.title}`}
                  value={g.status}
                  onChange={(e) =>
                    onStatusChange(g, e.target.value)
                  }
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>

              <td>{dateText(g.updatedAt.slice(0, 10))}</td>

              <td>
                <div className="actions">
                  <button title="View" onClick={() => onView(g.id)}>
                    <Eye size={16} />
                  </button>

                  <button title="Edit" onClick={() => onEdit(g)}>
                    <Pencil size={16} />
                  </button>

                  <button title="Delete" onClick={() => onDelete(g)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <div className="empty">
      No resolutions match. Try another filter or add a goal.
    </div>
  );
}