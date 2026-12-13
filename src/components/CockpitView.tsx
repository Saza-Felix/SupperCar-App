import { useState } from 'react';
import {
  Lock,
  Unlock,
  Fan,
  Sun,
  Zap,
  Shield,
  ChevronRight,
  Gauge,
  KeyRound,
  Box,
  SlidersHorizontal,
  Power,
} from 'lucide-react';
import {
  VehicleState,
  DRIVE_MODE_SPECS,
  VEHICLE_IMAGES,
  CustomPreset,
  DriveMode,
  AppTab,
} from '../types/vehicle';
import { ActionSheet } from './ActionSheet';
import { Supercar3DStage } from './Supercar3DStage';

interface CockpitViewProps {
  state: VehicleState;
  estimatedRangeKm: number;
  onToggleIgnition: () => void;
  onToggleLock: () => void;
  onToggleClimate: () => void;
  onFlashLights: () => void;
  onToggleLights: () => void;
  onToggleSentry: () => void;
  onToggleValet: () => void;
  onToggleCompartment: (
    part: 'frunkOpen' | 'rearDeckOpen' | 'chargePortOpen' | 'driverDoorOpen' | 'passengerDoorOpen',
  ) => void;
  onSetDriveMode: (mode: DriveMode) => void;
  onApplyPreset: (preset: CustomPreset) => void;
  onNavigateTab: (tab: AppTab) => void;
}

