import React, { useRef, useState } from 'react';

interface AirFloatSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
}

export const AirFloatSwitch: React.FC<AirFloatSwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const didDragRef = useRef(false);
  const startXRef = useRef(0);

  const ratio = dragRatio !== null ? dragRatio : checked ? 1 : 0;

  const computeRatio = (clientX: number): number => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return checked ? 1 : 0;
    const localX = clientX - rect.left - 8;
    return Math.min(72, Math.max(0, localX)) / 72;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    didDragRef.current = false;
    startXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !e.buttons) return;
    if (Math.abs(e.clientX - startXRef.current) > 4) {
      didDragRef.current = true;
      setDragRatio(computeRatio(e.clientX));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (didDragRef.current) {
      const rect = containerRef.current?.getBoundingClientRect();
      const localX = rect ? e.clientX - rect.left : 0;
      const next = localX >= 44;
      setDragRatio(null);
      onChange(next);
    } else {
      setDragRatio(null);
      onChange(!checked);
    }
  };

  const isAnimated = dragRatio === null;
  const knobCenterX = 12 + 64 * ratio;

  return (
    <div
      ref={containerRef}
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (!disabled && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          onChange(!checked);
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        position: 'relative',
        width: 88,
        height: 25,
        cursor: disabled ? 'default' : 'pointer',
        userSelect: 'none',
        touchAction: 'none',
        flexShrink: 0,
      }}
    >
      {/* Off Background (right-clipped) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 88 * ratio,
          width: 88 * (1 - ratio),
          height: 25,
          overflow: 'hidden',
          transition: isAnimated ? 'left 0.2s ease-out, width 0.2s ease-out' : undefined,
        }}
      >
        <img
          src="/assets/SettingsSwitchBackground@2x.png"
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: 88,
            height: 25,
            maxWidth: 'none',
          }}
        />
      </div>

      {/* Highlighted On Background (left-clipped) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 88 * ratio,
          height: 25,
          overflow: 'hidden',
          transition: isAnimated ? 'width 0.2s ease-out' : undefined,
        }}
      >
        <img
          src="/assets/SettingsSwitchBackgroundHighlighted@2x.png"
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 88,
            height: 25,
            maxWidth: 'none',
          }}
        />
      </div>

      {/* Enabled Label */}
      <div
        style={{
          position: 'absolute',
          left: 8,
          top: 1,
          width: 72 * ratio,
          height: 24,
          overflow: 'hidden',
          transition: isAnimated ? 'width 0.2s ease-out' : undefined,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            display: 'block',
            width: 72,
            height: 24,
            lineHeight: '23px',
            fontSize: 12,
            fontWeight: 700,
            color: 'rgba(255,255,255,0.9)',
            textAlign: 'left',
          }}
        >
          Enabled
        </span>
      </div>

      {/* Disabled Label */}
      <div
        style={{
          position: 'absolute',
          left: 72 * ratio + 8,
          top: 1,
          width: 72 * (1 - ratio),
          height: 24,
          overflow: 'hidden',
          transition: isAnimated ? 'left 0.2s ease-out, width 0.2s ease-out' : undefined,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            display: 'block',
            position: 'absolute',
            right: 0,
            width: 72,
            height: 24,
            lineHeight: '23px',
            fontSize: 12,
            fontWeight: 400,
            color: 'rgba(255,255,255,0.9)',
            textAlign: 'right',
          }}
        >
          Disabled
        </span>
      </div>

      {/* Knob */}
      <div
        style={{
          position: 'absolute',
          left: knobCenterX - 13,
          top: 2,
          width: 26,
          height: 27,
          transition: isAnimated ? 'left 0.2s ease-out' : undefined,
          pointerEvents: 'none',
        }}
      >
        <img
          src="/assets/SettingsSwitchKnob@2x.png"
          alt=""
          draggable={false}
          style={{ position: 'absolute', inset: 0, width: 26, height: 27 }}
        />
        <img
          src={
            checked
              ? '/assets/SettingsSwitchKnobOn@2x.png'
              : '/assets/SettingsSwitchKnobOff@2x.png'
          }
          alt=""
          draggable={false}
          style={{ position: 'absolute', inset: 0, width: 26, height: 27 }}
        />
      </div>
    </div>
  );
};
