import React, { useEffect, useState } from 'react';

interface AdTextItem {
  text: string;
  delay: number;
  isBold?: boolean;
}

interface AdSlide {
  image: string;
  duration: number;
  textColor: 'white' | 'black';
  horizontal: 'left' | 'right';
  vertical: 'top' | 'bottom';
  objectPosition: string;
  startTransform: string;
  endTransform: string;
  texts: AdTextItem[];
}

// Replicated directly from AirFloat/Images.plist
const SLIDES: AdSlide[] = [
  {
    image: '/assets/iTunes@2x.jpg',
    duration: 10,
    textColor: 'white',
    horizontal: 'left',
    vertical: 'top',
    objectPosition: '50% 48%',
    startTransform: 'scale(1.14) translate(-10px, -8px)',
    endTransform: 'scale(1.02) translate(0px, 0px)',
    texts: [
      { text: 'Connect', delay: 0 },
      { text: 'from', delay: 0.3 },
      { text: 'iTunes', delay: 0.6, isBold: true },
    ],
  },
  {
    image: '/assets/iPad@2x.jpg',
    duration: 10,
    textColor: 'white',
    horizontal: 'left',
    vertical: 'bottom',
    objectPosition: '75% 32%',
    startTransform: 'scale(1.16) translate(12px, -10px)',
    endTransform: 'scale(1.02) translate(0px, 0px)',
    texts: [
      { text: '...or', delay: 0 },
      { text: 'connect', delay: 1.0 },
      { text: 'your', delay: 1.2 },
      { text: 'iPad', delay: 1.4, isBold: true },
    ],
  },
  {
    image: '/assets/iPhone@2x.jpg',
    duration: 15,
    textColor: 'black',
    horizontal: 'right',
    vertical: 'bottom',
    objectPosition: '22% 70%',
    startTransform: 'scale(1.14) translate(-10px, 12px)',
    endTransform: 'scale(1.02) translate(0px, 0px)',
    texts: [
      { text: '...or', delay: 0 },
      { text: 'connect', delay: 0.2 },
      { text: 'another', delay: 1.2 },
      { text: 'iPhone', delay: 1.4, isBold: true },
    ],
  },
];

interface AirFloatAdViewProps {
  active: boolean;
}

export const AirFloatAdView: React.FC<AirFloatAdViewProps> = ({ active }) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [motionStarted, setMotionStarted] = useState(false);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);

  const slide = SLIDES[slideIndex];

  useEffect(() => {
    if (!active) {
      setMotionStarted(false);
      setFlippedIndices([]);
      return;
    }

    setMotionStarted(false);
    setFlippedIndices([]);

    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => setMotionStarted(true));
    });

    const flipTimers = slide.texts.map((item, idx) =>
      window.setTimeout(() => {
        setFlippedIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
      }, (item.delay + 1.2) * 1000)
    );

    const nextTimer = window.setTimeout(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, (slide.duration - 1) * 1000);

    return () => {
      cancelAnimationFrame(rafId);
      flipTimers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(nextTimer);
    };
  }, [active, slideIndex, slide]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: '#1a1a1a',
        opacity: active ? 1 : 0,
        transition: 'opacity 0.9s ease-out',
        pointerEvents: 'none',
      }}
    >
      <img
        key={`${slideIndex}-img`}
        src={slide.image}
        alt={slide.texts.map((t) => t.text).join(' ')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: slide.objectPosition,
          transform: motionStarted ? slide.endTransform : slide.startTransform,
          transition: `transform ${slide.duration}s ease-out`,
        }}
      />

      {/* Text labels with 3D flip-in (AirFloatFlipInView) */}
      <div
        style={{
          position: 'absolute',
          left: slide.horizontal === 'left' ? 10 : undefined,
          right: slide.horizontal === 'right' ? 10 : undefined,
          top: slide.vertical === 'top' ? 10 : undefined,
          bottom: slide.vertical === 'bottom' ? 10 : undefined,
          display: 'flex',
          flexDirection: 'column',
          alignItems: slide.horizontal === 'left' ? 'flex-start' : 'flex-end',
          gap: 8,
        }}
      >
        {slide.texts.map((item, idx) => {
          const isFlipped = flippedIndices.includes(idx);
          const isBlackText = slide.textColor === 'black';
          return (
            <div
              key={`${slideIndex}-${idx}`}
              className={isFlipped ? 'airfloat-flip-in' : undefined}
              style={{
                opacity: isFlipped ? undefined : 0,
                backgroundColor: isBlackText ? '#ffffff' : '#000000',
                color: isBlackText ? '#000000' : '#ffffff',
                height: 46,
                lineHeight: '46px',
                paddingLeft: 10,
                paddingRight: 10,
                minWidth: 112,
                textAlign: slide.horizontal === 'left' ? 'left' : 'right',
                fontSize: 34,
                fontWeight: item.isBold ? 700 : 200,
                fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                letterSpacing: '-0.02em',
                boxShadow: '0 2px 10px rgba(0,0,0,0.28)',
              }}
            >
              {item.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};
