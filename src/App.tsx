import React, { useCallback, useEffect, useRef, useState } from 'react';
import { airAudioEngine } from './audio/airAudioEngine';
import { AirPlaySenderPanel } from './components/AirPlaySenderPanel';
import { ReceiverDevice } from './components/ReceiverDevice';
import { DEMO_TRACKS } from './data/demoTracks';
import {
  AirFloatSettings,
  AirPlaySenderDevice,
  DEFAULT_SETTINGS,
  RaopLogEntry,
  TrackItem,
} from './types';

const STORAGE_KEY = 'airfloat.settings.v1';

function loadSettings(): AirFloatSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AirFloatSettings>(loadSettings);
  const [senderDevice, setSenderDevice] = useState<AirPlaySenderDevice>('iTunes');
  const [tracks, setTracks] = useState<TrackItem[]>(DEMO_TRACKS);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sourceVolume, setSourceVolume] = useState(0.8);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const [logs, setLogs] = useState<RaopLogEntry[]>(() => [
    {
      id: 'init-1',
      timestamp: nowTime(),
      protocol: 'mDNS',
      message: `Advertising "${loadSettings().name || 'AirFloat'}" (_raop._tcp port 5000)`,
    },
  ]);

  const appendLog = useCallback(
    (protocol: RaopLogEntry['protocol'], message: string) => {
      setLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: nowTime(),
          protocol,
          message,
        },
        ...prev.slice(0, 39),
      ]);
    },
    []
  );

  const currentTrack = tracks[trackIndex] ?? tracks[0];

  const handleUpdateSettings = useCallback(
    (next: AirFloatSettings) => {
      setSettings(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      if (next.name !== settings.name) {
        appendLog('mDNS', `Updated Bonjour name -> "${next.name || 'AirFloat'}"`);
      }
      if (next.ignoreSourceVolume !== settings.ignoreSourceVolume) {
        appendLog(
          'RTSP',
          `ignore_source_volume=${next.ignoreSourceVolume ? 'true' : 'false'}`
        );
      }
    },
    [settings.name, settings.ignoreSourceVolume, appendLog]
  );

  // Sync audio volume with ignoreSourceVolume setting
  useEffect(() => {
    airAudioEngine.setVolume(settings.ignoreSourceVolume ? 1.0 : sourceVolume);
  }, [sourceVolume, settings.ignoreSourceVolume]);

  // Sync Screen Wake Lock API (equivalent to idleTimerDisabled in AppViewController.m)
  useEffect(() => {
    const shouldKeepLit =
      settings.keepScreenLit &&
      (!settings.keepScreenLitOnlyWhenReceiving || isStreaming);

    let cancelled = false;
    const syncWakeLock = async () => {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (shouldKeepLit && nav.wakeLock) {
        try {
          if (!wakeLockRef.current) {
            const sentinel = await nav.wakeLock.request('screen');
            if (!cancelled) {
              wakeLockRef.current = sentinel;
              setWakeLockActive(true);
            } else {
              await sentinel.release();
            }
          }
        } catch {
          setWakeLockActive(false);
        }
      } else {
        if (wakeLockRef.current) {
          try {
            await wakeLockRef.current.release();
          } catch {
            // Ignore
          }
          wakeLockRef.current = null;
        }
        setWakeLockActive(false);
      }
    };
    void syncWakeLock();

    return () => {
      cancelled = true;
    };
  }, [settings.keepScreenLit, settings.keepScreenLitOnlyWhenReceiving, isStreaming]);

  // Sync MediaSession API (equivalent to MPNowPlayingInfoCenter in AppViewController.m)
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    if (isStreaming && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album,
        artwork: currentTrack.artworkDataUrl
          ? [{ src: currentTrack.artworkDataUrl, sizes: '512x512', type: 'image/svg+xml' }]
          : [],
      });
    } else {
      navigator.mediaSession.metadata = null;
    }
  }, [isStreaming, currentTrack]);

  const handleConnect = (passwordAttempt: string): string | null => {
    if (settings.authenticationEnabled && passwordAttempt !== settings.password) {
      appendLog('RTSP', `401 Unauthorized from ${senderDevice} (bad password)`);
      return 'Authentication failed: password does not match receiver settings.';
    }

    setIsStreaming(true);
    setIsPlaying(true);
    airAudioEngine.setVolume(settings.ignoreSourceVolume ? 1.0 : sourceVolume);
    airAudioEngine.startTrack(currentTrack);

    appendLog('RTSP', `ANNOUNCE / SETUP / RECORD from ${senderDevice}`);
    appendLog('RTP', `Receiving ALAC 44100Hz stereo -> "${currentTrack.title}"`);
    appendLog('DACP', `Remote controls available (${senderDevice})`);
    return null;
  };

  const handleDisconnect = () => {
    airAudioEngine.stop();
    setIsStreaming(false);
    setIsPlaying(false);
    appendLog('RTSP', `TEARDOWN from ${senderDevice}`);
  };

  const handlePlayPause = () => {
    if (!isStreaming) return;
    if (isPlaying) {
      airAudioEngine.pause();
      setIsPlaying(false);
      appendLog('DACP', 'Sent command: playpause -> paused');
    } else {
      airAudioEngine.resume(currentTrack);
      setIsPlaying(true);
      appendLog('DACP', 'Sent command: playpause -> playing');
    }
  };

  const switchToTrack = (nextIdx: number) => {
    const normalized = (nextIdx + tracks.length) % tracks.length;
    const nextTrack = tracks[normalized];
    setTrackIndex(normalized);
    if (isStreaming) {
      airAudioEngine.startTrack(nextTrack);
      setIsPlaying(true);
      appendLog('RTSP', `SET_PARAMETER metadata: "${nextTrack.title}"`);
    }
  };

  const handlePrev = () => {
    appendLog('DACP', 'Sent command: previtem');
    switchToTrack(trackIndex - 1);
  };

  const handleNext = () => {
    appendLog('DACP', 'Sent command: nextitem');
    switchToTrack(trackIndex + 1);
  };

  const handleUploadAudio = (file: File) => {
    const url = URL.createObjectURL(file);
    const title = file.name.replace(/\.[^/.]+$/, '');
    const uploaded: TrackItem = {
      id: `upload-${Date.now()}`,
      title,
      artist: `${senderDevice} Local Stream`,
      album: 'AirPlay Audio',
      artworkDataUrl: null,
      durationSec: 0,
      baseFreqs: [220, 277.18, 329.63],
      audioUrl: url,
    };
    const nextTracks = [...tracks, uploaded];
    setTracks(nextTracks);
    const nextIdx = nextTracks.length - 1;
    setTrackIndex(nextIdx);
    if (isStreaming) {
      airAudioEngine.startTrack(uploaded);
      setIsPlaying(true);
      appendLog('RTSP', `Streaming local audio: "${title}"`);
    }
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
        padding: '28px 20px',
        background:
          'radial-gradient(circle at 25% 20%, #1c2230 0%, #0d0e11 65%)',
      }}
    >
      <ReceiverDevice
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        isStreaming={isStreaming}
        isPlaying={isPlaying}
        currentTrack={currentTrack}
        dacpAvailable={isStreaming}
        onPrev={handlePrev}
        onPlayPause={handlePlayPause}
        onNext={handleNext}
      />

      <AirPlaySenderPanel
        settings={settings}
        isStreaming={isStreaming}
        isPlaying={isPlaying}
        senderDevice={senderDevice}
        onChangeSenderDevice={setSenderDevice}
        tracks={tracks}
        currentTrackIndex={trackIndex}
        onSelectTrack={switchToTrack}
        onUploadAudio={handleUploadAudio}
        sourceVolume={sourceVolume}
        onChangeSourceVolume={(vol) => {
          setSourceVolume(vol);
          if (isStreaming) {
            appendLog(
              'RTSP',
              `SET_PARAMETER volume=${Math.round(vol * 100)}%${
                settings.ignoreSourceVolume ? ' (ignored)' : ''
              }`
            );
          }
        }}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        onTogglePlayPause={handlePlayPause}
        logs={logs}
        wakeLockActive={wakeLockActive}
      />
    </main>
  );
};
