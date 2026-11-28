import React, { useState } from 'react';
import { AirFloatSettings, TrackItem } from '../types';
import { AirFloatAdView } from './AirFloatAdView';
import { ScrollingLabel } from './ScrollingLabel';
import { SettingsView } from './SettingsView';
import { SupportView } from './SupportView';

type OverlayMode = 'none' | 'settings' | 'support';

interface ReceiverDeviceProps {
  settings: AirFloatSettings;
  onUpdateSettings: (next: AirFloatSettings) => void;
  isStreaming: boolean;
  isPlaying: boolean;
  currentTrack: TrackItem | null;
  dacpAvailable: boolean;
  onPrev: () => void;
  onPlayPause: () => void;
  onNext: () => void;
  serverMalfunction?: boolean;
}

export const ReceiverDevice: React.FC<ReceiverDeviceProps> = ({
  settings,
  onUpdateSettings,
  isStreaming,
  isPlaying,
  currentTrack,
  dacpAvailable,
  onPrev,
  onPlayPause,
  onNext,
  serverMalfunction = false,
}) => {
  const [overlay, setOverlay] = useState<OverlayMode>('none');
  const [settingsPressed, setSettingsPressed] = useState(false);
  const [supportPressed, setSupportPressed] = useState(false);

  const toggleSettings = () => {
    setOverlay((prev) => (prev === 'settings' ? 'none' : 'settings'));
  };

  const toggleSupport = () => {
    setOverlay((prev) => (prev === 'support' ? 'none' : 'support'));
  };

  const showOverlay = overlay !== 'none';
  const artworkSrc = currentTrack?.artworkDataUrl || '/assets/NoArtwork@2x~iphone.png';
  const topBarHeight = isStreaming ? 96 : 48;

  const barButtonStyle = (pressed: boolean, disabled: boolean): React.CSSProperties => ({
    width: 61,
    height: 30,
    border: 'none',
    padding: 0,
    backgroundColor: 'transparent',
    backgroundImage: `url(${
      pressed ? '/assets/BarButtonHighlighted@2x.png' : '/assets/BarButton@2x.png'
    })`,
    backgroundSize: '100% 100%',
    color: pressed ? '#ffffff' : 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: 700,
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0 : 1,
    pointerEvents: disabled ? 'none' : 'auto',
    transition: 'opacity 0.3s ease-out',
    textShadow: '0 -1px 0 rgba(0,0,0,0.4)',
  });

  return (
    <div
      style={{
        position: 'relative',
        width: 375,
        height: 667,
        backgroundColor: '#000000',
        overflow: 'hidden',
        borderRadius: 34,
        border: '10px solid #1c1e24',
        boxShadow:
          '0 24px 60px rgba(0,0,0,0.65), inset 0 0 0 1px rgba(255,255,255,0.08)',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {/* iOS Status Bar (20px) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 20,
          backgroundColor: '#000000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 10px',
          fontSize: 11,
          fontWeight: 600,
          color: '#ffffff',
          zIndex: 40,
        }}
      >
        <span>••••• Wi-Fi</span>
        <span>AirFloat</span>
        <span>100%</span>
      </div>

      {/* Main Container View (375 x 647 below 20px status bar, matching AppViewController.m) */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#000000',
          overflow: 'hidden',
        }}
      >
        {/* Malfunction background icon (visible only if server fails) */}
        {serverMalfunction && (
          <img
            src="/assets/Malfunction@2x.png"
            alt="Malfunction"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -60%)',
              width: 126,
              height: 112,
            }}
          />
        )}

        {/* Center Stage / Reflection View (top: 48, bottom: 96) */}
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 0,
            right: 0,
            bottom: 96,
            overflow: 'hidden',
            backgroundColor: '#1a1a1a',
          }}
        >
          {/* Standby Ad Slideshow */}
          <AirFloatAdView active={!isStreaming && !serverMalfunction} />

          {/* Active Streaming Artwork */}
          <img
            src={artworkSrc}
            alt={currentTrack ? `${currentTrack.title} artwork` : 'No Artwork'}
            style={{
              position: 'absolute',
              top: 48,
              left: 0,
              width: '100%',
              height: 'calc(100% - 48px)',
              objectFit: 'cover',
              opacity: isStreaming ? (showOverlay ? 0.5 : 1) : 0,
              transition: 'opacity 0.8s ease-out',
              pointerEvents: 'none',
            }}
          />

          {/* Blurred Artwork Backdrop when Overlay is Open while Streaming */}
          <img
            src={artworkSrc}
            alt=""
            style={{
              position: 'absolute',
              top: 48,
              left: 0,
              width: '100%',
              height: 'calc(100% - 48px)',
              objectFit: 'cover',
              filter: 'blur(14px)',
              transform: 'scale(1.08)',
              opacity: isStreaming && showOverlay ? 1 : 0,
              transition: 'opacity 0.3s ease-out',
              pointerEvents: 'none',
            }}
          />

          {/* Subtle AirFloatReflectionView mirror strip at bottom edge */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 28,
              background:
                'linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.55))',
              pointerEvents: 'none',
            }}
          />

          {/* Overlaid View Container (Settings / Support) */}
          <div
            style={{
              position: 'absolute',
              top: isStreaming ? 47 : 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.8)',
              opacity: showOverlay ? 1 : 0,
              pointerEvents: showOverlay ? 'auto' : 'none',
              transition: 'opacity 0.3s ease-out, top 0.5s ease-out',
              zIndex: 20,
            }}
          >
            {overlay === 'settings' && (
              <SettingsView settings={settings} onUpdate={onUpdateSettings} />
            )}
            {overlay === 'support' && <SupportView />}
          </div>
        </div>

        {/* Top Bar (expands 48px -> 96px when streaming) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: topBarHeight,
            overflow: 'hidden',
            transition: 'height 0.5s ease-out',
            zIndex: 30,
          }}
        >
          <img
            src="/assets/TopBar@2x.png"
            alt=""
            draggable={false}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: 96,
              objectFit: 'cover',
              objectPosition: 'top',
              pointerEvents: 'none',
            }}
          />

          {/* Settings / Close Button */}
          <button
            type="button"
            onClick={toggleSettings}
            onPointerDown={() => setSettingsPressed(true)}
            onPointerUp={() => setSettingsPressed(false)}
            onPointerLeave={() => setSettingsPressed(false)}
            style={{
              position: 'absolute',
              left: 10,
              top: 9,
              ...barButtonStyle(settingsPressed, overlay === 'support'),
            }}
          >
            {overlay === 'settings' ? 'Close' : 'Settings'}
          </button>

          {/* Support / Close Button */}
          <button
            type="button"
            onClick={toggleSupport}
            onPointerDown={() => setSupportPressed(true)}
            onPointerUp={() => setSupportPressed(false)}
            onPointerLeave={() => setSupportPressed(false)}
            style={{
              position: 'absolute',
              right: 10,
              top: 9,
              ...barButtonStyle(supportPressed, overlay === 'settings'),
            }}
          >
            {overlay === 'support' ? 'Close' : 'Support'}
          </button>

          {/* Track Title & Artist Name (bottom of expanded 96px top bar) */}
          <div
            style={{
              position: 'absolute',
              left: 10,
              right: 10,
              bottom: 5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0,
              pointerEvents: 'none',
            }}
          >
            <ScrollingLabel
              text={currentTrack?.title ?? ''}
              fontSize={15}
              fontWeight={700}
              visible={isStreaming}
            />
            <ScrollingLabel
              text={currentTrack?.artist ?? ''}
              fontSize={12}
              fontWeight={400}
              visible={isStreaming}
            />
          </div>
        </div>

        {/* Bottom Bar (96px height) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 96,
            zIndex: 30,
          }}
        >
          <img
            src="/assets/BottomBar@2x.png"
            alt=""
            draggable={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              pointerEvents: 'none',
            }}
          />

          {/* DACP Playback Controls */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 197,
              height: 67,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 20px',
              opacity: isStreaming && dacpAvailable ? 1 : 0,
              pointerEvents: isStreaming && dacpAvailable ? 'auto' : 'none',
              transition: 'opacity 0.6s ease-out',
            }}
          >
            <button
              type="button"
              aria-label="Previous Track"
              onClick={onPrev}
              style={{
                width: 31,
                height: 27,
                padding: 0,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
              }}
            >
              <img
                src="/assets/Prev@2x.png"
                alt="Previous"
                style={{ width: 31, height: 23, display: 'block', margin: '2px auto' }}
              />
            </button>

            <button
              type="button"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={onPlayPause}
              style={{
                width: 30,
                height: 27,
                padding: 0,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
              }}
            >
              <img
                src={isPlaying ? '/assets/Pause@2x.png' : '/assets/Play@2x.png'}
                alt={isPlaying ? 'Pause' : 'Play'}
                style={{ width: 30, height: 27, display: 'block' }}
              />
            </button>

            <button
              type="button"
              aria-label="Next Track"
              onClick={onNext}
              style={{
                width: 31,
                height: 27,
                padding: 0,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
              }}
            >
              <img
                src="/assets/Next@2x.png"
                alt="Next"
                style={{ width: 31, height: 23, display: 'block', margin: '2px auto' }}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
