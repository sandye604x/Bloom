import React from "react";

import { Flower2, Copy, Printer, Share2 } from "lucide-react";

export default function ShareProgress({
  year,
  overall,
  completed,
  total,
  byCategory,
  review,
  shareNote,
  setShareNote,
  includeReflection,
  setIncludeReflection,
  onCopy,
  onDownload,
  onShare,
}) {
  return (
    <>
      {/* My Year in Bloom keepsake */}
      <div className="share-preview bloom-keepsake">
        <div className="keepsake-header">
          <Flower2 size={32} />

          <h2>My Year in Bloom</h2>
          <p>{year} · Small steps. Meaningful growth.</p>
        </div>

        <div className="keepsake-highlights">
          <div className="keepsake-stat progress-stat">
            <span>🌸 Overall Progress</span>
            <strong>{overall}%</strong>
          </div>

          <div className="keepsake-stat completed-stat">
            <span>🏆 Resolutions Completed</span>
            <strong>{completed} / {total}</strong>
          </div>
        </div>

        <div className="keepsake-section">
          <h3>✨ My Biggest Achievements</h3>
          <p>
            {review.achievements ||
              "Your achievements will appear here."}
          </p>
        </div>

        <div className="keepsake-section lessons-section">
          <h3>🌱 What I've Learned</h3>
          <p>
            {review.lessons ||
              "Your lessons will appear here."}
          </p>
        </div>

        {shareNote && (
          <div className="keepsake-section">
            <h3>💗 My Highlight</h3>
            <p>{shareNote}</p>
          </div>
        )}

        {includeReflection && (
          <div className="keepsake-section reflection-section">
            <h3>💭 My Personal Reflection</h3>
            <p>
              {review.reflection ||
                "No reflection added yet."}
            </p>
          </div>
        )}

        <p className="keepsake-footer">
          Every step forward is part of your growth.
        </p>
      </div>

      {/* Sharing options */}
      <div className="share-options">
        <label>
          My highlight (optional)
          <textarea
            value={shareNote}
            onChange={(e) => setShareNote(e.target.value)}
            maxLength={400}
            placeholder="What are you most proud of this year?"
          />
        </label>

        <label className="checkline">
          <input
            type="checkbox"
            checked={includeReflection}
            onChange={(e) =>
              setIncludeReflection(e.target.checked)
            }
          />
          Include private annual reflection
        </label>

        <div className="form-actions wrap">
          <button
            type="button"
            className="secondary"
            onClick={onCopy}
          >
            <Copy size={16} /> Copy
          </button>

          <button
            type="button"
            className="secondary"
            onClick={() => window.print()}
          >
            Download PDF
          </button>

          <button
            type="button"
            className="secondary"
            onClick={() => window.print()}
          >
            <Printer size={16} /> Print
          </button>

          <button
            type="button"
            className="primary"
            onClick={onShare}
          >
            <Share2 size={16} /> Share
          </button>
        </div>
      </div>
    </>
  );
}