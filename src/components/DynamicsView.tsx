import { useState } from 'react';
import { Flame, Wind, ArrowUpDown, RotateCcw, Plus, Trash2, Check } from 'lucide-react';
import {
  VehicleState,
  DriveMode,
  AeroAngle,
  RideHeight,
  RegenLevel,
  CustomPreset,
  DRIVE_MODE_SPECS,
} from '../types/vehicle';

interface DynamicsViewProps {
  state: VehicleState;
  onSetDriveMode: (mode: DriveMode) => void;
  onSetAeroAngle: (angle: AeroAngle) => void;
  onSetRideHeight: (height: RideHeight) => void;
  onSetRegenLevel: (level: RegenLevel) => void;
  onSetRearTorqueBias: (bias: number) => void;
  onSetTractionStage: (stage: number) => void;
  onToggleLaunchControl: () => void;
  onApplyPreset: (preset: CustomPreset) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
}

const AERO_OPTIONS: { id: AeroAngle; label: string; detail: string }[] = [
  { id: 'auto', label: 'Auto', detail: 'Speed-adaptive' },
  { id: 'low_drag', label: 'Low Drag', detail: '0.19 Cd' },
  { id: 'high_downforce', label: 'Downforce', detail: '680 kg @ 300' },
  { id: 'airbrake', label: 'Airbrake', detail: 'Max pitch' },
];

const HEIGHT_OPTIONS: { id: RideHeight; label: string; detail: string }[] = [
  { id: 'low', label: 'Track Low', detail: '-25 mm' },
  { id: 'standard', label: 'Standard', detail: '115 mm' },
  { id: 'lift', label: 'Nose Lift', detail: '+40 mm' },
];

const REGEN_OPTIONS: { id: RegenLevel; label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'high', label: 'High' },
  { id: 'one_pedal', label: 'One-Pedal' },
];

