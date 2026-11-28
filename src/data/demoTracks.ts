import { TrackItem } from '../types';

function makeArtworkSvg(
  bg1: string,
  bg2: string,
  accent: string,
  title: string,
  subtitle: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
      <radialGradient id="r" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="640" height="640" fill="url(#g)"/>
    <rect width="640" height="640" fill="url(#r)"/>
    <circle cx="320" cy="270" r="145" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.45"/>
    <circle cx="320" cy="270" r="102" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.22"/>
    <circle cx="320" cy="270" r="38" fill="${accent}" fill-opacity="0.35"/>
    <text x="320" y="488" text-anchor="middle" fill="#ffffff" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="34" font-weight="700" letter-spacing="1">${title}</text>
    <text x="320" y="530" text-anchor="middle" fill="#ffffff" fill-opacity="0.72" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="22" font-weight="300">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_TRACKS: TrackItem[] = [
  {
    id: 'track-1',
    title: 'Midnight Express (ALAC 44.1kHz Lossless)',
    artist: 'AirFloat Acoustic Ensemble',
    album: 'RAOP Sessions Vol. 1',
    artworkDataUrl: makeArtworkSvg('#0f172a', '#1e1b4b', '#38bdf8', 'MIDNIGHT EXPRESS', 'RAOP SESSIONS'),
    durationSec: 214,
    baseFreqs: [220, 277.18, 329.63, 440],
  },
  {
    id: 'track-2',
    title: 'Glass Horizon',
    artist: 'Nordic Synth Quartet',
    album: 'Copenhagen Nights',
    artworkDataUrl: makeArtworkSvg('#1c1917', '#451a03', '#f59e0b', 'GLASS HORIZON', 'COPENHAGEN NIGHTS'),
    durationSec: 186,
    baseFreqs: [196, 246.94, 293.66, 392],
  },
  {
    id: 'track-3',
    title: 'Silver Signal',
    artist: 'Kristian & The Modulators',
    album: 'AirPort Express Tribute',
    artworkDataUrl: null, // Exercises AirFloat's NoArtwork fallback image
    durationSec: 198,
    baseFreqs: [174.61, 220, 261.63, 349.23],
  },
];
