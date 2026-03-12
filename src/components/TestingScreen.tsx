import { useState, useRef, useCallback } from 'react';
import { Browser } from '@capacitor/browser';
import type { VercelDeployment, DeviceTestInfo } from '../types';
import { getDeploymentUrl } from '../vercel-api';

interface TestingScreenProps {
  deployment: VercelDeployment;
  deviceInfo: DeviceTestInfo | null;
  networkStatus: string;
  onBack: () => void;
}

type ViewportSize = { width: number; height: number; label: string };

const VIEWPORTS: ViewportSize[] = [
  { width: 375, height: 812, label: 'iPhone SE' },
  { width: 390, height: 844, label: 'iPhone 14' },
  { width: 430, height: 932, label: 'iPhone 15 Pro Max' },
  { width: 360, height: 800, label: 'Android Small' },
  { width: 412, height: 915, label: 'Pixel 7' },
  { width: 768, height: 1024, label: 'iPad Mini' },
  { width: 0, height: 0, label: 'Full Screen' },
];

export function TestingScreen({
  deployment,
  deviceInfo,
  networkStatus,
  onBack,
}: TestingScreenProps) {
  const [currentViewport, setCurrentViewport] = useState<ViewportSize>(
    VIEWPORTS[VIEWPORTS.length - 1]
  );
  const [showInfo, setShowInfo] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeBlocked, setIframeBlocked] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const url = getDeploymentUrl(deployment);

  const reload = useCallback(() => {
    setIframeBlocked(false);
    setIframeKey((k) => k + 1);
  }, []);

  const openInBrowser = useCallback(async () => {
    try {
      await Browser.open({ url, presentationStyle: 'fullscreen' });
    } catch {
      window.open(url, '_blank');
    }
  }, [url]);

  const handleIframeError = useCallback(() => {
    setIframeBlocked(true);
  }, []);

  const getIframeStyle = (): React.CSSProperties => {
    if (currentViewport.width === 0) {
      return { width: '100%', height: '100%' };
    }
    const w = isLandscape ? currentViewport.height : currentViewport.width;
    const h = isLandscape ? currentViewport.width : currentViewport.height;
    return {
      width: `${w}px`,
      height: `${h}px`,
      maxWidth: '100%',
      maxHeight: '100%',
    };
  };

  return (
    <div className="testing-screen">
      <header className="testing-header">
        <button className="btn-icon" onClick={onBack}>
          &#8592;
        </button>
        <div className="testing-title">
          <span className="deployment-name">{deployment.name}</span>
          <span className="deployment-target-badge">
            {deployment.target === 'production' ? 'PROD' : 'PREVIEW'}
          </span>
        </div>
        <div className="testing-actions">
          <button className="btn-icon" onClick={openInBrowser} title="Open in Browser">
            &#8599;
          </button>
          <button className="btn-icon" onClick={reload} title="Reload">
            &#8635;
          </button>
          <button
            className="btn-icon"
            onClick={() => setIsLandscape(!isLandscape)}
            title="Toggle Orientation"
          >
            &#8634;
          </button>
          <button
            className="btn-icon"
            onClick={() => setShowInfo(!showInfo)}
            title="Device Info"
          >
            &#9432;
          </button>
        </div>
      </header>

      <div className="viewport-selector">
        {VIEWPORTS.map((v) => (
          <button
            key={v.label}
            className={`viewport-btn ${currentViewport.label === v.label ? 'active' : ''}`}
            onClick={() => setCurrentViewport(v)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {showInfo && deviceInfo && (
        <div className="device-info-panel">
          <h3>Device Info</h3>
          <table>
            <tbody>
              <tr><td>Platform</td><td>{deviceInfo.platform}</td></tr>
              <tr><td>Model</td><td>{deviceInfo.model}</td></tr>
              <tr><td>OS</td><td>{deviceInfo.operatingSystem} {deviceInfo.osVersion}</td></tr>
              <tr><td>Manufacturer</td><td>{deviceInfo.manufacturer}</td></tr>
              <tr><td>Virtual</td><td>{deviceInfo.isVirtual ? 'Yes' : 'No'}</td></tr>
              <tr><td>WebView</td><td>{deviceInfo.webViewVersion}</td></tr>
              <tr><td>Network</td><td>{networkStatus}</td></tr>
            </tbody>
          </table>
          <h3>Deployment</h3>
          <table>
            <tbody>
              <tr><td>URL</td><td className="mono">{url}</td></tr>
              <tr><td>State</td><td>{deployment.state}</td></tr>
              <tr><td>Target</td><td>{deployment.target ?? 'N/A'}</td></tr>
              {deployment.meta?.githubCommitRef && (
                <tr><td>Branch</td><td>{deployment.meta.githubCommitRef}</td></tr>
              )}
              {deployment.meta?.githubCommitMessage && (
                <tr><td>Commit</td><td>{deployment.meta.githubCommitMessage}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="iframe-container">
        {iframeBlocked ? (
          <div className="iframe-blocked">
            <div className="blocked-icon">&#128683;</div>
            <h2>Iframe Blocked by CSP</h2>
            <p>
              This deployment has <code>frame-ancestors 'none'</code> set in its
              Content Security Policy, which prevents it from loading in an iframe.
            </p>
            <div className="blocked-actions">
              <button className="btn-primary" onClick={openInBrowser}>
                Open in In-App Browser
              </button>
              <button className="btn-secondary" onClick={reload}>
                Retry in Iframe
              </button>
            </div>
            <div className="blocked-help">
              <h4>To enable iframe testing, add this to your project's <code>vercel.json</code>:</h4>
              <pre>{`{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "frame-ancestors 'self' *;"
        },
        {
          "key": "X-Frame-Options",
          "value": "ALLOWALL"
        }
      ]
    }
  ]
}`}</pre>
            </div>
          </div>
        ) : (
          <>
            <div className="iframe-wrapper" style={getIframeStyle()}>
              <iframe
                key={iframeKey}
                ref={iframeRef}
                src={url}
                title={`Testing ${deployment.name}`}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
                onError={handleIframeError}
                onLoad={() => {
                  // Detect CSP block: if iframe loaded but is empty/error page
                  try {
                    const iframe = iframeRef.current;
                    if (iframe) {
                      // Cross-origin access will throw — that's expected and fine.
                      // CSP blocks show as about:blank or error pages.
                      const loc = iframe.contentWindow?.location?.href;
                      if (loc === 'about:blank' || loc?.startsWith('chrome-error://')) {
                        setIframeBlocked(true);
                      }
                    }
                  } catch {
                    // Cross-origin — iframe loaded successfully
                  }
                }}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </div>
            {currentViewport.width > 0 && (
              <div className="viewport-label">
                {currentViewport.label} &mdash;{' '}
                {isLandscape
                  ? `${currentViewport.height}×${currentViewport.width}`
                  : `${currentViewport.width}×${currentViewport.height}`}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