export function DynamicsView({
  state,
  onSetDriveMode,
  onSetAeroAngle,
  onSetRideHeight,
  onSetRegenLevel,
  onSetRearTorqueBias,
  onSetTractionStage,
  onToggleLaunchControl,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
}: DynamicsViewProps) {
  const [presetName, setPresetName] = useState('');
  const activeSpec = DRIVE_MODE_SPECS[state.driveMode];
  const frontBias = 100 - state.rearTorqueBias;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    onSavePreset(presetName);
    setPresetName('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Performance Telemetry Strip */}
      <section className="rounded-2xl bg-[#14161C] border border-white/[0.08] p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#F4F5F7]">
              Powertrain & Chassis Dynamics
            </h1>
            <p className="text-sm text-[#8F96A3] mt-1">
              Quad-inverter torque vectoring, active aero wing, and hydraulic suspension
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono tabular-nums">
            <div>
              <div className="text-xs text-[#8F96A3]">Peak Output</div>
              <div className="text-xl font-semibold text-[#F4F5F7]">
                {state.valetMode ? '320' : activeSpec.peakKw.toLocaleString()}{' '}
                <span className="text-xs font-normal text-[#8F96A3]">kW</span>
              </div>
            </div>
            <div className="h-8 w-px bg-white/10" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#8F96A3]">0–100 km/h</div>
              <div className="text-xl font-semibold text-[#F4F5F7]">
                {state.valetMode ? '4.20 s' : activeSpec.zeroToHundred}
              </div>
            </div>
            <div className="h-8 w-px bg-white/10" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#8F96A3]">Top Speed</div>
              <div className="text-xl font-semibold text-[#F4F5F7]">
                {state.valetMode ? '130' : activeSpec.topSpeedKmh}{' '}
                <span className="text-xs font-normal text-[#8F96A3]">km/h</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Drive Mode Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(['range', 'touring', 'sport', 'track'] as DriveMode[]).map((mode) => {
            const spec = DRIVE_MODE_SPECS[mode];
            const active = state.driveMode === mode;
            const lockedByValet = state.valetMode && mode !== 'range';

            return (
              <button
                key={mode}
                type="button"
                onClick={() => onSetDriveMode(mode)}
                disabled={lockedByValet}
                className={`min-h-[104px] p-4 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  active
                    ? 'bg-[#FF5A1F]/12 border-[#FF5A1F]/60 text-[#F4F5F7]'
                    : lockedByValet
                    ? 'bg-[#0A0B0E]/60 border-white/[0.04] text-[#8F96A3]/50 cursor-not-allowed'
                    : 'bg-[#0A0B0E] border-white/[0.07] text-[#F4F5F7] hover:bg-[#1C1F27]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-semibold">{spec.name}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'
                    }`}
                  >
                    {spec.peakKw} kW
                  </span>
                </div>
                <p className="text-xs text-[#8F96A3] mt-2 leading-relaxed">{spec.tagline}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Tuning Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Torque Vectoring & Launch Control */}
        <section className="lg:col-span-6 rounded-2xl bg-[#14161C] border border-white/[0.08] p-5 md:p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F4F5F7]">
                  Torque Vectoring & Traction
                </h2>
                <p className="text-xs text-[#8F96A3] mt-0.5">
                  Adjust front-to-rear motor split and slip threshold
                </p>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#FF5A1F]">
                {frontBias}:{state.rearTorqueBias}
              </span>
            </div>

            {/* Dual-Axle Power Distribution Bar */}
            <div className="mt-5 p-4 rounded-xl bg-[#0A0B0E] border border-white/[0.06]">
              <div className="flex items-center justify-between text-xs text-[#A1A8B3] font-mono tabular-nums mb-2">
                <span>Front Axle · {frontBias}%</span>
                <span>Rear Axle · {state.rearTorqueBias}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#1C1F27] overflow-hidden flex">
                <div
                  className="h-full bg-[#8F96A3] transition-all duration-150"
                  style={{ width: `${frontBias}%` }}
                />
                <div
                  className="h-full bg-[#FF5A1F] transition-all duration-150"
                  style={{ width: `${state.rearTorqueBias}%` }}
                />
              </div>

              <div className="mt-4">
                <label htmlFor="torque-bias-slider" className="sr-only">
                  Rear torque bias percentage
                </label>
                <input
                  id="torque-bias-slider"
                  type="range"
                  min={50}
                  max={90}
                  step={1}
                  value={state.rearTorqueBias}
                  onChange={(e) => onSetRearTorqueBias(Number(e.target.value))}
                  className="veloce-slider w-full"
                />
                <div className="flex justify-between text-[11px] text-[#8F96A3] mt-1">
                  <span>50:50 AWD Grip</span>
                  <span>70:30 Dynamic</span>
                  <span>10:90 Rear Drift</span>
                </div>
              </div>
            </div>

            {/* Traction Stage */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-medium text-[#F4F5F7]">Traction Control Stage</span>
                <span className="text-xs font-mono tabular-nums text-[#A1A8B3]">
                  Stage {state.tractionStage} / 5
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-[#0A0B0E] border border-white/[0.06]">
                {[1, 2, 3, 4, 5].map((stage) => {
                  const active = state.tractionStage === stage;
                  return (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => onSetTractionStage(stage)}
                      className={`min-h-[44px] rounded-lg font-mono text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                        active
                          ? 'bg-[#1C1F27] text-[#FF5A1F] border border-[#FF5A1F]/40'
                          : 'text-[#8F96A3] hover:text-[#F4F5F7]'
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Launch Control Arming */}
          <div className="pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#F4F5F7] flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#FF5A1F]" />
                <span>Launch Control</span>
              </div>
              <p className="text-xs text-[#8F96A3] mt-0.5">
                Pre-loads 1,420 kW inverters and lowers chassis to -25 mm
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleLaunchControl}
              className={`min-h-[48px] px-5 rounded-xl text-sm font-medium transition-all active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                state.launchControlArmed
                  ? 'bg-[#FF5A1F] text-white'
                  : 'bg-[#1C1F27] text-[#F4F5F7] border border-white/10 hover:bg-[#252A35]'
              }`}
            >
              {state.launchControlArmed ? 'Disarm Launch' : 'Arm Launch'}
            </button>
          </div>
        </section>

        {/* Right: Active Aero, Ride Height & Regen */}
        <section className="lg:col-span-6 rounded-2xl bg-[#14161C] border border-white/[0.08] p-5 md:p-6 space-y-6">
          {/* Active Rear Wing */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-[#A1A8B3]" />
                <h2 className="font-display text-base font-semibold text-[#F4F5F7]">
                  Active Carbon Wing
                </h2>
              </div>
              <span className="text-xs font-mono text-[#8F96A3]">
                {AERO_OPTIONS.find((o) => o.id === state.aeroAngle)?.detail}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {AERO_OPTIONS.map((opt) => {
                const active = state.aeroAngle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSetAeroAngle(opt.id)}
                    className={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                      active
                        ? 'bg-[#1C1F27] border-[#FF5A1F] text-[#F4F5F7]'
                        : 'bg-[#0A0B0E] border-white/[0.06] text-[#8F96A3] hover:text-[#F4F5F7]'
                    }`}
                  >
                    <div className="text-xs font-medium text-[#F4F5F7] whitespace-nowrap">
                      {opt.label}
                    </div>
                    <div className="text-[11px] font-mono text-[#8F96A3] mt-0.5 whitespace-nowrap">
                      {opt.detail}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ride Height */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-[#A1A8B3]" />
                <h2 className="font-display text-base font-semibold text-[#F4F5F7]">
                  Suspension Clearance
                </h2>
              </div>
              <span className="text-xs font-mono text-[#8F96A3]">
                {HEIGHT_OPTIONS.find((o) => o.id === state.rideHeight)?.detail}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {HEIGHT_OPTIONS.map((opt) => {
                const active = state.rideHeight === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSetRideHeight(opt.id)}
                    className={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                      active
                        ? 'bg-[#1C1F27] border-[#FF5A1F] text-[#F4F5F7]'
                        : 'bg-[#0A0B0E] border-white/[0.06] text-[#8F96A3] hover:text-[#F4F5F7]'
                    }`}
                  >
                    <div className="text-xs font-medium text-[#F4F5F7] whitespace-nowrap">
                      {opt.label}
                    </div>
                    <div className="text-[11px] font-mono text-[#8F96A3] mt-0.5 whitespace-nowrap">
                      {opt.detail}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Regenerative Braking */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#A1A8B3]" />
                <h2 className="font-display text-base font-semibold text-[#F4F5F7]">
                  Regenerative Braking
                </h2>
              </div>
              <span className="text-xs font-mono text-[#38BDF8]">Up to 420 kW recovery</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#0A0B0E] border border-white/[0.06]">
              {REGEN_OPTIONS.map((opt) => {
                const active = state.regenLevel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSetRegenLevel(opt.id)}
                    className={`min-h-[44px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                      active
                        ? 'bg-[#1C1F27] text-[#F4F5F7] border border-white/15'
                        : 'text-[#8F96A3] hover:text-[#F4F5F7]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Save Custom Preset */}
          <div className="pt-4 border-t border-white/[0.07]">
            <h3 className="text-sm font-medium text-[#F4F5F7] mb-2.5">Save Setup as OS Preset</h3>
            <form onSubmit={handleSave} className="flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="e.g. Alpine Hairpins"
                maxLength={28}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#0A0B0E] border border-white/10 text-sm text-[#F4F5F7] placeholder:text-[#8F96A3]/60 focus:outline-none focus:border-[#FF5A1F]"
              />
              <button
                type="submit"
                disabled={!presetName.trim()}
                className="min-h-[44px] px-4 rounded-xl bg-[#FF5A1F] text-white text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-40 hover:bg-[#E54D17] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Save</span>
              </button>
            </form>

            {state.presets.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {state.presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0A0B0E] border border-white/[0.05]"
                  >
                    <button
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      className="flex-1 min-h-[36px] text-left flex items-center gap-2 text-xs text-[#F4F5F7] hover:text-[#FF5A1F] transition-colors truncate"
                    >
                      <Check className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
                      <span className="font-medium truncate">{preset.name}</span>
                      <span className="text-[#8F96A3] font-mono">
                        · {DRIVE_MODE_SPECS[preset.driveMode].name} · {preset.rearTorqueBias}% Rear
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePreset(preset.id)}
                      aria-label={`Delete ${preset.name}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#8F96A3] hover:text-red-400 hover:bg-white/[0.05]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
