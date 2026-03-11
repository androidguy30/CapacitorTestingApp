import type { VercelDeployment, VercelProject, VercelListResponse } from './types';

const VERCEL_API_BASE = 'https://api.vercel.com';

export async function fetchDeployments(
  token: string,
  options: { limit?: number; projectId?: string; target?: string } = {}
): Promise<VercelDeployment[]> {
  const params = new URLSearchParams();
  params.set('limit', String(options.limit ?? 20));
  if (options.projectId) params.set('projectId', options.projectId);
  if (options.target) params.set('target', options.target);

  const res = await fetch(`${VERCEL_API_BASE}/v6/deployments?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Vercel API error (${res.status}): ${body}`);
  }

  const data: VercelListResponse<VercelDeployment> = await res.json();
  return data.deployments ?? [];
}

export async function fetchProjects(token: string): Promise<VercelProject[]> {
  const res = await fetch(`${VERCEL_API_BASE}/v9/projects?limit=50`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Vercel API error (${res.status}): ${body}`);
  }

  const data: VercelListResponse<VercelProject> = await res.json();
  return data.projects ?? [];
}

export function getDeploymentUrl(deployment: VercelDeployment): string {
  return `https://${deployment.url}`;
}

export function formatDeploymentTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
