import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useProjectStore } from "../stores/projectStore";

export default function Dashboard() {
  const { projects, loading, error, fetchProjects } = useProjectStore();

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
        <h1 className="text-lg font-semibold">AI Presentation Video Generator</h1>
        <Link
          to="/new"
          className="rounded-md bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500"
        >
          + New Project
        </Link>
      </header>

      <main className="px-6 py-8">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-neutral-400">
          Projects
        </h2>

        {loading && <p className="text-neutral-400">Loading projects…</p>}
        {error && (
          <p className="text-red-400">
            Could not reach the server: {error}
          </p>
        )}
        {!loading && !error && projects.length === 0 && (
          <p className="text-neutral-500">No projects yet. Create one to get started.</p>
        )}

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project._id}>
              <Link
                to={`/projects/${project._id}`}
                className="block rounded-lg border border-neutral-800 bg-neutral-900 p-4 hover:border-violet-600"
              >
                <p className="font-medium">{project.name}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {project.language} · {project.style} · {project.status}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
