import type { VercelDeployment, VercelProject } from '../types';
import { formatDeploymentTime } from '../vercel-api';

interface DeploymentListProps {
  deployments: VercelDeployment[];
  projects: VercelProject[];
  loading: boolean;
  error: string | null;
  selectedProject: string;
  filterTarget: string;
  onSelectProject: (id: string) => void;
  onFilterTarget: (target: string) => void;
  onSelectDeployment: (deployment: VercelDeployment) => void;
  onRefresh: () => void;
  onLogout: () => void;
}

function StateIndicator({ state }: { state: VercelDeployment['state'] }) {
  const colors: Record<string, string> = {
    READY: '#50e3c2',
    ERROR: '#e00',
    BUILDING: '#f5a623',
    QUEUED: '#999',
    CANCELED: '#666',
    INITIALIZING: '#0070f3',
  };

  return (
    <span
      className="state-dot"
      style={{ backgroundColor: colors[state] ?? '#999' }}
      title={state}
    />
  );
}

export function DeploymentList({
  deployments,
  projects,
  loading,
  error,
  selectedProject,
  filterTarget,
  onSelectProject,
  onFilterTarget,
  onSelectDeployment,
  onRefresh,
  onLogout,
}: DeploymentListProps) {
  return (
    <div className="deployment-list-screen">
      <header className="app-header">
        <h1>Deployments</h1>
        <div className="header-actions">
          <button className="btn-icon" onClick={onRefresh} title="Refresh">
            &#8635;
          </button>
          <button className="btn-icon btn-logout" onClick={onLogout} title="Logout">
            &#9211;
          </button>
        </div>
      </header>

      <div className="filters">
        <select
          value={selectedProject}
          onChange={(e) => onSelectProject(e.target.value)}
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={filterTarget}
          onChange={(e) => onFilterTarget(e.target.value)}
        >
          <option value="">All Targets</option>
          <option value="production">Production</option>
          <option value="staging">Preview</option>
        </select>
      </div>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={onRefresh}>Retry</button>
        </div>
      )}

      {loading && <div className="loading-spinner" />}

      <div className="deployment-cards">
        {deployments.map((d) => (
          <button
            key={d.uid}
            className="deployment-card"
            onClick={() => onSelectDeployment(d)}
            disabled={d.state !== 'READY'}
          >
            <div className="card-top">
              <StateIndicator state={d.state} />
              <span className="deployment-name">{d.name}</span>
              <span className="deployment-target">
                {d.target === 'production' ? 'PROD' : 'PREVIEW'}
              </span>
            </div>
            <div className="card-url">{d.url}</div>
            {d.meta?.githubCommitMessage && (
              <div className="card-commit">
                {d.meta.githubCommitMessage.slice(0, 60)}
              </div>
            )}
            <div className="card-time">{formatDeploymentTime(d.created)}</div>
          </button>
        ))}

        {!loading && deployments.length === 0 && (
          <div className="empty-state">
            <p>No deployments found.</p>
            <p>Try changing the filters or check your token permissions.</p>
          </div>
        )}
      </div>
    </div>
  );
}
