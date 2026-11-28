import React, { useState } from 'react';
import { AirFloatSettings } from '../types';
import { AirFloatSwitch } from './AirFloatSwitch';

interface SettingsViewProps {
  settings: AirFloatSettings;
  onUpdate: (next: AirFloatSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate }) => {
  const [focusedField, setFocusedField] = useState<'name' | 'password' | null>(null);
  const [shakingAuth, setShakingAuth] = useState(false);

  const handleAuthToggle = (nextOn: boolean) => {
    if (nextOn && settings.password.trim().length === 0) {
      // Exact behavior from SettingsViewController.m lines 153-158: shake & revert
      setShakingAuth(true);
      onUpdate({ ...settings, authenticationEnabled: true });
      window.setTimeout(() => {
        setShakingAuth(false);
        onUpdate({ ...settings, authenticationEnabled: false });
      }, 480);
      return;
    }
    onUpdate({ ...settings, authenticationEnabled: nextOn });
  };

  const subScreenDisabled = !settings.keepScreenLit;

  const groupStyle: React.CSSProperties = {
    position: 'relative',
    width: 300,
    margin: '0 auto',
    backgroundImage: 'url(/assets/SettingsGroupBackground@2x.png)',
    backgroundSize: '100% 100%',
    borderRadius: 6,
  };

  const sectionLabelStyle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 700,
    color: '#ffffff',
    textShadow: '0 1px 1px rgba(0,0,0,0.5)',
    margin: '0 0 6px 19px',
    letterSpacing: '0.02em',
  };

  return (
    <div
      className="airfloat-scrollview"
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 20,
        paddingBottom: 28,
      }}
    >
      <div style={{ width: 320 }}>
        {/* NAME */}
        <div style={sectionLabelStyle}>NAME</div>
        <div style={{ ...groupStyle, height: 50, padding: '12px 10px' }}>
          <div style={{ position: 'relative', width: 280, height: 25 }}>
            <img
              src="/assets/SettingsInputBackground@2x.png"
              alt=""
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            />
            <img
              src="/assets/SettingsInputHighlightedBackground@2x.png"
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                opacity: focusedField === 'name' ? 1 : 0,
                transition: 'opacity 0.3s ease-out',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              value={settings.name}
              placeholder="AirFloat"
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => onUpdate({ ...settings, name: e.target.value })}
              style={{
                position: 'relative',
                width: '100%',
                height: 25,
                padding: '0 26px 0 8px',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#ffffff',
                fontSize: 13,
                fontFamily: 'inherit',
              }}
            />
            {(focusedField === 'name' || settings.name.length > 0) && (
              <button
                type="button"
                aria-label="Clear receiver name"
                onClick={() => onUpdate({ ...settings, name: '' })}
                style={{
                  position: 'absolute',
                  right: 6,
                  top: 6,
                  width: 13,
                  height: 13,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <img
                  src="/assets/SettingsInputClearButton@2x.png"
                  alt=""
                  style={{ width: 13, height: 13, display: 'block' }}
                />
              </button>
            )}
          </div>
        </div>

        {/* AUTHENTICATION */}
        <div style={{ ...sectionLabelStyle, marginTop: 18 }}>AUTHENTICATION</div>
        <div
          style={{
            ...groupStyle,
            height: 50,
            padding: '12px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div
            className={shakingAuth ? 'airfloat-shake' : undefined}
            style={{ position: 'relative', width: 184, height: 25 }}
          >
            <img
              src="/assets/SettingsInputBackground@2x.png"
              alt=""
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            />
            <img
              src="/assets/SettingsInputHighlightedBackground@2x.png"
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                opacity: focusedField === 'password' ? 1 : 0,
                transition: 'opacity 0.3s ease-out',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              value={settings.password}
              placeholder="Password"
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => {
                const nextPwd = e.target.value;
                onUpdate({
                  ...settings,
                  password: nextPwd,
                  authenticationEnabled: nextPwd.length > 0,
                });
              }}
              style={{
                position: 'relative',
                width: '100%',
                height: 25,
                padding: '0 24px 0 8px',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#ffffff',
                fontSize: 13,
                fontFamily: 'inherit',
              }}
            />
            {settings.password.length > 0 && (
              <button
                type="button"
                aria-label="Clear password"
                onClick={() =>
                  onUpdate({
                    ...settings,
                    password: '',
                    authenticationEnabled: false,
                  })
                }
                style={{
                  position: 'absolute',
                  right: 6,
                  top: 6,
                  width: 13,
                  height: 13,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                }}
              >
                <img
                  src="/assets/SettingsInputClearButton@2x.png"
                  alt=""
                  style={{ width: 13, height: 13, display: 'block' }}
                />
              </button>
            )}
          </div>

          <AirFloatSwitch
            checked={settings.authenticationEnabled}
            onChange={handleAuthToggle}
            ariaLabel="Authentication enabled"
          />
        </div>

        {/* PLAYBACK */}
        <div style={{ ...sectionLabelStyle, marginTop: 18 }}>PLAYBACK</div>
        <div
          style={{
            ...groupStyle,
            height: 50,
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontSize: 13,
              color: '#ffffff',
              textShadow: '0 1px 1px rgba(0,0,0,0.5)',
            }}
          >
            Ignore source volume
          </span>
          <AirFloatSwitch
            checked={settings.ignoreSourceVolume}
            onChange={(val) => onUpdate({ ...settings, ignoreSourceVolume: val })}
            ariaLabel="Ignore source volume"
          />
        </div>

        {/* SCREEN */}
        <div style={{ ...sectionLabelStyle, marginTop: 18 }}>SCREEN</div>
        <div
          style={{
            ...groupStyle,
            height: 118,
            padding: '12px 10px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontSize: 13,
                color: '#ffffff',
                textShadow: '0 1px 1px rgba(0,0,0,0.5)',
              }}
            >
              Keep screen lit
            </span>
            <AirFloatSwitch
              checked={settings.keepScreenLit}
              onChange={(val) => onUpdate({ ...settings, keepScreenLit: val })}
              ariaLabel="Keep screen lit"
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: subScreenDisabled ? 0.3 : 1,
              transition: 'opacity 0.3s ease-out',
            }}
          >
            <span
              style={{
                fontSize: 13,
                color: '#ffffff',
                textShadow: '0 1px 1px rgba(0,0,0,0.5)',
              }}
            >
              Only while receiving
            </span>
            <AirFloatSwitch
              checked={settings.keepScreenLitOnlyWhenReceiving}
              disabled={subScreenDisabled}
              onChange={(val) =>
                onUpdate({ ...settings, keepScreenLitOnlyWhenReceiving: val })
              }
              ariaLabel="Only while receiving"
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: subScreenDisabled ? 0.3 : 1,
              transition: 'opacity 0.3s ease-out',
            }}
          >
            <span
              style={{
                fontSize: 13,
                color: '#ffffff',
                textShadow: '0 1px 1px rgba(0,0,0,0.5)',
              }}
            >
              Only when charging or full
            </span>
            <AirFloatSwitch
              checked={settings.keepScreenLitOnlyWhenConnectedToPower}
              disabled={subScreenDisabled}
              onChange={(val) =>
                onUpdate({ ...settings, keepScreenLitOnlyWhenConnectedToPower: val })
              }
              ariaLabel="Only when charging or full"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
