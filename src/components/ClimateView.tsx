import { useState } from 'react';
import { Minus, Plus, Power, Flame, Snowflake, Wind, Sun, Sparkles } from 'lucide-react';
import {
  VehicleState,
  GlassTint,
  AmbientHue,
  AMBIENT_HUE_META,
  VEHICLE_IMAGES,
} from '../types/vehicle';

interface ClimateViewProps {
  state: VehicleState;
  onToggleClimate: () => void;
  onAdjustTargetTemp: (temp: number) => void;
  onCycleSeatHeat: (seat: 'driverSeatHeat' | 'passengerSeatHeat') => void;
  onToggleSeatVentilation: () => void;
  onToggleDefrost: () => void;
  onToggleIonizer: () => void;
  onSetGlassTint: (tint: GlassTint) => void;
  onSetAmbientHue: (hue: AmbientHue) => void;
}

const TINT_OPTIONS: { id: GlassTint; label: string; shade: string }[] = [
  { id: 'clear', label: 'Clear', shade: '0% Tint' },
  { id: 'privacy', label: 'Privacy', shade: '40% Tint' },
  { id: 'opaque', label: 'Solar Shield', shade: '95% Tint' },
];

export function ClimateView({
  state,
  onToggleClimate,
  onAdjustTargetTemp,
  onCycleSeatHeat,
  onToggleSeatVentilation,
  onToggleDefrost,
  onToggleIonizer,
  onSetGlassTint,
  onSetAmbientHue,
}: ClimateViewProps) {
  const [imgError, setImgError] = useState(false);
  const ambientMeta = AMBIENT_HUE_META[state.ambientHue];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Cabin Preview + Canopy Glass Control */}
        <section className="lg:col-span-6 relative overflow-hidden rounded-2xl bg-[#14161C] border border-white/[0.08] min-h-[320px] flex flex-col justify-between">
          {!imgError ? (
            <img
              src={VEHICLE_IMAGES.cabinInterior}
              alt="Bugatti Chiron sculpted carbon and blue leather interior"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-300"
              style={{
                filter:
                  state.glassTint === 'opaque'
                    ? 'brightness(0.62)'
                    : state.glassTint === 'privacy'
                    ? 'brightness(0.82)'
                    : 'brightness(1)',
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-[#14161C]" />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/35 to-black/50"
          />

          {/* Subtle ambient light line reflecting selected cabin hue */}
          <div
            aria-hidden="true"
            className="relative z-10 h-[3px] w-full transition-colors duration-300"
            style={{ backgroundColor: ambientMeta.hex }}
          />

          <div className="relative z-10 p-5 md:p-6 flex-1 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-[#F4F5F7]">
                  Cabin & Thermal OS
                </h1>
                <div className="mt-1 flex items-center gap-2 text-xs text-[#B8BEC8] font-mono tabular-nums">
                  <span>Interior {state.cabinTempC.toFixed(1)}°C</span>
                  <span aria-hidden="true">·</span>
                  <span>Exterior {state.ambientTempC.toFixed(1)}°C</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleClimate}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] ${
                  state.climateOn
                    ? 'bg-[#38BDF8] text-[#0A0B0E]'
                    : 'bg-black/60 backdrop-blur-md text-[#F4F5F7] border border-white/15 hover:bg-black/80'
                }`}
              >
                <Power className="w-4 h-4" />
                <span>{state.climateOn ? 'Climate On' : 'Climate Off'}</span>
              </button>
            </div>

            {/* Ambient Spectrum Selector */}
            <div className="mt-8 pt-4 border-t border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#D1D5DB]">
                  Cabin Light · {ambientMeta.label}
                </span>
                <div className="flex items-center gap-2">
                  {(Object.keys(AMBIENT_HUE_META) as AmbientHue[]).map((hue) => {
                    const meta = AMBIENT_HUE_META[hue];
                    const selected = state.ambientHue === hue;
                    return (
                      <button
                        key={hue}
                        type="button"
                        onClick={() => onSetAmbientHue(hue)}
                        aria-label={`Set cabin light to ${meta.label}`}
                        className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border transition-transform active:scale-95 ${
                          selected
                            ? 'border-white bg-black/50'
                            : 'border-white/15 bg-black/30 hover:border-white/40'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: meta.hex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Temperature Dial & Climate Controls */}
        <section className="lg:col-span-6 rounded-2xl bg-[#14161C] border border-white/[0.08] p-5 md:p-6 flex flex-col justify-between gap-6">
          {/* Tactile Temperature Stepper */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#A1A8B3]">Target Cabin Temperature</span>
              <span className="text-xs font-mono text-[#8F96A3]">
                {state.climateOn ? 'Active Regulation' : 'Standby'}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#0A0B0E] border border-white/[0.06]">
              <button
                type="button"
                onClick={() => onAdjustTargetTemp(state.targetTempC - 0.5)}
                aria-label="Decrease target temperature"
                className="min-h-[52px] min-w-[52px] rounded-xl bg-[#1C1F27] border border-white/10 text-[#F4F5F7] hover:bg-[#252A35] active:scale-95 flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
              >
                <Minus className="w-5 h-5" />
              </button>

              <div className="text-center">
                <div className="font-mono text-4xl md:text-5xl font-semibold tabular-nums text-[#F4F5F7]">
                  {state.targetTempC.toFixed(1)}
                  <span className="text-xl text-[#8F96A3] ml-1">°C</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAdjustTargetTemp(state.targetTempC + 0.5)}
                aria-label="Increase target temperature"
                className="min-h-[52px] min-w-[52px] rounded-xl bg-[#1C1F27] border border-white/10 text-[#F4F5F7] hover:bg-[#252A35] active:scale-95 flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 px-1">
              <label htmlFor="temp-slider" className="sr-only">
                Target cabin temperature slider
              </label>
              <input
                id="temp-slider"
                type="range"
                min={16}
                max={28}
                step={0.5}
                value={state.targetTempC}
                onChange={(e) => onAdjustTargetTemp(Number(e.target.value))}
                className="veloce-slider w-full"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#8F96A3] mt-1">
                <span>16.0°C LO</span>
                <span>21.0°C Optimal</span>
                <span>28.0°C HI</span>
              </div>
            </div>
          </div>

          {/* Seat Heating & Ventilation */}
          <div>
            <h2 className="font-display text-base font-semibold text-[#F4F5F7] mb-3">
              Bucket Seat Comfort
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => onCycleSeatHeat('driverSeatHeat')}
                className={`min-h-[56px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between ${
                  state.driverSeatHeat > 0
                    ? 'bg-[#FF5A1F]/15 border-[#FF5A1F]/50 text-[#F4F5F7]'
                    : 'bg-[#0A0B0E] border-white/[0.06] text-[#F4F5F7] hover:bg-[#1C1F27]'
                }`}
              >
                <div>
                  <div className="text-xs font-medium">Driver Heat</div>
                  <div className="text-[11px] font-mono text-[#8F96A3]">
                    {state.driverSeatHeat === 0 ? 'Off' : `Level ${state.driverSeatHeat}`}
                  </div>
                </div>
                <Flame
                  className={`w-4 h-4 ${
                    state.driverSeatHeat > 0 ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => onCycleSeatHeat('passengerSeatHeat')}
                className={`min-h-[56px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between ${
                  state.passengerSeatHeat > 0
                    ? 'bg-[#FF5A1F]/15 border-[#FF5A1F]/50 text-[#F4F5F7]'
                    : 'bg-[#0A0B0E] border-white/[0.06] text-[#F4F5F7] hover:bg-[#1C1F27]'
                }`}
              >
                <div>
                  <div className="text-xs font-medium">Passenger</div>
                  <div className="text-[11px] font-mono text-[#8F96A3]">
                    {state.passengerSeatHeat === 0 ? 'Off' : `Level ${state.passengerSeatHeat}`}
                  </div>
                </div>
                <Flame
                  className={`w-4 h-4 ${
                    state.passengerSeatHeat > 0 ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={onToggleSeatVentilation}
                className={`min-h-[56px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between ${
                  state.seatVentilation
                    ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#F4F5F7]'
                    : 'bg-[#0A0B0E] border-white/[0.06] text-[#F4F5F7] hover:bg-[#1C1F27]'
                }`}
              >
                <div>
                  <div className="text-xs font-medium">Ventilation</div>
                  <div className="text-[11px] font-mono text-[#8F96A3]">
                    {state.seatVentilation ? 'Cooling' : 'Off'}
                  </div>
                </div>
                <Snowflake
                  className={`w-4 h-4 ${
                    state.seatVentilation ? 'text-[#38BDF8]' : 'text-[#8F96A3]'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Electrochromic Canopy & Air Quality */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.07]">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#A1A8B3] mb-2">
                <Sun className="w-3.5 h-3.5" />
                <span>Electrochromic Canopy</span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0A0B0E] border border-white/[0.06]">
                {TINT_OPTIONS.map((opt) => {
                  const active = state.glassTint === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetGlassTint(opt.id)}
                      className={`min-h-[40px] px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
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

            <div>
              <div className="text-xs font-medium text-[#A1A8B3] mb-2">Glass & Air Systems</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleDefrost}
                  className={`min-h-[48px] px-3 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    state.defrostOn
                      ? 'bg-[#FF5A1F]/15 border-[#FF5A1F]/50 text-[#F4F5F7]'
                      : 'bg-[#0A0B0E] border-white/[0.06] text-[#8F96A3] hover:text-[#F4F5F7]'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" />
                  <span>Defrost</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleIonizer}
                  className={`min-h-[48px] px-3 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    state.ionizerActive
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#F4F5F7]'
                      : 'bg-[#0A0B0E] border-white/[0.06] text-[#8F96A3] hover:text-[#F4F5F7]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>HEPA Pure</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
