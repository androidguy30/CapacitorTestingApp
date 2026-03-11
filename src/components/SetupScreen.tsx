import { useState } from 'react';

interface SetupScreenProps {
  onTokenSubmit: (token: string) => void;
  existingToken: string;
}

export function SetupScreen({ onTokenSubmit, existingToken }: SetupScreenProps) {
  const [token, setToken] = useState(existingToken);
  const [showToken, setShowToken] = useState(false);

  return (
    <div className="setup-screen">
      <div className="setup-card">
        <div className="setup-icon">&#9889;</div>
        <h1>Capacitor Vercel Tester</h1>
        <p className="setup-description">
          Test your Vercel deployments on real mobile devices. Enter your Vercel
          API token to get started.
        </p>

        <div className="token-input-group">
          <label htmlFor="token-input">Vercel API Token</label>
          <div className="token-input-wrapper">
            <input
              id="token-input"
              type={showToken ? 'text' : 'password'}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter your Vercel API token..."
              autoComplete="off"
            />
            <button
              className="toggle-visibility"
              onClick={() => setShowToken(!showToken)}
              type="button"
              aria-label={showToken ? 'Hide token' : 'Show token'}
            >
              {showToken ? '🙈' : '👁'}
            </button>
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={() => onTokenSubmit(token.trim())}
          disabled={!token.trim()}
        >
          Connect to Vercel
        </button>

        <div className="setup-help">
          <h3>How to get your token:</h3>
          <ol>
            <li>Go to <strong>vercel.com/account/tokens</strong></li>
            <li>Click <strong>"Create"</strong></li>
            <li>Name it and set scope</li>
            <li>Copy and paste it above</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
