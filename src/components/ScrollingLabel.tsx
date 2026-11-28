import React, { useEffect, useRef, useState } from 'react';

interface ScrollingLabelProps {
  text: string;
  fontSize: number;
  fontWeight?: number;
  visible: boolean;
}

export const ScrollingLabel: React.FC<ScrollingLabelProps> = ({
  text,
  fontSize,
  fontWeight = 400,
  visible,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [overflowPx, setOverflowPx] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const span = textRef.current;
    if (!container || !span) return;
    const diff = span.scrollWidth - container.clientWidth;
    setOverflowPx(diff > 2 ? diff : 0);
  }, [text, visible]);

  const durationSec = Math.max(6, overflowPx / 25 + 4);

  return (
    <div
      ref={containerRef}
      className={overflowPx > 0 ? 'airfloat-scroll-mask' : undefined}
      style={{
        width: '100%',
        height: 21,
        overflow: 'hidden',
        position: 'relative',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.5s ease-out',
      }}
    >
      <span
        ref={textRef}
        className={overflowPx > 0 ? 'airfloat-scrolling-active' : undefined}
        style={
          {
            display: 'inline-block',
            minWidth: '100%',
            textAlign: overflowPx > 0 ? 'left' : 'center',
            whiteSpace: 'nowrap',
            fontSize,
            fontWeight,
            lineHeight: '21px',
            color: '#ffffff',
            textShadow: '0 1px 2px rgba(0,0,0,0.6)',
            '--scroll-distance': `-${overflowPx}px`,
            '--scroll-duration': `${durationSec}s`,
          } as React.CSSProperties
        }
      >
        {text}
      </span>
    </div>
  );
};