export function CockpitView({
  state,
  estimatedRangeKm,
  onToggleIgnition,
  onToggleLock,
  onToggleClimate,
  onFlashLights,
  onToggleLights,
  onToggleSentry,
  onToggleValet,
  onToggleCompartment,
  onSetDriveMode,
  onApplyPreset,
  onNavigateTab,
}: CockpitViewProps) {
  const [topImgError, setTopImgError] = useState(false);
  const [securitySheetOpen, setSecuritySheetOpen] = useState(false);

  const activeSpec = DRIVE_MODE_SPECS[state.driveMode];

  const openCount = [
    state.frunkOpen,
    state.rearDeckOpen,
    state.chargePortOpen,
    state.driverDoorOpen,
    state.passengerDoorOpen,
  ].filter(Boolean).length;

  return (
    <div className="space-y-6 pointer-events-none">
      {/* Full-Page Interactive 3D Supercar Showroom */}
      <Supercar3DStage
        ignitionOn={state.ignitionOn}
        lightsOn={state.lightsOn}
        isCharging={state.isCharging}
        driveMode={state.driveMode}
        aeroAngle={state.aeroAngle}
        rideHeight={state.rideHeight}
        glassTint={state.glassTint}
      />

      {/* Full-Viewport Home Hero Foreground */}
      {!state.ignitionOn ? (
        <section className="relative z-10 min-h-[100dvh] flex items-center justify-center p-4 pointer-events-none">
          <button
            type="button"
            onClick={onToggleIgnition}
            aria-pressed={false}
            aria-label="Start supercar powertrain"
            className="pointer-events-auto group relative w-28 h-28 md:w-32 md:h-32 rounded-full flex flex-col items-center justify-center gap-1.5 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] bg-[#14161C]/86 border-2 border-white/35 text-[#F4F5F7] hover:border-white/70 shadow-[0_16px_44px_rgba(0,0,0,0.75)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-full border border-white/15 group-hover:border-white/35 transition-colors duration-200"
            />
            <Power className="w-7 h-7 md:w-8 md:h-8 text-[#F4F5F7]" strokeWidth={2.1} />
            <span className="font-display text-xs md:text-sm font-semibold tracking-wider uppercase leading-none">
              Start
            </span>
          </button>
        </section>
      ) : (
        <>
          <section className="relative z-10 min-h-[calc(100dvh-136px)] md:min-h-[calc(100dvh-100px)] flex flex-col justify-between gap-6 pointer-events-none">
            {/* Top Hero Metadata Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="pointer-events-auto">
                <h1 className="font-display text-2xl md:text-4xl font-semibold tracking-tight text-[#F4F5F7]">
                  Veloce R-One
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs md:text-sm text-[#B8BEC8]">
                  <span>Powertrain Ready</span>
                  <span aria-hidden="true">·</span>
                  <span>{state.locked ? 'Locked' : 'Unlocked'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{state.valetMode ? 'Valet Cap (320 kW)' : `${activeSpec.name} Profile`}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSecuritySheetOpen(true)}
                className="pointer-events-auto min-h-[44px] px-4 rounded-xl bg-[#14161C]/88 border border-white/12 text-xs font-medium text-[#F4F5F7] hover:bg-[#1C1F27] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#FF5A1F]" />
                <span>Security & Valet</span>
              </button>
            </div>

            {/* Dead-Center Machined Round Stop Ignition Button */}
            <div className="flex items-center justify-center my-auto py-4">
              <button
                type="button"
                onClick={onToggleIgnition}
                aria-pressed={true}
                aria-label="Stop supercar powertrain"
                className="pointer-events-auto group relative w-28 h-28 md:w-32 md:h-32 rounded-full flex flex-col items-center justify-center gap-1.5 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] bg-[#1A100D]/90 border-2 border-[#FF5A1F] text-[#F4F5F7] shadow-[0_0_44px_rgba(255,90,31,0.5)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-full border border-[#FF5A1F]/50 transition-colors duration-200"
                />
                <Power className="w-7 h-7 md:w-8 md:h-8 text-[#FF5A1F]" strokeWidth={2.1} />
                <span className="font-display text-xs md:text-sm font-semibold tracking-wider uppercase leading-none">
                  Stop
                </span>
              </button>
            </div>

        {/* Bottom Dock: Live Telemetry + Translucent Quick Commands */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="pointer-events-auto lg:col-span-5 flex flex-col justify-end gap-2 rounded-2xl bg-[#0A0B0E]/82 border border-white/[0.08] p-4">
            <div className="flex items-baseline gap-6">
              <div>
                <div className="text-xs text-[#A1A8B3]">State of Charge</div>
                <div className="font-mono text-3xl md:text-4xl font-semibold tabular-nums text-[#F4F5F7] mt-0.5">
                  {state.batteryPercent}%
                </div>
              </div>
              <div className="h-9 w-px bg-white/15" aria-hidden="true" />
              <div>
                <div className="text-xs text-[#A1A8B3]">Estimated Range</div>
                <div className="font-mono text-3xl md:text-4xl font-semibold tabular-nums text-[#F4F5F7] mt-0.5">
                  {estimatedRangeKm} <span className="text-base font-normal text-[#A1A8B3]">km</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#B8BEC8] font-mono tabular-nums">
              <span>Cabin {state.cabinTempC.toFixed(1)}°C</span>
              <span aria-hidden="true">·</span>
              <span>
                {state.isCharging
                  ? `Charging ${state.chargeRateKw} kW`
                  : state.ignitionOn
                  ? `${state.valetMode ? 320 : activeSpec.peakKw} kW Ready`
                  : 'Parked · Marina B2'}
              </span>
            </div>
          </div>

          <div className="pointer-events-auto lg:col-span-7 rounded-2xl bg-[#14161C]/90 border border-white/[0.10] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#F4F5F7]">
                Quick Commands
              </h2>
              <span className="text-xs text-[#8F96A3] font-mono tabular-nums">
                {openCount === 0 ? 'All panels closed' : `${openCount} open`}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={onToggleLock}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  state.locked
                    ? 'bg-[#1C1F27]/80 border-white/[0.08] text-[#F4F5F7] hover:bg-[#232732]'
                    : 'bg-[#FF5A1F]/18 border-[#FF5A1F]/50 text-[#F4F5F7]'
                }`}
              >
                {state.locked ? (
                  <Lock className="w-4 h-4 text-[#A1A8B3] shrink-0" />
                ) : (
                  <Unlock className="w-4 h-4 text-[#FF5A1F] shrink-0" />
                )}
                <span className="text-xs font-medium truncate">
                  {state.locked ? 'Unlock' : 'Lock'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleClimate}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  state.climateOn
                    ? 'bg-[#38BDF8]/18 border-[#38BDF8]/45 text-[#F4F5F7]'
                    : 'bg-[#1C1F27]/80 border-white/[0.08] text-[#F4F5F7] hover:bg-[#232732]'
                }`}
              >
                <Fan
                  className={`w-4 h-4 shrink-0 ${
                    state.climateOn ? 'text-[#38BDF8]' : 'text-[#A1A8B3]'
                  }`}
                />
                <span className="text-xs font-medium truncate">
                  {state.climateOn ? `${state.targetTempC.toFixed(0)}°C` : 'Climate'}
                </span>
              </button>

              <button
                type="button"
                onClick={onFlashLights}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  state.lightsOn
                    ? 'bg-white/18 border-white/40 text-white'
                    : 'bg-[#1C1F27]/80 border-white/[0.08] text-[#F4F5F7] hover:bg-[#232732]'
                }`}
              >
                <Sun
                  className={`w-4 h-4 shrink-0 ${
                    state.lightsOn ? 'text-white' : 'text-[#A1A8B3]'
                  }`}
                />
                <span className="text-xs font-medium truncate">Flash</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompartment('frunkOpen')}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  state.frunkOpen
                    ? 'bg-[#FF5A1F]/18 border-[#FF5A1F]/45 text-[#F4F5F7]'
                    : 'bg-[#1C1F27]/80 border-white/[0.08] text-[#F4F5F7] hover:bg-[#232732]'
                }`}
              >
                <Box
                  className={`w-4 h-4 shrink-0 ${
                    state.frunkOpen ? 'text-[#FF5A1F]' : 'text-[#A1A8B3]'
                  }`}
                />
                <span className="text-xs font-medium truncate">Frunk</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompartment('chargePortOpen')}
                className={`col-span-2 sm:col-span-1 min-h-[48px] px-3 py-2 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  state.chargePortOpen
                    ? 'bg-[#38BDF8]/18 border-[#38BDF8]/45 text-[#F4F5F7]'
                    : 'bg-[#1C1F27]/80 border-white/[0.08] text-[#F4F5F7] hover:bg-[#232732]'
                }`}
              >
                <Zap
                  className={`w-4 h-4 shrink-0 ${
                    state.chargePortOpen ? 'text-[#38BDF8]' : 'text-[#A1A8B3]'
                  }`}
                />
                <span className="text-xs font-medium truncate">Port</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex-1 grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#0A0B0E]/80 border border-white/[0.06]">
                {(['range', 'touring', 'sport', 'track'] as DriveMode[]).map((mode) => {
                  const active = state.driveMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSetDriveMode(mode)}
                      className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                        active
                          ? 'bg-[#FF5A1F] text-white'
                          : 'text-[#8F96A3] hover:text-[#F4F5F7]'
                      }`}
                    >
                      {DRIVE_MODE_SPECS[mode].name}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab('dynamics')}
                className="min-h-[36px] px-3 text-xs font-medium text-[#FF5A1F] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Tune</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Second Row: Interactive Body Access & Tire Telemetry + Saved Presets */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch pointer-events-auto">
        {/* Interactive Vehicle Access */}
        <section className="lg:col-span-7 rounded-2xl bg-[#14161C]/92 border border-white/[0.08] p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base md:text-lg font-semibold text-[#F4F5F7]">
                Body Access & Tire Telemetry
              </h2>
              <p className="text-xs text-[#8F96A3] mt-0.5">
                Tap any chassis zone to open or latch panels remotely
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleLights}
              className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                state.lightsOn
                  ? 'bg-white text-[#0A0B0E] border-white'
                  : 'bg-[#1C1F27] text-[#F4F5F7] border-white/[0.08] hover:bg-[#232732]'
              }`}
            >
              {state.lightsOn ? 'Headlights On' : 'Headlights Off'}
            </button>
          </div>

          {/* Studio 3/4 Render with Interactive Zone Triggers */}
          <div className="relative my-4 rounded-xl bg-[#0A0B0E] border border-white/[0.06] overflow-hidden min-h-[240px] md:min-h-[280px] flex items-center justify-center">
            {!topImgError ? (
              <img
                src={VEHICLE_IMAGES.heroStudio}
                alt="Three-quarter studio view of Bugatti Chiron"
                referrerPolicy="no-referrer"
                onError={() => setTopImgError(true)}
                className={`w-full h-[240px] md:h-[280px] object-cover object-center transition-all duration-300 ${
                  state.lightsOn ? 'brightness-115 contrast-105' : 'opacity-90'
                }`}
              />
            ) : (
              <div className="h-[240px] flex items-center justify-center text-sm text-[#8F96A3]">
                Exterior chassis access map
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0B0E]/60 via-transparent to-[#0A0B0E]/60"
            />

            {/* Interactive hotspots mapped onto horizontal car layout (rear on left, front on right) */}
            <button
              type="button"
              onClick={() => onToggleCompartment('rearDeckOpen')}
              className={`absolute left-3 md:left-6 top-1/2 -translate-y-1/2 min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                state.rearDeckOpen
                  ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                  : 'bg-[#14161C]/90 border-white/15 text-[#F4F5F7] hover:bg-[#1C1F27]'
              }`}
            >
              Rear Deck · {state.rearDeckOpen ? 'Open' : 'Closed'}
            </button>

            <button
              type="button"
              onClick={() => onToggleCompartment('driverDoorOpen')}
              className={`absolute top-3 left-1/2 -translate-x-1/2 min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                state.driverDoorOpen
                  ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                  : 'bg-[#14161C]/90 border-white/15 text-[#F4F5F7] hover:bg-[#1C1F27]'
              }`}
            >
              Left Door · {state.driverDoorOpen ? 'Open' : 'Latched'}
            </button>

            <button
              type="button"
              onClick={() => onToggleCompartment('passengerDoorOpen')}
              className={`absolute bottom-3 left-1/2 -translate-x-1/2 min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                state.passengerDoorOpen
                  ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                  : 'bg-[#14161C]/90 border-white/15 text-[#F4F5F7] hover:bg-[#1C1F27]'
              }`}
            >
              Right Door · {state.passengerDoorOpen ? 'Open' : 'Latched'}
            </button>

            <button
              type="button"
              onClick={() => onToggleCompartment('frunkOpen')}
              className={`absolute right-3 md:right-6 top-1/2 -translate-y-1/2 min-h-[44px] px-3 rounded-xl border text-xs font-medium transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                state.frunkOpen
                  ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                  : 'bg-[#14161C]/90 border-white/15 text-[#F4F5F7] hover:bg-[#1C1F27]'
              }`}
            >
              Frunk · {state.frunkOpen ? 'Open' : 'Closed'}
            </button>
          </div>

          {/* 4-Wheel Tire Pressure & Temp Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {state.tires.map((tire) => (
              <div
                key={tire.id}
                className="rounded-xl bg-[#0A0B0E] border border-white/[0.06] px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between text-xs text-[#8F96A3]">
                  <span>{tire.label}</span>
                  <span className="font-mono">{tire.id}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between font-mono tabular-nums">
                  <span className="text-base font-semibold text-[#F4F5F7]">
                    {tire.psi.toFixed(1)} <span className="text-xs font-normal text-[#8F96A3]">psi</span>
                  </span>
                  <span className="text-xs text-[#A1A8B3]">{tire.tempC}°C</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Saved OS Presets & Vehicle Diagnostics */}
        <section className="lg:col-span-5 rounded-2xl bg-[#14161C]/92 border border-white/[0.08] p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base md:text-lg font-semibold text-[#F4F5F7]">
                Smart OS Presets
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('dynamics')}
                className="text-xs font-medium text-[#FF5A1F] hover:underline min-h-[36px] inline-flex items-center"
              >
                Create Preset
              </button>
            </div>
            <p className="text-xs text-[#8F96A3] mt-0.5">
              One-tap chassis, aero, and regen profiles saved to your vehicle key
            </p>

            <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {state.presets.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#8F96A3]">
                  No custom presets saved yet. Save a setup in Dynamics.
                </div>
              ) : (
                state.presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="w-full min-h-[60px] py-3 px-1 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#1C1F27] border border-white/[0.08] flex items-center justify-center shrink-0">
                        <Gauge className="w-4 h-4 text-[#FF5A1F]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#F4F5F7] truncate">
                          {preset.name}
                        </div>
                        <div className="text-xs text-[#8F96A3] truncate font-mono tabular-nums">
                          {DRIVE_MODE_SPECS[preset.driveMode].name} · {preset.rearTorqueBias}% Rear · Stage{' '}
                          {preset.tractionStage}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8F96A3] shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Clean unboxed vehicle summary metrics */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div>
              <div className="text-xs text-[#8F96A3]">Odometer</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F4F5F7]">
                {state.odometerKm.toLocaleString()} km
              </div>
            </div>
            <div>
              <div className="text-xs text-[#8F96A3]">Avg Efficiency</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F4F5F7]">
                {state.efficiencyWhKm} Wh/km
              </div>
            </div>
            <div>
              <div className="text-xs text-[#8F96A3]">Carbon Brakes</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F4F5F7]">
                96% Life
              </div>
            </div>
          </div>
        </section>
      </div>
        </>
      )}

      {/* Security & Valet Action Sheet */}
      <ActionSheet
        open={securitySheetOpen}
        onClose={() => setSecuritySheetOpen(false)}
        title="Security & Valet Controls"
        subtitle="Manage perimeter monitoring, cabin access, and valet power limits"
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={onToggleSentry}
            className="w-full min-h-[64px] p-4 rounded-xl bg-[#0A0B0E] border border-white/[0.08] flex items-center justify-between gap-4 text-left hover:bg-[#1C1F27] transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#1C1F27] flex items-center justify-center shrink-0">
                <Shield
                  className={`w-5 h-5 ${state.sentryActive ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'}`}
                />
              </div>
              <div>
                <div className="text-sm font-medium text-[#F4F5F7]">Sentry Guard 360°</div>
                <div className="text-xs text-[#8F96A3]">
                  4K perimeter cameras and proximity alerts when parked
                </div>
              </div>
            </div>
            <span
              className={`text-xs font-medium shrink-0 ${
                state.sentryActive ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'
              }`}
            >
              {state.sentryActive ? 'Active' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleValet}
            className="w-full min-h-[64px] p-4 rounded-xl bg-[#0A0B0E] border border-white/[0.08] flex items-center justify-between gap-4 text-left hover:bg-[#1C1F27] transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#1C1F27] flex items-center justify-center shrink-0">
                <KeyRound
                  className={`w-5 h-5 ${state.valetMode ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'}`}
                />
              </div>
              <div>
                <div className="text-sm font-medium text-[#F4F5F7]">Valet Mode</div>
                <div className="text-xs text-[#8F96A3]">
                  Limits output to 320 kW, locks frunk, and disables Track Mode
                </div>
              </div>
            </div>
            <span
              className={`text-xs font-medium shrink-0 ${
                state.valetMode ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'
              }`}
            >
              {state.valetMode ? 'Enabled' : 'Off'}
            </span>
          </button>
        </div>
      </ActionSheet>
    </div>
  );
}
