import { useState } from 'react';
import { X } from 'lucide-react';
import { AppTab } from './types/vehicle';
import { useVehicleState } from './hooks/useVehicleState';
import { TopNav } from './components/TopNav';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CockpitView } from './components/CockpitView';
import { DynamicsView } from './components/DynamicsView';
import { ClimateView } from './components/ClimateView';
import { EnergyView } from './components/EnergyView';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('cockpit');
  const {
    state,
    feedback,
    estimatedRangeKm,
    dismissFeedback,
    toggleIgnition,
    toggleLock,
    toggleSentry,
    triggerFlashLights,
    toggleLights,
    toggleCompartment,
    toggleValetMode,
    setDriveMode,
    setAeroAngle,
    setRideHeight,
    setRegenLevel,
    setRearTorqueBias,
    setTractionStage,
    toggleLaunchControl,
    toggleClimate,
    adjustTargetTemp,
    cycleSeatHeat,
    toggleSeatVentilation,
    toggleDefrost,
    toggleIonizer,
    setGlassTint,
    setAmbientHue,
    setChargeLimit,
    toggleCharging,
    togglePreconditionBattery,
    toggleScheduledDeparture,
    setScheduledDepartureTime,
    selectChargingStation,
    applyPreset,
    savePreset,
    deletePreset,
  } = useVehicleState();

  const handleToggleLock = () => {
    if (!state.locked) {
      setActiveTab('cockpit');
    }
    toggleLock();
  };

  const handleToggleIgnition = () => {
    if (state.ignitionOn) {
      setActiveTab('cockpit');
    }
    toggleIgnition();
  };

  const currentTab: AppTab = state.ignitionOn ? activeTab : 'cockpit';

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#F4F5F7] flex flex-col">
      {state.ignitionOn && (
        <TopNav
          activeTab={currentTab}
          onSelectTab={setActiveTab}
          locked={state.locked}
          onToggleLock={handleToggleLock}
          batteryPercent={state.batteryPercent}
          estimatedRangeKm={estimatedRangeKm}
        />
      )}

      {/* Responsive main canvas — full bleed on standby, thumb-padded cockpit after Start */}
      <main
        className={
          state.ignitionOn
            ? `relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 pt-4 pb-24 md:pb-10 ${
                currentTab === 'cockpit' ? 'pointer-events-none' : ''
              }`
            : 'relative z-10 flex-1 w-full pointer-events-none'
        }
      >
        {currentTab === 'cockpit' && (
          <CockpitView
            state={state}
            estimatedRangeKm={estimatedRangeKm}
            onToggleIgnition={handleToggleIgnition}
            onToggleLock={handleToggleLock}
            onToggleClimate={toggleClimate}
            onFlashLights={triggerFlashLights}
            onToggleLights={toggleLights}
            onToggleSentry={toggleSentry}
            onToggleValet={toggleValetMode}
            onToggleCompartment={toggleCompartment}
            onSetDriveMode={setDriveMode}
            onApplyPreset={applyPreset}
            onNavigateTab={setActiveTab}
          />
        )}

        {currentTab === 'dynamics' && (
          <DynamicsView
            state={state}
            onSetDriveMode={setDriveMode}
            onSetAeroAngle={setAeroAngle}
            onSetRideHeight={setRideHeight}
            onSetRegenLevel={setRegenLevel}
            onSetRearTorqueBias={setRearTorqueBias}
            onSetTractionStage={setTractionStage}
            onToggleLaunchControl={toggleLaunchControl}
            onApplyPreset={applyPreset}
            onSavePreset={savePreset}
            onDeletePreset={deletePreset}
          />
        )}

        {currentTab === 'climate' && (
          <ClimateView
            state={state}
            onToggleClimate={toggleClimate}
            onAdjustTargetTemp={adjustTargetTemp}
            onCycleSeatHeat={cycleSeatHeat}
            onToggleSeatVentilation={toggleSeatVentilation}
            onToggleDefrost={toggleDefrost}
            onToggleIonizer={toggleIonizer}
            onSetGlassTint={setGlassTint}
            onSetAmbientHue={setAmbientHue}
          />
        )}

        {currentTab === 'energy' && (
          <EnergyView
            state={state}
            estimatedRangeKm={estimatedRangeKm}
            onSetChargeLimit={setChargeLimit}
            onToggleCharging={toggleCharging}
            onTogglePreconditionBattery={togglePreconditionBattery}
            onToggleScheduledDeparture={toggleScheduledDeparture}
            onSetScheduledDepartureTime={setScheduledDepartureTime}
            onSelectStation={selectChargingStation}
          />
        )}
      </main>

      {/* Live OS Command Confirmation Banner */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-50 md:max-w-sm"
        >
          <div
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border bg-[#14161C]/95 shadow-2xl ${
              feedback.tone === 'accent'
                ? 'border-[#FF5A1F]/50'
                : feedback.tone === 'sapphire'
                ? 'border-[#38BDF8]/50'
                : 'border-white/15'
            }`}
          >
            <span className="text-xs md:text-sm font-medium text-[#F4F5F7]">
              {feedback.message}
            </span>
            <button
              type="button"
              onClick={dismissFeedback}
              aria-label="Dismiss notification"
              className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-[#8F96A3] hover:text-[#F4F5F7]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {state.ignitionOn && (
        <MobileBottomNav activeTab={currentTab} onSelectTab={setActiveTab} />
      )}
    </div>
  );
}
