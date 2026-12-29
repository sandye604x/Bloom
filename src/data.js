export const categories = [
  "Health & Fitness",
  "Personal Growth",
  "Career",
  "Finance",
  "Relationships",
  "Family",
  "Learning",
  "Lifestyle",
  "Other",
];
export const statuses = ["On Track", "Off Track", "Completed"];
export const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const uid = () =>
  crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
export const timestamp = () => new Date().toISOString();
export const progress = (r) =>
  r.status === "Completed"
    ? 100
    : Math.max(0, Math.min(100, Number(r.progress) || 0));
export const avg = (rs) =>
  rs.length
    ? Math.round(rs.reduce((s, r) => s + progress(r), 0) / rs.length)
    : 0;
export const dateText = (d) =>
  d
    ? new Date(`${d}T12:00:00`).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not set";
export function initialData() {
  const year = 2027;
  const examples = [
    [
      "Build a healthier morning routine",
      "Health & Fitness",
      65,
      "On Track",
      3,
    ],
    ["Read 12 inspiring books", "Personal Growth", 40, "On Track", 9],
    ["Complete my portfolio", "Career", 100, "Completed", 5],
    ["Save for an emergency fund", "Finance", 25, "Off Track", 12],
    ["Learn a new language", "Learning", 35, "On Track", 11],
  ];
  return {
    year,
    goals: examples.map(([title, category, progress, status, m], i) => ({
      id: uid(),
      year,
      title,
      category,
      progress,
      status,
      reason: "To make more room for what matters to me.",
      notes: "",
      target: 100,
      targetDate: `${year}-${String(m).padStart(2, "0")}-25`,
      createdAt: new Date(year, 0, i + 1).toISOString(),
      updatedAt: timestamp(),
      history:
        status === "On Track"
          ? []
          : [
              {
                id: uid(),
                from: "On Track",
                to: status,
                note:
                  status === "Completed"
                    ? "I achieved my target."
                    : "I need to adjust my routine.",
                at: timestamp(),
              },
            ],
      progressHistory: [{ at: timestamp(), progress }],
    })),
    checkins: [],
    reviews: {},
  };
}
export function load() {
  try {
    const raw = localStorage.getItem("bloom-v2");
    if (!raw) return initialData();
    const d = JSON.parse(raw);
    if (
      !d ||
      !Number.isInteger(d.year) ||
      !Array.isArray(d.goals) ||
      !Array.isArray(d.checkins) ||
      !d.reviews ||
      typeof d.reviews !== "object"
    )
      throw Error("Invalid data");
    return d;
  } catch (e) {
    console.warn("Bloom storage could not be read:", e);
    return initialData();
  }
}
export function series(goals, year) {
  return months.map((month, i) => {
    const cutoff = new Date(year, i + 1, 0, 23, 59, 59).getTime();

    const eligible = goals.filter(
      (g) => new Date(g.createdAt).getTime() <= cutoff
    );

    function progressAtMonth(g) {
      const snapshots = (g.progressHistory || [])
        .filter((h) => new Date(h.at).getTime() <= cutoff)
        .sort((a, b) => new Date(b.at) - new Date(a.at));

      const completions = (g.history || []).filter(
        (h) =>
          h.to === "Completed" &&
          new Date(h.at).getTime() <= cutoff
      );

      return completions.length
        ? 100
        : snapshots.length
        ? snapshots[0].progress
        : 0;
    }

    const values = eligible.map(progressAtMonth);

    const result = {
      month: month.slice(0, 3),
      progress: values.length
        ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
        : 0,
    };

    categories.forEach((category) => {
      const categoryGoals = eligible.filter(
        (g) => g.category === category
      );

      const categoryValues = categoryGoals.map(progressAtMonth);

      result[category] = categoryValues.length
        ? Math.round(
            categoryValues.reduce((a, b) => a + b, 0) /
              categoryValues.length
          )
        : null;
    });

    return result;
  });
}