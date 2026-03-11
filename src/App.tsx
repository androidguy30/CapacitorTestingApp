import { useState } from 'react';
import type { AppScreen, VercelDeployment } from './types';
import { useVercel } from './hooks/useVercel';
import { useDeviceInfo } from './hooks/useDeviceInfo';
import { SetupScreen } from './components/SetupScreen';
import { DeploymentList } from './components/DeploymentList';
import { TestingScreen } from './components/TestingScreen';
import './App.css';

function App() {
  const {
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
    refresh,
  } = useVercel();

  const { deviceInfo, networkStatus } = useDeviceInfo();

  const [screen, setScreen] = useState<AppScreen>(token ? 'deployments' : 'setup');
  const [selectedDeployment, setSelectedDeployment] =
    useState<VercelDeployment | null>(null);

  const handleTokenSubmit = (t: string) => {
    setToken(t);
    setScreen('deployments');
  };

  const handleLogout = () => {
    setToken('');
    setScreen('setup');
  };

  const handleSelectDeployment = (d: VercelDeployment) => {
    setSelectedDeployment(d);
    setScreen('testing');
  };

  const handleBackToList = () => {
    setSelectedDeployment(null);
    setScreen('deployments');
  };

  switch (screen) {
    case 'setup':
      return (
        <SetupScreen onTokenSubmit={handleTokenSubmit} existingToken={token} />
      );

    case 'deployments':
      return (
        <DeploymentList
          deployments={deployments}
          projects={projects}
          loading={loading}
          error={error}
          selectedProject={selectedProject}
          filterTarget={filterTarget}
          onSelectProject={setSelectedProject}
          onFilterTarget={setFilterTarget}
          onSelectDeployment={handleSelectDeployment}
          onRefresh={refresh}
          onLogout={handleLogout}
        />
      );

    case 'testing':
      return selectedDeployment ? (
        <TestingScreen
          deployment={selectedDeployment}
          deviceInfo={deviceInfo}
          networkStatus={networkStatus}
          onBack={handleBackToList}
        />
      ) : null;
  }
}

export default App;
