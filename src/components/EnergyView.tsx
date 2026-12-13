import { Zap, Thermometer, Clock, MapPin, Navigation, Check } from 'lucide-react';
import { VehicleState, CHARGING_STATIONS } from '../types/vehicle';

interface EnergyViewProps {
  state: VehicleState;
  estimatedRangeKm: number;
  onSetChargeLimit: (limit: number) => void;
  onToggleCharging: () => void;
  onTogglePreconditionBattery: () => void;
  onToggleScheduledDeparture: () => void;
  onSetScheduledDepartureTime: (time: string) => void;
  onSelectStation: (id: string, name: string) => void;
}

export function EnergyView({
  state,
  estimatedRangeKm,
  onSetChargeLimit,
  onToggleCharging,
  onTogglePreconditionBattery,
  onToggleScheduledDeparture,
  onSetScheduledDepartureTime,
  onSelectStation,
}: EnergyViewProps) {
  const remainingPercent = Math.max(0, state.chargeLimitPercent - state.batteryPercent);
  const etaMinutes =
    state.isCharging && state.chargeRateKw > 0
      ? Math.max(1, Math.round((remainingPercent * 1.2 * 60) / state.chargeRateKw))
      : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 800V Battery Architecture & Charging Controller */}
        <section className="lg:col-span-7 rounded-2xl bg-[#14161C] border border-white/[0.08] p-5 md:p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold text-[#F4F5F7]">
                  800V Energy & Charging
                </h1>
                <p className="text-xs text-[#8F96A3] mt-1">
                  120 kWh structural silicon-anode pack · Max 350 kW DC fast charge
                </p>
              </div>

              <button
                type="button"
                onClick={onToggleCharging}
                className={`min-h-[48px] px-5 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                  state.isCharging
                    ? 'bg-[#38BDF8] text-[#0A0B0E]'
                    : 'bg-[#1C1F27] text-[#F4F5F7] border border-white/10 hover:bg-[#252A35]'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>{state.isCharging ? 'Stop Charging' : 'Start DC Charge'}</span>
              </button>
            </div>

            {/* Main Battery Progress Visualization */}
            <div className="mt-6 p-5 rounded-2xl bg-[#0A0B0E] border border-white/[0.06]">
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                <div className="flex items-baseline gap-3 font-mono tabular-nums">
                  <span className="text-4xl font-semibold text-[#F4F5F7]">
                    {state.batteryPercent}%
                  </span>
                  <span className="text-sm text-[#A1A8B3]">
                    / {estimatedRangeKm} km est.
                  </span>
                </div>

                <div className="font-mono text-xs tabular-nums text-[#38BDF8]">
                  {state.isCharging
                    ? `Charging at ${state.chargeRateKw} kW · ${etaMinutes} min to ${state.chargeLimitPercent}%`
                    : `Limit set to ${state.chargeLimitPercent}%`}
                </div>
              </div>

              {/* Battery Bar with Limit Marker */}
              <div className="relative h-5 w-full rounded-lg bg-[#1C1F27] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    state.isCharging ? 'bg-[#38BDF8]' : 'bg-[#F4F5F7]'
                  }`}
                  style={{ width: `${state.batteryPercent}%` }}
                />
                {/* Limit marker line */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 w-0.5 bg-[#FF5A1F]"
                  style={{ left: `${state.chargeLimitPercent}%` }}
                />
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#A1A8B3]">Charge Limit</span>
                  <span className="font-mono tabular-nums text-[#F4F5F7]">
                    {state.chargeLimitPercent}% ({Math.round((state.chargeLimitPercent / 100) * 610)} km)
                  </span>
                </div>
                <label htmlFor="charge-limit-slider" className="sr-only">
                  Charge limit percentage
                </label>
                <input
                  id="charge-limit-slider"
                  type="range"
                  min={50}
                  max={100}
                  step={5}
                  value={state.chargeLimitPercent}
                  onChange={(e) => onSetChargeLimit(Number(e.target.value))}
                  className="veloce-slider w-full"
                />
                <div className="flex justify-between text-[11px] text-[#8F96A3] font-mono mt-1">
                  <span>50% Storage</span>
                  <span>80% Daily</span>
                  <span>100% Endurance</span>
                </div>
              </div>
            </div>
          </div>

          {/* Thermal Conditioning & Departure Scheduler */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onTogglePreconditionBattery}
              className={`min-h-[68px] p-4 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 ${
                state.preconditionBattery
                  ? 'bg-[#38BDF8]/12 border-[#38BDF8]/45 text-[#F4F5F7]'
                  : 'bg-[#0A0B0E] border-white/[0.06] text-[#F4F5F7] hover:bg-[#1C1F27]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Thermometer
                  className={`w-5 h-5 shrink-0 ${
                    state.preconditionBattery ? 'text-[#38BDF8]' : 'text-[#8F96A3]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">Battery Precondition</div>
                  <div className="text-xs font-mono text-[#8F96A3] tabular-nums">
                    Pack Temp: {state.batteryTempC}°C
                  </div>
                </div>
              </div>
              <span className="text-xs font-medium text-[#A1A8B3] shrink-0">
                {state.preconditionBattery ? 'On' : 'Off'}
              </span>
            </button>

            <div className="min-h-[68px] p-4 rounded-xl bg-[#0A0B0E] border border-white/[0.06] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onToggleScheduledDeparture}
                className="flex items-center gap-3 text-left min-w-0"
              >
                <Clock
                  className={`w-5 h-5 shrink-0 ${
                    state.scheduledDepartureEnabled ? 'text-[#FF5A1F]' : 'text-[#8F96A3]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#F4F5F7] truncate">Departure</div>
                  <div className="text-xs text-[#8F96A3]">
                    {state.scheduledDepartureEnabled ? 'Scheduled' : 'Off'}
                  </div>
                </div>
              </button>

              <input
                type="time"
                aria-label="Scheduled departure time"
                value={state.scheduledDepartureTime}
                onChange={(e) => onSetScheduledDepartureTime(e.target.value)}
                className="min-h-[40px] px-2.5 rounded-lg bg-[#14161C] border border-white/10 font-mono text-xs text-[#F4F5F7] focus:outline-none focus:border-[#FF5A1F]"
              />
            </div>
          </div>
        </section>

        {/* Right: Nearby 800V HyperCharge Stations & Consumption */}
        <section className="lg:col-span-5 rounded-2xl bg-[#14161C] border border-white/[0.08] p-5 md:p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4F5F7]">
              Nearby 800V Superchargers
            </h2>
            <p className="text-xs text-[#8F96A3] mt-0.5">
              Select a hub to send navigation and pre-warm the battery pack
            </p>

            <div className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {CHARGING_STATIONS.map((station) => {
                const selected = state.selectedStationId === station.id;
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => onSelectStation(station.id, station.name)}
                    className="w-full min-h-[68px] py-3.5 px-2 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors rounded-lg"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                          selected
                            ? 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#38BDF8]'
                            : 'bg-[#1C1F27] border-white/[0.08] text-[#A1A8B3]'
                        }`}
                      >
                        {selected ? <Check className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#F4F5F7] truncate">
                          {station.name}
                        </div>
                        <div className="text-xs text-[#8F96A3] font-mono tabular-nums mt-0.5">
                          {station.distanceKm} km · {station.maxKw} kW · {station.availableStalls}/
                          {station.totalStalls} open · {station.pricePerKwh}
                        </div>
                      </div>
                    </div>
                    <Navigation
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-[#38BDF8]' : 'text-[#8F96A3]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trip Energy Breakdown */}
          <div className="pt-2">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium text-[#A1A8B3]">Last 100 km Energy Split</span>
              <span className="font-mono tabular-nums text-[#F4F5F7]">
                {state.efficiencyWhKm} Wh/km avg
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-[#0A0B0E] overflow-hidden flex gap-0.5">
              <div className="h-full bg-[#FF5A1F]" style={{ width: '68%' }} title="Drivetrain" />
              <div className="h-full bg-[#38BDF8]" style={{ width: '14%' }} title="Climate & Thermal" />
              <div className="h-full bg-[#8F96A3]" style={{ width: '18%' }} title="Regen Offset" />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div>
                <div className="text-[#8F96A3]">Drivetrain</div>
                <div className="text-[#F4F5F7] font-semibold mt-0.5">68%</div>
              </div>
              <div>
                <div className="text-[#8F96A3]">Thermal</div>
                <div className="text-[#F4F5F7] font-semibold mt-0.5">14%</div>
              </div>
              <div>
                <div className="text-[#8F96A3]">Regen Gain</div>
                <div className="text-[#38BDF8] font-semibold mt-0.5">+18%</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
