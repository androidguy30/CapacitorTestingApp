export interface VercelDeployment {
  uid: string;
  name: string;
  url: string;
  created: number;
  state: 'READY' | 'ERROR' | 'BUILDING' | 'QUEUED' | 'CANCELED' | 'INITIALIZING';
  target: 'production' | 'staging' | null;
  meta?: {
    githubCommitMessage?: string;
    githubCommitRef?: string;
    githubRepo?: string;
  };
  inspectorUrl?: string;
}

export interface VercelProject {
  id: string;
  name: string;
  framework: string | null;
  updatedAt: number;
  latestDeployments?: VercelDeployment[];
}

export interface VercelListResponse<T> {
  deployments?: T[];
  projects?: T[];
  pagination?: {
    count: number;
    next: number | null;
    prev: number | null;
  };
}

export interface DeviceTestInfo {
  platform: string;
  model: string;
  operatingSystem: string;
  osVersion: string;
  manufacturer: string;
  isVirtual: boolean;
  webViewVersion: string;
}

export type AppScreen = 'setup' | 'deployments' | 'testing';
