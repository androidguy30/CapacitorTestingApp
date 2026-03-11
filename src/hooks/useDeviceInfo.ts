import { useState, useEffect } from 'react';
import { Device } from '@capacitor/device';
import { Network } from '@capacitor/network';
import type { DeviceTestInfo } from '../types';

export function useDeviceInfo() {
  const [deviceInfo, setDeviceInfo] = useState<DeviceTestInfo | null>(null);
  const [networkStatus, setNetworkStatus] = useState<string>('unknown');

  useEffect(() => {
    async function loadInfo() {
      try {
        const info = await Device.getInfo();
        setDeviceInfo({
          platform: info.platform,
          model: info.model,
          operatingSystem: info.operatingSystem,
          osVersion: info.osVersion,
          manufacturer: info.manufacturer,
          isVirtual: info.isVirtual,
          webViewVersion: info.webViewVersion,
        });
      } catch {
        setDeviceInfo({
          platform: 'web',
          model: navigator.userAgent,
          operatingSystem: navigator.platform,
          osVersion: '',
          manufacturer: '',
          isVirtual: false,
          webViewVersion: '',
        });
      }
    }

    async function loadNetwork() {
      try {
        const status = await Network.getStatus();
        setNetworkStatus(
          status.connected ? `${status.connectionType}` : 'offline'
        );
      } catch {
        setNetworkStatus('unknown');
      }
    }

    loadInfo();
    loadNetwork();

    const listener = Network.addListener('networkStatusChange', (status) => {
      setNetworkStatus(
        status.connected ? `${status.connectionType}` : 'offline'
      );
    });

    return () => {
      listener.then((l) => l.remove());
    };
  }, []);

  return { deviceInfo, networkStatus };
}
