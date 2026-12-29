import React, { useEffect, useMemo, useState } from "react";
import {
  Flower2,
  LayoutDashboard,
  ListTodo,
  CalendarDays,
  ChartNoAxesCombined,
  BookOpen,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Check,
  AlertCircle,
  TrendingUp,
  Menu,
  X,
  Share2,
  Copy,
  Printer
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import {
  categories,
  statuses,
  months,
  uid,
  timestamp,
  progress,
  avg,
  dateText,
  load,
  series,
} from "./data.js";
const pages = [
  ["Dashboard", LayoutDashboard],
  ["My Resolutions", ListTodo],
  ["Monthly Check-ins", CalendarDays],
  ["Analytics", ChartNoAxesCombined],
  ["Annual Review", BookOpen],
  ["Settings", Settings],
];
const blank = () => ({
  title: "",
  category: categories[0],
  reason: "",
  notes: "",
  targetDate: "",
  target: 100,
  progress: 0,
  status: "On Track",
});
function Ring({ value, categories = [] }) {
  let position = 0;
   const segments = categories.map((category) => {
    const contribution =
      categories.reduce((sum, c) => sum + c.count, 0) > 0
        ? (category.progress * category.count) /
          categories.reduce((sum, c) => sum + c.count, 0)
        : 0;

    const start = position;
    position += contribution;

    return `${category.color} ${start}% ${position}%`;
  });

  const gradient = `conic-gradient(
    ${segments.join(", ")},
    #e5edf9 ${position}% 100%
  )`;

  return (
    <div
      className="ring"
      style={{ background: gradient }}
    >
      <div>
        <strong>{value}%</strong>
        <small>annual progress</small>
      </div>
    </div>
  );
}
function Pill({ status }) {
  return (
    <span className={"pill " + status.replace(" ", "-").toLowerCase()}>
      {status}
    </span>
  );
}
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);
  return (
    <div
      className="backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
export default function App() {
  const [data, setData] = useState(load),
    [page, setPage] = useState("Dashboard"),
    [menu, setMenu] = useState(false),
    [modal, setModal] = useState(null),
    [form, setForm] = useState(blank),
    [note, setNote] = useState(""),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("All"),
    [categoryFilter, setCategoryFilter] = useState("All"),
    [month, setMonth] = useState(new Date().getMonth()),
    [checkForm, setCheckForm] = useState(null),
    [shareNote, setShareNote] = useState(""),
    [includeReflection, setIncludeReflection] = useState(false),
    [toast, setToast] = useState("");
  const year = data.year,
    goals = data.goals.filter((g) => g.year === year),
    checkins = data.checkins.filter((c) => c.year === year),
    review = data.reviews[year] || {
      achievements: "",
      challenges: "",
      lessons: "",
      reflection: "",
    };
  const total = goals.length,
    completed = goals.filter((g) => g.status === "Completed").length,
    on = goals.filter((g) => g.status === "On Track").length,
    off = goals.filter((g) => g.status === "Off Track").length,
    overall = avg(goals);
  const trend = useMemo(() => series(goals, year), [data.goals, year]);
  const byCategory = categories
    .map((name, i) => ({
      name,
      count: goals.filter((g) => g.category === name).length,
      progress: avg(goals.filter((g) => g.category === name)),
      color: [
        "#5784d4",
        "#C65A91",
        "#62aba6",
        "#E59A45",
        "#8057B5",
        "#d995a6",
        "#68a9d4",
        "#86ad86",
        "#8a85d7",
        "#8b9bb0",
      ][i],
    }))
    .filter((c) => c.count);
  const activity = goals
    .flatMap((g) => (g.history || []).map((h) => ({ ...h, title: g.title })))
    .sort((a, b) => new Date(b.at) - new Date(a.at));
  const shown = goals.filter(
    (g) =>
      (g.title + " " + g.reason).toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" || g.status === filter) &&
      (categoryFilter === "All" || g.category === categoryFilter),
  );
  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }
  function change(fn) {
    setData((d) => fn(d));
  }
  useEffect(() => {
    try {
      localStorage.setItem("bloom-v2", JSON.stringify(data));
    } catch (e) {
      console.error(e);
      notify("Could not save: browser storage may be full.");
    }
  }, [data]);
  function navigate(p) {
    setPage(p);
    setMenu(false);
    window.scrollTo(0, 0);
  }
  function edit(g) {
    setForm(g ? { ...g } : blank());
    setModal({ type: "goal", id: g?.id });
  }
  function commit(values, old, explanation) {
    const at = timestamp();
    const changed = old && values.status !== old.status;
    const newProgress =
      values.status === "Completed" ? 100 : Number(values.progress);
    const item = {
      ...values,
      id: old?.id || uid(),
      year,
      progress: newProgress,
      target: Number(values.target),
      createdAt: old?.createdAt || at,
      updatedAt: at,
      history: changed
        ? [
            ...(old.history || []),
            {
              id: uid(),
              from: old.status,
              to: values.status,
              note: explanation.trim(),
              at,
            },
          ]
        : old?.history || [],
      progressHistory: [
        ...(old?.progressHistory || []),
        { at, progress: newProgress },
      ],
    };
    change((d) => ({
      ...d,
      goals: old
        ? d.goals.map((g) => (g.id === old.id ? item : g))
        : [...d.goals, item],
    }));
    setModal(null);
    notify(old ? "Resolution updated." : "Resolution added.");
  }
  function saveGoal(e) {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !Number.isFinite(Number(form.progress)) ||
      Number(form.progress) < 0 ||
      Number(form.progress) > 100 ||
      !Number.isFinite(Number(form.target)) ||
      Number(form.target) <= 0
    ) {
      notify("Check the title, target and progress.");
      return;
    }
    
    const old = goals.find((g) => g.id === modal.id);
    if (old && old.status !== form.status) {
      setNote("");
      setModal({ type: "status", id: old.id, pending: { ...form } });
      return;
    }
    commit(form, old);
  }
  function requestStatus(g, status) {
    if (g.status === status) return;
    setNote("");
    setModal({ type: "status", id: g.id, pending: { ...g, status } });
  }
  function confirmStatus(e) {
    e.preventDefault();
    if (!note.trim()) return;
    const old = goals.find((g) => g.id === modal.id);
    if (old) commit(modal.pending, old, note);
  }
  function remove(g) {
    if (!window.confirm(`Delete "${g.title}" permanently?`)) return;
    change((d) => ({ ...d, goals: d.goals.filter((x) => x.id !== g.id) }));
    setModal(null);
    notify("Resolution deleted.");
  }
  function openMonth(i) {
    setMonth(i);
    const saved = checkins.find((c) => c.month === i);
    setCheckForm(
      saved
        ? { ...saved }
        : {
            month: i,
            year,
            reflection: "",
            wentWell: "",
            better: "",
            challenges: "",
            lessons: "",
            priorities: "",
            progressIds: [],
            attentionIds: [],
            rating: 3,
          },
    );
  }
  function saveMonth(e) {
    e.preventDefault();
    const c = {
      ...checkForm,
      id: checkForm.id || uid(),
      month,
      year,
      updatedAt: timestamp(),
    };
    change((d) => ({
      ...d,
      checkins: [
        ...d.checkins.filter((x) => !(x.year === year && x.month === month)),
        c,
      ],
    }));
    setCheckForm(null);
    notify("Check-in saved.");
  }
  function updateReview(k, v) {
    change((d) => ({
      ...d,
      reviews: {
        ...d.reviews,
        [year]: {
          achievements: "",
          challenges: "",
          lessons: "",
          reflection: "",
          ...d.reviews[year],
          [k]: v,
        },
      },
    }));
  }
  const shareSummary = () =>
    `Bloom | ${year}\nSmall steps. Meaningful growth.\n\nOverall progress: ${overall}%\nTotal resolutions: ${total}\nCompleted: ${completed}\nCategory highlights: ${
      byCategory
        .slice(0, 3)
        .map((c) => `${c.name} ${c.progress}%`)
        .join(", ") || "None yet"
    }\n${shareNote ? `My highlight: ${shareNote}\n` : ""}${includeReflection ? `Personal reflection: ${review.reflection}\n` : ""}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareSummary());
      notify("Copied to clipboard.");
    } catch {
      notify("Clipboard unavailable.");
    }
  }
  function download() {
    const blob = new Blob([shareSummary()], { type: "text/plain" }),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = `bloom-${year}-summary.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const heading = (label, title, subtitle, action) => (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{label}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
  const stats = (
    <div className="stats">
      {[
  ["Total resolutions", total, "🎯"],
  ["Completed", completed, "🏆"],
  ["On track", on, "🌱"],
  ["Off track", off,  "🔄"],
      ].map(([label, value, Icon]) => (
        <div className="card stat" key={label}>
          <div>
            <span>{label}</span>
            <span className="stat-emoji">{Icon}</span>
          </div>
          <strong>{value}</strong>
          <small>Your {year} goals</small>
        </div>
      ))}
    </div>
  );
  const chart = (
  <div className="chart">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={trend}>
        <CartesianGrid vertical={false} stroke="#edf2f8" />

        <XAxis dataKey="month" tick={{ fontSize: 11 }} />

        <YAxis
          domain={[0, 100]}
          unit="%"
          tick={{ fontSize: 11 }}
        />

        <Tooltip formatter={(value) => `${value}%`} />

        <Legend />

        {byCategory.map((category) => (
          <Area
            key={category.name}
            type="monotone"
            dataKey={category.name}
            name={category.name}
            stroke={category.color}
            strokeWidth={2.5}
            fill={category.color}
            fillOpacity={0.05}
            connectNulls={false}
          />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
  return (
    <div className="shell">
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
              onClick={() => navigate(name)}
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
      {menu && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="main">
        <div className="topbar">
          <button
            className="menu-button icon-button"
            onClick={() => setMenu(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
          <span>
            Your workspace / <b>{page}</b>
          </span>
          <span className="year-tag">{year}</span>
        </div>
        <div className="content">
          {page === "Dashboard" && (
            <>
              {heading(
                "YOUR YEAR AT A GLANCE",
                "A little progress, every day ✦",
                `Welcome to your ${year} journey. Every step counts.`,
                <button className="primary" onClick={() => edit()}>
                  <Plus size={17} /> New resolution
                </button>,
              )}
              {stats}
              <div className="dashboard-grid">
                <section className="card ring-card">
                  <h2>Annual progress</h2>
                  <Ring value={overall} categories={byCategory} />
                  <p>You're growing at your own pace.</p>
                  <div className="split">
                    <span>{completed} completed</span>
                    <span>{total - completed} outstanding</span>
                  </div>
                </section>
                <section className="card">
                  <h2>Monthly progress</h2>
                  <p className="muted">
                    Progress snapshots from your saved goals
                  </p>
                  {chart}
                </section>
              </div>
              <div className="dashboard-grid equal">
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
                <section className="card">
                  <h2>Upcoming target dates</h2>
                  {goals
                    .filter((g) => g.status !== "Completed" && g.targetDate)
                    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
                    .slice(0, 5)
                    .map((g) => (
                      <button
                        className="row-button"
                        key={g.id}
                        onClick={() => setModal({ type: "detail", id: g.id })}
                      >
                        <b>{g.title}</b>
                        <span>{dateText(g.targetDate)}</span>
                      </button>
                    ))}
                  {!goals.some(
                    (g) => g.status !== "Completed" && g.targetDate,
                  ) && <p className="muted">No upcoming targets.</p>}
                </section>
              </div>
              <section className="card">
                <h2>Recent status changes</h2>
                {activity.slice(0, 5).map((h) => (
                  <div className="activity" key={h.id}>
                    <b>{h.title}</b>
                    <div>
                      <Pill status={h.from} /> → <Pill status={h.to} />
                    </div>
                    <p>
                      “{h.note}” · {new Date(h.at).toLocaleString()}
                    </p>
                  </div>
                ))}
                {!activity.length && (
                  <p className="muted">Status changes will appear here.</p>
                )}
              </section>
            </>
          )}
          {page === "My Resolutions" && (
            <>
              {heading(
                "YOUR GOALS",
                "My resolutions",
                "Create, track and reflect on what matters.",
                <button className="primary" onClick={() => edit()}>
                  <Plus size={17} /> Add resolution
                </button>,
              )}
              <section className="card">
                <div className="filters">
                  <input
                    aria-label="Search goals"
                    placeholder="Search resolutions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <select
                    aria-label="Category filter"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option>All</option>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Status filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option>All</option>
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                {shown.length ? (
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
                                  requestStatus(g, e.target.value)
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
                                <button
                                  title="View"
                                  onClick={() =>
                                    setModal({ type: "detail", id: g.id })
                                  }
                                >
                                  <Eye size={16} />
                                </button>
                                <button title="Edit" onClick={() => edit(g)}>
                                  <Pencil size={16} />
                                </button>
                                <button
                                  title="Delete"
                                  onClick={() => remove(g)}
                                >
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
                )}
              </section>
            </>
          )}
          {page === "Monthly Check-ins" && (
            <>
              {heading(
                "PAUSE & REFLECT",
                "Monthly check-ins",
                `Look back on your progress in ${year}.`,
              )}
              <div className="months">
                {months.map((m, i) => {
                  const c = checkins.find((x) => x.month === i);
                  return (
                    <button
                      className="card month"
                      key={m}
                      onClick={() => openMonth(i)}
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
              {checkForm && (
                <section className="card check-editor">
                  <div className="section-head">
                    <h2>
                      {months[month]} {year} reflection
                    </h2>
                    <button
                      className="icon-button"
                      onClick={() => setCheckForm(null)}
                    >
                      <X />
                    </button>
                  </div>
                  <form className="form-grid" onSubmit={saveMonth}>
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
                            setCheckForm({ ...checkForm, [k]: e.target.value })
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
                        onClick={() => setCheckForm(null)}
                      >
                        Cancel
                      </button>
                      <button className="primary">Save check-in</button>
                    </div>
                  </form>
                </section>
              )}
            </>
          )}
          {page === "Analytics" && (
            <>
              {heading(
                "YOUR GROWTH IN NUMBERS",
                "Analytics",
                "Live insights from your resolutions.",
              )}
              {stats}
              <div className="dashboard-grid">
                <section className="card ring-card">
                  <h2>Annual progress</h2>
                  <Ring value={overall} />
                  <p>
                    {completed} completed · {total - completed} outstanding
                  </p>
                </section>
                <section className="card">
                  <h2>Monthly progress</h2>
                  {chart}
                </section>
              </div>
              <div className="dashboard-grid equal">
                <section className="card">
                  <h2>Category analysis</h2>
                  {byCategory.length ? (
                    <div className="chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={byCategory}
                          layout="vertical"
                          margin={{ left: 25, right: 20 }}
                        >
                          <XAxis type="number" domain={[0, 100]} unit="%" />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={105}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip />
                          <Bar dataKey="progress">
                            {byCategory.map((c) => (
                              <Cell key={c.name} fill={c.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="muted">No data yet.</p>
                  )}
                </section>
                <section className="card">
                  <h2>Status breakdown</h2>
                  {total ? (
                    <div className="chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: "Completed", value: completed },
                              { name: "On Track", value: on },
                              { name: "Off Track", value: off },
                            ].filter((x) => x.value)}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={65}
                            outerRadius={95}
                          >
                            {["#60a899", "#5784d4", "#d98e9e"].map((c) => (
                              <Cell key={c} fill={c} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="muted">No data yet.</p>
                  )}
                </section>
              </div>
              <div className="dashboard-grid equal">
                <section className="card">
                  <h2>Most progress</h2>
                  {goals
                    .slice()
                    .sort((a, b) => progress(b) - progress(a))
                    .slice(0, 5)
                    .map((g) => (
                      <div className="simple-row" key={g.id}>
                        {g.title}
                        <b>{progress(g)}%</b>
                      </div>
                    ))}
                </section>
                <section className="card">
                  <h2>Needs attention / overdue</h2>
                  {goals
                    .filter(
                      (g) =>
                        g.status === "Off Track" ||
                        (g.status !== "Completed" &&
                          g.targetDate &&
                          g.targetDate < new Date().toISOString().slice(0, 10)),
                    )
                    .map((g) => (
                      <div className="simple-row" key={g.id}>
                        {g.title}
                        <Pill status={g.status} />
                      </div>
                    ))}
                  {!goals.some(
                    (g) =>
                      g.status === "Off Track" ||
                      (g.status !== "Completed" &&
                        g.targetDate &&
                        g.targetDate < new Date().toISOString().slice(0, 10)),
                  ) && <p className="muted">Nothing urgent.</p>}
                </section>
              </div>
            </>
          )}
          {page === "Annual Review" && (
            <>
              {heading(
                "CELEBRATE YOUR GROWTH",
                `Annual review · ${year}`,
                "Your achievements, challenges and lessons.",
                <button
                  className="primary"
                  onClick={() => setModal({ type: "share" })}
                >
                  <Share2 size={17} /> Share progress
                </button>,
              )}
              {stats}
              <div className="dashboard-grid">
                <section className="card ring-card">
                  <h2>Overall progress</h2>
                  <Ring value={overall} />
                </section>
                <section className="card">
                  <h2>Monthly summary</h2>
                  {chart}
                </section>
              </div>
              <section className="card">
                <h2>My annual reflection</h2>
                <p className="muted">
                  Automatically saved locally. Private unless you choose to
                  share it.
                </p>
                <div className="form-grid">
                  {[
                    ["achievements", "Biggest achievements"],
                    ["challenges", "Biggest challenges"],
                    ["lessons", "Lessons learned"],
                    ["reflection", "Final reflection"],
                  ].map(([k, label]) => (
                    <label key={k}>
                      {label}
                      <textarea
                        value={review[k] || ""}
                        onChange={(e) => updateReview(k, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
                <p className="save-note">✓ Saved automatically</p>
              </section>
            </>
          )}
          {page === "Settings" && (
            <>
              {heading(
                "MAKE IT YOURS",
                "Settings",
                "Your information stays in this browser.",
              )}
              <div className="dashboard-grid equal">
                <section className="card">
                  <h2>Tracking year</h2>
                  <p className="muted">
                    Switch years without deleting previous goals.
                  </p>
                  <label>
                    Year
                    <input
                      type="number"
                      min="2026"
                      max="2100"
                      value={year}
                      onChange={(e) => {
                        const y = Number(e.target.value);
                        if (Number.isInteger(y) && y >= 2026 && y <= 2100)
                          change((d) => ({ ...d, year: y }));
                      }}
                    />
                  </label>
                </section>
                <section className="card">
                  <h2>Start fresh</h2>
                  <p className="muted">
                    Clear all resolutions, reflections and check-ins. This
                    cannot be undone.
                  </p>
                  <button
                    className="danger"
                    onClick={() => {
                      if (
                        window.confirm("Delete all Bloom data permanently?")
                      ) {
                        change((d) => ({
                          ...d,
                          goals: [],
                          checkins: [],
                          reviews: {},
                        }));
                        notify("All data cleared.");
                      }
                    }}
                  >
                    Clear all data
                  </button>
                </section>
              </div>
              <section className="card">
                <h2>About Bloom</h2>
                <p className="muted">
                  Bloom · Small steps. Meaningful growth. One-page React app
                  with localStorage. No account, cloud service or backup
                  feature.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {modal?.type === "goal" && (
        <Modal
          title={modal.id ? "Edit resolution" : "New resolution"}
          onClose={() => setModal(null)}
        >
          <form className="form-grid" onSubmit={saveGoal}>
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
                min={"2027-01-01"}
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
                onChange={(e) => setForm({ ...form, target: e.target.value })}
              />
            </label>
            <label>
              Progress (%)
              <input
                type="number"
                min="0"
                max="100"
                value={form.progress}
                onChange={(e) => setForm({ ...form, progress: e.target.value })}
              />
            </label>
            <label className="full">
              Why this matters
              <textarea
                value={form.reason}
                maxLength={1000}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              />
            </label>
            <label className="full">
              Notes
              <textarea
                value={form.notes}
                maxLength={4000}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
            {modal.id && (
              <label className="full">
                Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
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
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="primary" type="submit">
                Save resolution
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal?.type === "status" && (
        <Modal title="Explain the status change" onClose={() => setModal(null)}>
          <form onSubmit={confirmStatus}>
            <p>
              Changing <b>{modal.pending.title}</b> from{" "}
              <Pill
                status={
                  goals.find((g) => g.id === modal.id)?.status || "On Track"
                }
              />{" "}
              to <Pill status={modal.pending.status} />.
            </p>
            <label>
              Explanation required *
              <textarea
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What changed?"
                maxLength={1000}
              />
            </label>
            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="primary" disabled={!note.trim()}>
                Confirm change
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal?.type === "detail" &&
        (() => {
          const g = goals.find((g) => g.id === modal.id);
          return g ? (
            <Modal title="Resolution details" onClose={() => setModal(null)}>
              <h2>{g.title}</h2>
              <Pill status={g.status} />
              <div className="detail-grid">
                <div>
                  <small>Category</small>
                  <b>{g.category}</b>
                </div>
                <div>
                  <small>Progress</small>
                  <b>{progress(g)}%</b>
                </div>
                <div>
                  <small>Target</small>
                  <b>{g.target}</b>
                </div>
                <div>
                  <small>Target date</small>
                  <b>{dateText(g.targetDate)}</b>
                </div>
                <div>
                  <small>Last updated</small>
                  <b>{new Date(g.updatedAt).toLocaleString()}</b>
                </div>
              </div>
              <h3>Why it matters</h3>
              <p>{g.reason || "Not added."}</p>
              <h3>Notes</h3>
              <p>{g.notes || "Not added."}</p>
              <h3>Status history</h3>
              {(g.history || [])
                .slice()
                .reverse()
                .map((h) => (
                  <div className="activity" key={h.id}>
                    <Pill status={h.from} /> → <Pill status={h.to} />
                    <p>
                      {h.note} · {new Date(h.at).toLocaleString()}
                    </p>
                  </div>
                ))}
              {!g.history?.length && (
                <p className="muted">No status changes yet.</p>
              )}
              <div className="form-actions">
                <button className="secondary" onClick={() => setModal(null)}>
                  Close
                </button>
                <button className="primary" onClick={() => edit(g)}>
                  Edit
                </button>
              </div>
            </Modal>
          ) : null;
        })()}
      {modal?.type === "share" && (
        <Modal title="Share your progress" onClose={() => setModal(null)}>
          <div className="share-preview">
            <Flower2 size={25} />
            <h2>Bloom · {year}</h2>
            <small>SMALL STEPS. MEANINGFUL GROWTH.</small>
            <strong>{overall}%</strong>
            <p>
              {completed} of {total} resolutions completed
            </p>
            <p>
              {byCategory
                .slice(0, 3)
                .map((c) => `${c.name}: ${c.progress}%`)
                .join(" · ")}
            </p>
            {shareNote && <p>“{shareNote}”</p>}
            {includeReflection && <p>{review.reflection}</p>}
          </div>
          <label>
            My highlight (optional)
            <textarea
              value={shareNote}
              onChange={(e) => setShareNote(e.target.value)}
              maxLength={400}
            />
          </label>
          <label className="checkline">
            <input
              type="checkbox"
              checked={includeReflection}
              onChange={(e) => setIncludeReflection(e.target.checked)}
            />{" "}
            Include private annual reflection
          </label>
          <div className="form-actions wrap">
            <button className="secondary" onClick={copy}>
              <Copy size={16} /> Copy
            </button>
            <button className="secondary" onClick={download}>
              Download summary
            </button>
            <button className="secondary" onClick={() => window.print()}>
              <Printer size={16} /> Print
            </button>
            <button
              className="primary"
              onClick={async () => {
                if (navigator.share)
                  try {
                    await navigator.share({
                      title: `Bloom ${year}`,
                      text: shareSummary(),
                    });
                  } catch (e) {
                    if (e.name !== "AbortError") notify("Share failed.");
                  }
                else notify("Native sharing unavailable.");
              }}
            >
              <Share2 size={16} /> Share
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
