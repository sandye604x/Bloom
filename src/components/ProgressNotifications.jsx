import React from "react";

import { Bell, X, AlertCircle } from "lucide-react";

export default function ProgressNotifications({ goals = [], onClose }) {
  const offTrackGoals = goals.filter(
    (goal) => goal.status === "Off Track"
  );

  return (
    <section className="progress-notifications">
      <div className="notification-header">
        <h2>
          <Bell size={19} />
          Progress Reminders
        </h2>

        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close reminders"
        >
          <X size={18} />
        </button>
      </div>

      {offTrackGoals.length === 0 ? (
        <p className="muted">
          You're doing well! No resolutions need attention right now.
        </p>
      ) : (
        <div className="notification-list">
          {offTrackGoals.map((goal) => (
            <div className="notification-item" key={goal.id}>
              <AlertCircle size={18} />

              <div>
                <strong>Resolution needs attention</strong>
                <p>{goal.title} is currently off track.</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}