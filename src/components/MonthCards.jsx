import React from "react";
import { CalendarDays } from "lucide-react";
import { months } from "../data.js";

export default function MonthCards({ checkins, onOpenMonth }) {
  return (
    <div className="months">
      {months.map((m, i) => {
        const c = checkins.find((x) => x.month === i);

        return (
          <button
            className="card month"
            key={m}
            onClick={() => onOpenMonth(i)}
          >
            <CalendarDays size={22} />

            <div>
              <b>{m}</b>
              <small>
                {c ? `Saved · ${c.rating}/5` : "Not yet reflected"}
              </small>
            </div>

            <span>{c ? "Edit →" : "Begin →"}</span>
          </button>
        );
      })}
    </div>
  );
}
