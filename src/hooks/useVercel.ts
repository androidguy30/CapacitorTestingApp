import { useState, useEffect, useCallback } from 'react';
import type { VercelDeployment, VercelProject } from '../types';
import { fetchDeployments, fetchProjects } from '../vercel-api';

const TOKEN_KEY = 'vercel_api_token';

export function useVercel() {
  const [token, setTokenState] = useState<string>(() => {
    return localStorage.getItem(TOKEN_KEY) ?? '';
  });
  const [deployments, setDeployments] = useState<VercelDeployment[]>([]);
  const [projects, setProjects] = useState<VercelProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [filterTarget, setFilterTarget] = useState<string>('');

  const setToken = useCallback((t: string) => {
    setTokenState(t);
    if (t) {
      localStorage.setItem(TOKEN_KEY, t);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, []);

  const loadProjects = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchProjects(token);
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects:', err);
    }
  }, [token]);

  const loadDeployments = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDeployments(token, {
        limit: 30,
        projectId: selectedProject || undefined,
        target: filterTarget || undefined,
      });
      setDeployments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [token, selectedProject, filterTarget]);

  useEffect(() => {
    if (token) {
      loadProjects();
      loadDeployments();
    }
  }, [token, loadProjects, loadDeployments]);

  return {
    token,
    setToken,
    deployments,
    projects,
    loading,
    error,
    selectedProject,
    setSelectedProject,
    filterTarget,
    setFilterTarget,
    refresh: loadDeployments,
  };
}
