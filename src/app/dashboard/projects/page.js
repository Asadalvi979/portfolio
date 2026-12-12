"use client";

import { useState, useEffect } from "react";
import { normalizeTechnologies } from "@/lib/project-fields";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editIdx, setEditIdx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: "",
    category: "fullstack",
    description: "",
    technologies: "",
    github: "",
    live: "",
    // Optional case-study fields (Stage 6): rendered on the Project World
    // page only when filled. Empty values are stored as null/[] by the API.
    problem: "",
    problemTitle: "",
    solution: "",
    solutionTitle: "",
    role: "",
    context: "",
    image: "",
    features: [],
    screenshots: [],
  });

  // Editor rows for the list editors below. A feature row with an empty
  // title is saved as a plain string; with a title, as { title, description }.
  const EMPTY_FEATURE = { title: "", description: "" };
  const EMPTY_SHOT = { src: "", device: "desktop", alt: "", caption: "" };

  function featuresToRows(features) {
    if (!Array.isArray(features)) return [];
    return features
      .map((f) => {
        if (typeof f === "string") return { title: "", description: f };
        if (f && typeof f === "object")
          return { title: f.title || "", description: f.description || "" };
        return null;
      })
      .filter(Boolean);
  }

  function screenshotsToRows(screenshots) {
    if (!Array.isArray(screenshots)) return [];
    return screenshots
      .map((s) => {
        if (typeof s === "string")
          return { src: s, device: "desktop", alt: "", caption: "" };
        if (s && typeof s === "object")
          return {
            src: s.src || "",
            device: s.device === "mobile" ? "mobile" : "desktop",
            alt: s.alt || "",
            caption: s.caption || "",
          };
        return null;
      })
      .filter(Boolean);
  }

  useEffect(() => {
    fetchProjects();
    fetch("/api/categories").then((r) => r.json()).then(setCategories);
  }, []);

  async function fetchProjects() {
    setLoading(true);
    const data = await fetch("/api/projects").then((r) => r.json());
    // The API returns an array, but never trust the shape: a bad record or
    // a failed read must not crash the list below.
    setProjects(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  function resetForm() {
    setForm({
      title: "", category: "fullstack", description: "", technologies: "", github: "", live: "",
      problem: "", problemTitle: "", solution: "", solutionTitle: "",
      role: "", context: "", image: "", features: [], screenshots: [],
    });
    setEditIdx(null);
    setShowForm(false);
  }

  function startEdit(project) {
    // Stage A fix: records may lack `technologies` (missing / null / a
    // string from an old import). The old code called
    // `project.technologies.join(", ")` unguarded and crashed the whole
    // dashboard page. normalizeTechnologies accepts every shape and
    // returns an array, so editing such a record now opens with an empty
    // Technologies field instead of throwing.
    setForm({
      title: project.title ?? "",
      category: project.category ?? "fullstack",
      description: project.description ?? "",
      technologies: normalizeTechnologies(project.technologies).join(", "),
      github: project.github || "",
      live: project.live || "",
      problem: project.problem || "",
      problemTitle: project.problemTitle || "",
      solution: project.solution || "",
      solutionTitle: project.solutionTitle || "",
      role: project.role || "",
      context: project.context || "",
      image: project.image || "",
      features: featuresToRows(project.features),
      screenshots: screenshotsToRows(project.screenshots),
    });
    setEditIdx(project.id);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const features = form.features
      .map((f) => {
        const title = (f.title || "").trim();
        const description = (f.description || "").trim();
        if (title === "" && description === "") return null;
        return title === "" ? description : { title, description };
      })
      .filter(Boolean);
    const screenshots = form.screenshots
      .map((s) => ({
        src: (s.src || "").trim(),
        device: s.device === "mobile" ? "mobile" : "desktop",
        alt: (s.alt || "").trim(),
        caption: (s.caption || "").trim(),
      }))
      .filter((s) => s.src !== "");
    const body = {
      ...form,
      technologies: normalizeTechnologies(form.technologies),
      features,
      screenshots,
    };

    if (!editIdx) {
      body.subProjects = [];
    }

    if (editIdx) {
      await fetch(`/api/projects/${editIdx}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    } else {
      await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    }
    resetForm();
    fetchProjects();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this project?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    fetchProjects();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-white">Projects</h1>
          <p className="text-muted mt-1">{projects.length} projects total</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors"
        >
          + Add Project
        </button>
      </div>

      {showForm && (
        <div className="mb-8 p-6 rounded-2xl bg-dark-100 border border-dark-200">
          <h2 className="text-lg font-bold font-heading text-white mb-4">
            {editIdx ? "Edit Project" : "New Project"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="proj-title" className="block text-sm text-muted mb-1">Title</label>
                <input
                  required
                  id="proj-title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                  placeholder="Project title"
                />
              </div>
              <div>
                <label htmlFor="proj-category" className="block text-sm text-muted mb-1">Category</label>
                <select
                  id="proj-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white focus:outline-none focus:border-accent/50 transition-all text-sm"
                >
                  {categories.filter((c) => c.id !== "all").map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="proj-desc" className="block text-sm text-muted mb-1">Description</label>
              <textarea
                required
                id="proj-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm resize-none"
                placeholder="Project description"
              />
            </div>
            <div>
              <label htmlFor="proj-tech" className="block text-sm text-muted mb-1">Technologies (comma separated)</label>
              <input
                id="proj-tech"
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                placeholder="HTML, CSS, JavaScript, Django"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="proj-github" className="block text-sm text-muted mb-1">GitHub URL</label>
                <input
                  id="proj-github"
                  value={form.github}
                  onChange={(e) => setForm({ ...form, github: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                  placeholder="https://github.com/..."
                />
              </div>
              <div>
                <label htmlFor="proj-live" className="block text-sm text-muted mb-1">Live URL</label>
                <input
                  id="proj-live"
                  value={form.live}
                  onChange={(e) => setForm({ ...form, live: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                  placeholder="https://..."
                />
              </div>
            </div>
            {/* Case study (optional) — shown on the Project World page only when filled. */}
            <div className="border-t border-dark-200 pt-4 space-y-4">
              <h3 className="text-sm font-bold font-heading text-white">Case Study <span className="text-muted font-normal">(optional)</span></h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-problem-title" className="block text-sm text-muted mb-1">Problem title</label>
                  <input
                    id="proj-problem-title"
                    value={form.problemTitle}
                    onChange={(e) => setForm({ ...form, problemTitle: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                    placeholder="e.g. Students could not find mentors"
                  />
                </div>
                <div>
                  <label htmlFor="proj-solution-title" className="block text-sm text-muted mb-1">Solution title</label>
                  <input
                    id="proj-solution-title"
                    value={form.solutionTitle}
                    onChange={(e) => setForm({ ...form, solutionTitle: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                    placeholder="e.g. One place for mentorship"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="proj-problem" className="block text-sm text-muted mb-1">Problem</label>
                <textarea
                  id="proj-problem"
                  rows={3}
                  value={form.problem}
                  onChange={(e) => setForm({ ...form, problem: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm resize-none"
                  placeholder="What problem did this project solve?"
                />
              </div>
              <div>
                <label htmlFor="proj-solution" className="block text-sm text-muted mb-1">Solution</label>
                <textarea
                  id="proj-solution"
                  rows={3}
                  value={form.solution}
                  onChange={(e) => setForm({ ...form, solution: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm resize-none"
                  placeholder="How does the project solve it?"
                />
              </div>
              <div>
                <span className="block text-sm text-muted mb-1">Key features</span>
                {form.features.map((f, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input
                      value={f.title}
                      onChange={(e) => setForm({ ...form, features: form.features.map((row, j) => j === i ? { ...row, title: e.target.value } : row) })}
                      className="w-1/3 px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                      placeholder="Title (optional)"
                    />
                    <input
                      value={f.description}
                      onChange={(e) => setForm({ ...form, features: form.features.map((row, j) => j === i ? { ...row, description: e.target.value } : row) })}
                      className="flex-1 px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                      placeholder="Feature description"
                    />
                    <button type="button" onClick={() => setForm({ ...form, features: form.features.filter((_, j) => j !== i) })} className="px-3 rounded-xl bg-dark-200 text-muted text-sm hover:text-red-400 transition-colors" title="Remove feature">✕</button>
                  </div>
                ))}
                <button type="button" onClick={() => setForm({ ...form, features: [...form.features, EMPTY_FEATURE] })} className="px-4 py-2 rounded-xl bg-dark-200 text-muted text-sm font-medium hover:bg-dark-300 transition-colors border border-dark-300">
                  + Add feature
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="proj-role" className="block text-sm text-muted mb-1">Role</label>
                  <input
                    id="proj-role"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                    placeholder="e.g. Sole developer"
                  />
                </div>
                <div>
                  <label htmlFor="proj-context" className="block text-sm text-muted mb-1">Context</label>
                  <input
                    id="proj-context"
                    value={form.context}
                    onChange={(e) => setForm({ ...form, context: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                    placeholder="e.g. University semester project"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="proj-image" className="block text-sm text-muted mb-1">Cover image path</label>
                <input
                  id="proj-image"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-dark border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                  placeholder="/images/projects/campnect-cover.png — local path only, no external URLs"
                />
              </div>
              <div>
                <span className="block text-sm text-muted mb-1">Screenshots</span>
                {form.screenshots.map((s, i) => (
                  <div key={i} className="mb-2 p-3 rounded-xl bg-dark border border-dark-200 space-y-2">
                    <div className="flex gap-2">
                      <input
                        value={s.src}
                        onChange={(e) => setForm({ ...form, screenshots: form.screenshots.map((row, j) => j === i ? { ...row, src: e.target.value } : row) })}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-dark-100 border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                        placeholder="/images/projects/shot-1.png — local path only"
                      />
                      <select
                        value={s.device}
                        onChange={(e) => setForm({ ...form, screenshots: form.screenshots.map((row, j) => j === i ? { ...row, device: e.target.value } : row) })}
                        className="px-3 py-2.5 rounded-xl bg-dark-100 border border-dark-200 text-white focus:outline-none focus:border-accent/50 transition-all text-sm"
                      >
                        <option value="desktop">Desktop</option>
                        <option value="mobile">Mobile</option>
                      </select>
                      <button type="button" onClick={() => setForm({ ...form, screenshots: form.screenshots.filter((_, j) => j !== i) })} className="px-3 rounded-xl bg-dark-200 text-muted text-sm hover:text-red-400 transition-colors" title="Remove screenshot">✕</button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={s.alt}
                        onChange={(e) => setForm({ ...form, screenshots: form.screenshots.map((row, j) => j === i ? { ...row, alt: e.target.value } : row) })}
                        className="flex-1 px-4 py-2 rounded-xl bg-dark-100 border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                        placeholder="Alt text (accessibility)"
                      />
                      <input
                        value={s.caption}
                        onChange={(e) => setForm({ ...form, screenshots: form.screenshots.map((row, j) => j === i ? { ...row, caption: e.target.value } : row) })}
                        className="flex-1 px-4 py-2 rounded-xl bg-dark-100 border border-dark-200 text-white placeholder-muted/50 focus:outline-none focus:border-accent/50 transition-all text-sm"
                        placeholder="Caption (optional)"
                      />
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setForm({ ...form, screenshots: [...form.screenshots, EMPTY_SHOT] })} className="px-4 py-2 rounded-xl bg-dark-200 text-muted text-sm font-medium hover:bg-dark-300 transition-colors border border-dark-300">
                  + Add screenshot
                </button>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors">
                {editIdx ? "Update" : "Add Project"}
              </button>
              <button type="button" onClick={resetForm} className="px-6 py-2.5 rounded-xl bg-dark-200 text-muted text-sm font-medium hover:bg-dark-300 transition-colors border border-dark-300">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-dark-100 border border-dark-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <div key={project.id} className="flex items-center justify-between p-5 rounded-2xl bg-dark-100 border border-dark-200 hover:border-dark-300 transition-all">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-white font-heading font-bold truncate">{project.title}</h3>
                  <span className="px-2 py-0.5 rounded-lg bg-accent/10 text-accent text-xs font-medium shrink-0">
                    {categories.find((c) => c.id === project.category)?.label || project.category}
                  </span>
                  {project.subProjects && project.subProjects.length > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-green-500/10 text-green-400 text-xs font-medium shrink-0">
                      {project.subProjects.length} mini projects
                    </span>
                  )}
                </div>
                <p className="text-muted text-sm truncate">{project.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {normalizeTechnologies(project.technologies).map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-md bg-dark-200 text-light-400 dark:text-muted text-xs">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4 shrink-0">
                <button onClick={() => startEdit(project)} className="p-2 rounded-lg text-muted hover:text-white hover:bg-dark-200 transition-all" title="Edit">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button onClick={() => handleDelete(project.id)} className="p-2 rounded-lg text-muted hover:text-red-400 hover:bg-red-400/10 transition-all" title="Delete">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
