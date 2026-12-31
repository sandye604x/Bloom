import AnnualProgress from "./components/AnnualProgress";
import MonthlyProgress from "./components/MonthlyProgress";
import StatsCards from "./components/StatsCards";
import CategoryBreakdown from "./components/CategoryBreakdown";
import UpcomingTargets from "./components/UpcomingTargets";
import RecentActivity from "./components/RecentActivity";
import CategoryAnalysis from "./components/CategoryAnalysis";
import StatusBreakdown from "./components/StatusBreakdown";
import ResolutionOverview from "./components/ResolutionOverview";
import ResolutionFilters from "./components/ResolutionFilters";
import ResolutionTable from "./components/ResolutionTable";
import MonthCards from "./components/MonthCards";
import MonthlyReflection from "./components/MonthlyReflection";
import AnnualReflection from "./components/AnnualReflection";
import GoalForm from "./components/GoalForm";
import Sidebar from "./components/Sidebar";
import ResolutionDetails from "./components/ResolutionDetails";
import ShareProgress from "./components/ShareProgress.jsx";
import ProgressNotifications from "./components/ProgressNotifications";
import React, { useEffect, useMemo, useState } from "react";
import {
  Flower2,
  Plus,
  Menu,
  X,
  Share2,
} from "lucide-react";

import {
  categories,
  uid,
  timestamp,
  progress,
  avg,
  dateText,
  load,
  series,
} from "./data.js";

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
  const [notificationsOpen, setNotificationsOpen] = useState(false);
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
    const saved = checkins.find((c) => c.month === i && c.year === year);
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

 const chart = (
     <MonthlyProgress trend={trend} byCategory={byCategory} />
 );
  return (
    <div className="shell">
     
     <Sidebar page={page} menu={menu} onNavigate={navigate} onToggleNotifications = {() =>
        setNotificationsOpen((previous) => !previous)} />

        {notificationsOpen && (
          <ProgressNotifications goals = {goals}
           onClose={() => setNotificationsOpen(false)} />
      )}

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
            My Space / <b>{page}</b>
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
              <StatsCards total={total} completed={completed} on={on} off={off} year={year} />
             
             <div className="dashboard-grid">
                <section className="card ring-card">
                  <h2>Annual progress</h2>
                  <AnnualProgress value={overall} categories={byCategory} />
                  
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
                <CategoryBreakdown byCategory = {byCategory} />

                <UpcomingTargets goals={goals} onView={(id) => setModal({ type: "detail", id })} />

              </div>
             <RecentActivity activity={activity} />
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
                <ResolutionFilters search={search} setSearch={setSearch}
                 categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} 
                 filter={filter} setFilter={setFilter} />

               <ResolutionTable shown={shown} onView={(id) => setModal({ type: "detail", id })}
                onEdit={edit} onDelete={remove} onStatusChange={requestStatus} />
              </section>
            </>
          )}
          {page === "Monthly Check-ins" && (
            <>
              {heading(
                "PAUSE & REFLECT",
                "Monthly check-ins",
                `Let's check in my progress`,
              )}
              
             <MonthCards checkins={checkins} onOpenMonth={openMonth} />

            {checkForm && (
            <MonthlyReflection checkForm={checkForm} setCheckForm={setCheckForm}
              month={month}
              year={year}
              goals={goals}
              onSave={saveMonth}
              onClose={() => setCheckForm(null)} />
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
              <StatsCards total={total} completed={completed} on={on} off={off} year={year} />

              <div className="dashboard-grid">
                <section className="card ring-card">
                  <h2>Annual progress</h2>
                  <AnnualProgress value={overall} categories={byCategory} />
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
                <CategoryAnalysis byCategory={byCategory} />

                <StatusBreakdown total={total} completed={completed} on={on} off={off} />
              </div>
              
              <ResolutionOverview goals = {goals} checkins = {checkins} />
              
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
              <StatsCards total={total} completed={completed} on={on} off={off} year={year} />
              <div className="dashboard-grid">
                <section className="card ring-card">
                  <h2>Overall progress</h2>
                  <AnnualProgress value={overall} categories={byCategory}/>
                </section>
                <section className="card">
                  <h2>Monthly summary</h2>
                  {chart}
                </section>
              </div>
              
             <AnnualReflection review = {review} onUpdate = {updateReview} />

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
          onClose={() => setModal(null)} >
         
        <GoalForm form={form} setForm={setForm} isEditing={Boolean(modal.id)} onSave={saveGoal} onCancel={() => setModal(null)} />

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
        {modal?.type === "detail" && (
  <Modal
    title="Resolution details"
    onClose={() => setModal(null)}
  >
    <ResolutionDetails
      goal={goals.find((g) => g.id === modal.id)}
      onClose={() => setModal(null)}
      onEdit={edit}
    />
  </Modal>
)}
     {modal?.type === "share" && (
  <Modal
    title="Share your progress"
    onClose={() => setModal(null)}
  >
    <ShareProgress
      year={year}
      overall={overall}
      completed={completed}
      total={total}
      byCategory={byCategory}
      review={review}
      shareNote={shareNote}
      setShareNote={setShareNote}
      includeReflection={includeReflection}
      setIncludeReflection={setIncludeReflection}
      onCopy={copy}
      onDownload={download}
      onShare={async () => {
        if (navigator.share) {
          try {
            await navigator.share({
              title: `Bloom ${year}`,
              text: shareSummary(),
            });
          } catch (e) {
            if (e.name !== "AbortError") {
              notify("Share failed.");
            }
          }
        } else {
          notify("Native sharing unavailable.");
        }
      }}
    />
  </Modal>
)} 
    </div>
  );
}
