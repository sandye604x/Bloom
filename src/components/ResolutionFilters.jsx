import React from "react";
import { categories, statuses } from "../data.js";

export default function ResolutionFilters({
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  filter,
  setFilter,
}) {
  return (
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
  );
}