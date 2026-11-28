export interface AirFloatSettings {
  name: string;
  password: string;
  authenticationEnabled: boolean;
  keepScreenLit: boolean;
  keepScreenLitOnlyWhenReceiving: boolean;
  keepScreenLitOnlyWhenConnectedToPower: boolean;
  ignoreSourceVolume: boolean;
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  artworkDataUrl: string | null;
  durationSec: number;
  baseFreqs: number[];
  audioUrl?: string;
}

export type AirPlaySenderDevice = 'iTunes' | 'iPad' | 'iPhone';

export interface RaopLogEntry {
  id: string;
  timestamp: string;
  protocol: 'RTSP' | 'DACP' | 'RTP' | 'mDNS';
  message: string;
}

export const DEFAULT_SETTINGS: AirFloatSettings = {
  name: 'AirFloat',
  password: '',
  authenticationEnabled: false,
  keepScreenLit: false,
  keepScreenLitOnlyWhenReceiving: false,
  keepScreenLitOnlyWhenConnectedToPower: false,
  ignoreSourceVolume: false,
};
