import React from "react";

import {
  Flower2,
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  ChartNoAxesCombined,
  BookOpen,
  Settings,
} from "lucide-react";

const pages = [
  ["Dashboard", LayoutDashboard],
  ["My Resolutions", ListTodo],
  ["Monthly Check-ins", CalendarDays],
  ["Analytics", ChartNoAxesCombined],
  ["Annual Review", BookOpen],
  ["Settings", Settings],
];

export default function Sidebar({ page, menu, onNavigate }) {
  return (
    <aside className={"sidebar " + (menu ? "open" : "")}>
      <div className="brand">
        <div className="brand-icon">
          <Flower2 />
        </div>

        <div>
          <strong>
            Bloom<span>.</span>
          </strong>
          <small>Small steps. Meaningful growth.</small>
        </div>
      </div>

      <div className="nav-label">YOUR WORKSPACE</div>

      <nav>
        {pages.map(([name, Icon]) => (
          <button
            key={name}
            className={page === name ? "selected" : ""}
            onClick={() => onNavigate(name)}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </nav>

      <div className="sidebar-quote">
        <Flower2 size={22} />
        <p>Growth happens one small step at a time.</p>
        <small>Keep showing up for yourself.</small>
      </div>
    </aside>
  );
}