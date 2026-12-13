import { useEffect, useRef } from 'react';
import { AeroAngle, DriveMode, GlassTint, RideHeight, VEHICLE_IMAGES } from '../types/vehicle';

interface Supercar3DStageProps {
  ignitionOn: boolean;
  lightsOn: boolean;
  isCharging: boolean;
  driveMode: DriveMode;
  aeroAngle: AeroAngle;
  rideHeight: RideHeight;
  glassTint: GlassTint;
}

export function Supercar3DStage({
  ignitionOn,
  lightsOn,
  isCharging,
  driveMode,
  aeroAngle,
  rideHeight,
  glassTint,
}: Supercar3DStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraRigRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    ignitionOn,
    lightsOn,
    isCharging,
    driveMode,
    aeroAngle,
    rideHeight,
    glassTint,
  });

  useEffect(() => {
    stateRef.current = {
      ignitionOn,
      lightsOn,
      isCharging,
      driveMode,
      aeroAngle,
      rideHeight,
      glassTint,
    };
  }, [ignitionOn, lightsOn, isCharging, driveMode, aeroAngle, rideHeight, glassTint]);

  useEffect(() => {
    const stage = stageRef.current;
    const rig = cameraRigRef.current;
    if (!stage || !rig) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragOriginX = 0;
    let dragOriginY = 0;
    let currentScale = 1.07;
    let currentStanceY = 0;
    let rafId = 0;
    const startTime = performance.now();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragOriginX = targetOffsetX;
      dragOriginY = targetOffsetY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = (e.clientX - dragStartX) / Math.max(window.innerWidth, 1);
        const dy = (e.clientY - dragStartY) / Math.max(window.innerHeight, 1);
        targetOffsetX = Math.max(-1, Math.min(1, dragOriginX + dx * 2.2));
        targetOffsetY = Math.max(-1, Math.min(1, dragOriginY + dy * 2.2));
      } else if (e.pointerType === 'mouse') {
        const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
        targetOffsetX = nx * 0.45;
        targetOffsetY = ny * 0.45;
      }
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      targetOffsetX *= 0.35;
      targetOffsetY *= 0.35;
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const animate = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const current = stateRef.current;

      // Smooth pointer spring damping
      pointerOffsetX += (targetOffsetX - pointerOffsetX) * 0.06;
      pointerOffsetY += (targetOffsetY - pointerOffsetY) * 0.06;

      // Continuous 3D orbital drift around the real Bugatti Chiron showroom angle
      const speed = current.ignitionOn ? 0.52 : 0.28;
      const autoOrbitYaw = prefersReducedMotion ? 0 : Math.sin(elapsed * speed) * 4.5;
      const autoOrbitPitch = prefersReducedMotion ? 0 : Math.cos(elapsed * speed * 0.8) * 1.4;
      const autoDriftX = prefersReducedMotion ? 0 : Math.sin(elapsed * speed) * 14;

      const targetScale = current.ignitionOn ? 1.11 : 1.07;
      currentScale += (targetScale - currentScale) * 0.05;

      const targetStanceY =
        current.rideHeight === 'low' ? 6 : current.rideHeight === 'lift' ? -7 : 0;
      currentStanceY += (targetStanceY - currentStanceY) * 0.08;

      const rotateY = autoOrbitYaw + pointerOffsetX * 7.5;
      const rotateX = autoOrbitPitch - pointerOffsetY * 4.2;
      const translateX = autoDriftX - pointerOffsetX * 18;
      const translateY = currentStanceY - pointerOffsetY * 10;

      rig.style.transform = `perspective(1200px) translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(${currentScale.toFixed(4)})`;

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const ringColor = isCharging
    ? 'border-[#38BDF8]/55 shadow-[0_0_60px_rgba(56,189,248,0.22)]'
    : ignitionOn
    ? driveMode === 'track' || driveMode === 'sport'
      ? 'border-[#FF5A1F]/60 shadow-[0_0_70px_rgba(255,90,31,0.28)]'
      : driveMode === 'range'
      ? 'border-[#38BDF8]/55 shadow-[0_0_65px_rgba(56,189,248,0.24)]'
      : 'border-white/40 shadow-[0_0_55px_rgba(255,255,255,0.16)]'
    : 'border-white/18';

  const underglowTint = isCharging
    ? 'bg-[#38BDF8]/18'
    : ignitionOn
    ? driveMode === 'track' || driveMode === 'sport'
      ? 'bg-[#FF5A1F]/22'
      : driveMode === 'range'
      ? 'bg-[#38BDF8]/18'
      : 'bg-white/10'
    : 'bg-transparent';

  return (
    <div
      ref={stageRef}
      aria-label="Dynamic 3D showroom view of Bugatti Chiron"
      className="pointer-events-auto fixed inset-0 z-0 overflow-hidden bg-[#0A0B0E] cursor-grab active:cursor-grabbing select-none"
    >
      {/* 3D Camera Rig wrapping responsive real Bugatti Chiron showroom photos */}
      <div
        ref={cameraRigRef}
        className="absolute inset-[-4%] will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Mobile Portrait Real Bugatti Chiron */}
        <img
          src={VEHICLE_IMAGES.heroMobile}
          alt="Bugatti Chiron in obsidian automotive studio"
          referrerPolicy="no-referrer"
          draggable={false}
          className={`md:hidden h-full w-full object-cover object-center transition-all duration-500 ${
            lightsOn || ignitionOn ? 'brightness-110 contrast-105' : 'brightness-90 contrast-100'
          }`}
        />

        {/* Tablet & Desktop Widescreen Real Bugatti Chiron */}
        <img
          src={VEHICLE_IMAGES.heroStudio}
          alt="Bugatti Chiron in obsidian automotive studio"
          referrerPolicy="no-referrer"
          draggable={false}
          className={`hidden md:block h-full w-full object-cover object-center transition-all duration-500 ${
            lightsOn || ignitionOn ? 'brightness-110 contrast-105' : 'brightness-90 contrast-100'
          }`}
        />
      </div>

      {/* 3D Perspective Rotating Showroom Turntable Floor Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-6%] md:bottom-[-10%] h-[42vh] flex items-center justify-center"
        style={{ perspective: '900px' }}
      >
        <div
          className="relative w-[86vw] max-w-[920px] aspect-square flex items-center justify-center"
          style={{ transform: 'rotateX(76deg)' }}
        >
          {/* Outer rotating segmented ring */}
          <div
            className={`absolute inset-0 rounded-full border-2 border-dashed transition-all duration-700 ${ringColor}`}
            style={{
              animation: `car-turntable ${ignitionOn ? '14s' : '32s'} linear infinite`,
            }}
          />
          {/* Inner counter-rotating ring */}
          <div
            className={`absolute inset-[14%] rounded-full border transition-all duration-700 ${
              ignitionOn ? 'border-white/25' : 'border-white/10'
            }`}
            style={{
              animation: `car-turntable ${ignitionOn ? '20s' : '44s'} linear infinite reverse`,
            }}
          />
          {/* Drive-mode floor underglow */}
          <div
            className={`w-[58%] h-[58%] rounded-full blur-3xl transition-colors duration-700 ${underglowTint}`}
          />
        </div>
      </div>

      {/* Dynamic Studio Light Sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-45"
      >
        <div
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
          style={{
            animation: `car-wake-sweep ${ignitionOn ? '6.5s' : '11s'} ease-in-out infinite`,
          }}
        />
      </div>

      {/* Dark Vignette Framing for crisp Start/Stop & HUD legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0B0E]/65 via-transparent to-[#0A0B0E]/85"
      />
    </div>
  );
}
