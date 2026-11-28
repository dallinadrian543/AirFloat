import React, { useState } from 'react';
import {
  AirFloatSettings,
  AirPlaySenderDevice,
  RaopLogEntry,
  TrackItem,
} from '../types';

interface AirPlaySenderPanelProps {
  settings: AirFloatSettings;
  isStreaming: boolean;
  isPlaying: boolean;
  senderDevice: AirPlaySenderDevice;
  onChangeSenderDevice: (d: AirPlaySenderDevice) => void;
  tracks: TrackItem[];
  currentTrackIndex: number;
  onSelectTrack: (idx: number) => void;
  onUploadAudio: (file: File) => void;
  sourceVolume: number;
  onChangeSourceVolume: (vol: number) => void;
  onConnect: (passwordAttempt: string) => string | null;
  onDisconnect: () => void;
  onTogglePlayPause: () => void;
  logs: RaopLogEntry[];
  wakeLockActive: boolean;
}

export const AirPlaySenderPanel: React.FC<AirPlaySenderPanelProps> = ({
  settings,
  isStreaming,
  isPlaying,
  senderDevice,
  onChangeSenderDevice,
  tracks,
  currentTrackIndex,
  onSelectTrack,
  onUploadAudio,
  sourceVolume,
  onChangeSourceVolume,
  onConnect,
  onDisconnect,
  onTogglePlayPause,
  logs,
  wakeLockActive,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const receiverName = settings.name.trim() || 'AirFloat';
  const effectiveVolume = settings.ignoreSourceVolume ? 1 : sourceVolume;

  const handleConnectClick = () => {
    const err = onConnect(passwordInput);
    setAuthError(err);
  };

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 420,
        backgroundColor: '#16181d',
        border: '1px solid #2a2d36',
        borderRadius: 16,
        padding: 20,
        color: '#e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#ffffff' }}>
            AirPlay Sender &amp; RAOP Simulator
          </div>
          <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>
            Target: <strong style={{ color: '#f3f4f6' }}>{receiverName}</strong> (_raop._tcp:5000)
          </div>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            padding: '4px 9px',
            borderRadius: 999,
            backgroundColor: isStreaming ? 'rgba(16,185,129,0.16)' : 'rgba(107,114,128,0.2)',
            color: isStreaming ? '#34d399' : '#9ca3af',
            border: `1px solid ${isStreaming ? 'rgba(52,211,153,0.35)' : 'rgba(156,163,175,0.25)'}`,
          }}
        >
          {isStreaming ? (isPlaying ? 'Streaming' : 'Paused') : 'Standby'}
        </span>
      </div>

      {/* Sender Device Picker */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', marginBottom: 6 }}>
          SENDER DEVICE
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {(['iTunes', 'iPad', 'iPhone'] as AirPlaySenderDevice[]).map((dev) => {
            const active = senderDevice === dev;
            return (
              <button
                key={dev}
                type="button"
                onClick={() => onChangeSenderDevice(dev)}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: active ? '1px solid #38bdf8' : '1px solid #2d313c',
                  backgroundColor: active ? 'rgba(56,189,248,0.14)' : '#1e2128',
                  color: active ? '#38bdf8' : '#d1d5db',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {dev}
              </button>
            );
          })}
        </div>
      </div>

      {/* Authentication Password Prompt (when receiver requires password) */}
      {!isStreaming && settings.authenticationEnabled && (
        <div>
          <label
            htmlFor="sender-password"
            style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#9ca3af', marginBottom: 6 }}
          >
            RECEIVER PASSWORD REQUIRED
          </label>
          <input
            id="sender-password"
            type="password"
            value={passwordInput}
            onChange={(e) => {
              setPasswordInput(e.target.value);
              setAuthError(null);
            }}
            placeholder="Enter AirFloat password..."
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: 8,
              border: '1px solid #374151',
              backgroundColor: '#111317',
              color: '#ffffff',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>
      )}

      {authError && (
        <div
          style={{
            fontSize: 12,
            color: '#fca5a5',
            backgroundColor: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 8,
            padding: '8px 10px',
          }}
        >
          {authError}
        </div>
      )}

      {/* Connect / Disconnect */}
      <div style={{ display: 'flex', gap: 8 }}>
        {!isStreaming ? (
          <button
            type="button"
            onClick={handleConnectClick}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: '#0284c7',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Connect {senderDevice} to {receiverName}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onTogglePlayPause}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid #374151',
                backgroundColor: '#1f242d',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {isPlaying ? 'Pause Stream' : 'Resume Stream'}
            </button>
            <button
              type="button"
              onClick={onDisconnect}
              style={{
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid rgba(239,68,68,0.4)',
                backgroundColor: 'rgba(239,68,68,0.12)',
                color: '#f87171',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Disconnect
            </button>
          </>
        )}
      </div>

      {/* Track Selector + Local Audio File Cast */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af' }}>
            AUDIO TRACKS (ALAC / WEB AUDIO)
          </span>
          <label
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#38bdf8',
              cursor: 'pointer',
            }}
          >
            + Load Audio File
            <input
              type="file"
              accept="audio/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadAudio(file);
              }}
            />
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {tracks.map((track, idx) => {
            const selected = idx === currentTrackIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                style={{
                  textAlign: 'left',
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: selected ? '1px solid #38bdf8' : '1px solid #262932',
                  backgroundColor: selected ? 'rgba(56,189,248,0.1)' : '#1c1e25',
                  color: '#f3f4f6',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ overflow: 'hidden', paddingRight: 8 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {track.title}
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af' }}>{track.artist}</div>
                </div>
                <span style={{ fontSize: 11, color: selected ? '#38bdf8' : '#6b7280' }}>
                  {selected && isStreaming ? 'Active' : 'Select'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Source Volume Slider */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            fontWeight: 700,
            color: '#9ca3af',
            marginBottom: 4,
          }}
        >
          <span>SOURCE VOLUME</span>
          <span>
            {Math.round(sourceVolume * 100)}%
            {settings.ignoreSourceVolume
              ? ' (Ignored by receiver -> 100%)'
              : ` -> Output ${Math.round(effectiveVolume * 100)}%`}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={sourceVolume}
          onChange={(e) => onChangeSourceVolume(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#38bdf8' }}
        />
      </div>

      {/* Receiver Capabilities / Wake Lock */}
      <div
        style={{
          fontSize: 11,
          color: '#9ca3af',
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: '1px solid #262932',
          paddingTop: 10,
        }}
      >
        <span>Screen Wake Lock: {wakeLockActive ? 'Active' : 'Idle'}</span>
        <span>Viewport: iPhone 6s (375×667)</span>
      </div>

      {/* RAOP / DACP Protocol Log */}
      <div
        style={{
          backgroundColor: '#0e1014',
          border: '1px solid #242730',
          borderRadius: 8,
          padding: 10,
          height: 128,
          overflowY: 'auto',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 11,
          lineHeight: 1.45,
        }}
      >
        {logs.map((entry) => (
          <div key={entry.id} style={{ color: '#9ca3af' }}>
            <span style={{ color: '#6b7280' }}>[{entry.timestamp}] </span>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>{entry.protocol}</span>{' '}
            <span style={{ color: '#e5e7eb' }}>{entry.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
