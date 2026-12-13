import { useState, useEffect, useCallback, useRef } from 'react';
import {
  VehicleState,
  DriveMode,
  AeroAngle,
  RideHeight,
  RegenLevel,
  GlassTint,
  AmbientHue,
  CustomPreset,
  DRIVE_MODE_SPECS,
} from '../types/vehicle';

const STORAGE_KEY = 'veloce_r_one_os_state_v1';

const DEFAULT_STATE: VehicleState = {
  ignitionOn: false,
  locked: true,
  sentryActive: true,
  lightsOn: false,
  frunkOpen: false,
  rearDeckOpen: false,
  chargePortOpen: false,
  driverDoorOpen: false,
  passengerDoorOpen: false,
  valetMode: false,
  driveMode: 'touring',
  aeroAngle: 'auto',
  rideHeight: 'standard',
  regenLevel: 'balanced',
  rearTorqueBias: 65,
  tractionStage: 2,
  launchControlArmed: false,
  climateOn: false,
  targetTempC: 20.5,
  cabinTempC: 24.0,
  ambientTempC: 22.0,
  driverSeatHeat: 0,
  passengerSeatHeat: 0,
  seatVentilation: false,
  defrostOn: false,
  ionizerActive: true,
  glassTint: 'privacy',
  ambientHue: 'amber',
  batteryPercent: 84,
  chargeLimitPercent: 90,
  isCharging: false,
  chargeRateKw: 0,
  batteryTempC: 24,
  preconditionBattery: false,
  scheduledDepartureEnabled: true,
  scheduledDepartureTime: '07:30',
  selectedStationId: null,
  odometerKm: 4218,
  efficiencyWhKm: 194,
  tires: [
    { id: 'FL', label: 'Front Left', psi: 38.2, tempC: 29 },
    { id: 'FR', label: 'Front Right', psi: 38.4, tempC: 29 },
    { id: 'RL', label: 'Rear Left', psi: 41.0, tempC: 31 },
    { id: 'RR', label: 'Rear Right', psi: 41.1, tempC: 31 },
  ],
  presets: [
    {
      id: 'preset-canyon',
      name: 'Canyon Attack',
      driveMode: 'sport',
      aeroAngle: 'high_downforce',
      rideHeight: 'low',
      regenLevel: 'high',
      rearTorqueBias: 78,
      tractionStage: 3,
    },
    {
      id: 'preset-night',
      name: 'Night Cruise',
      driveMode: 'touring',
      aeroAngle: 'low_drag',
      rideHeight: 'standard',
      regenLevel: 'one_pedal',
      rearTorqueBias: 60,
      tractionStage: 1,
    },
  ],
};

function loadInitialState(): VehicleState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<VehicleState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      ignitionOn: false,
      tires: Array.isArray(parsed.tires) && parsed.tires.length === 4 ? parsed.tires : DEFAULT_STATE.tires,
      presets: Array.isArray(parsed.presets) ? parsed.presets : DEFAULT_STATE.presets,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface FeedbackNotice {
  id: number;
  message: string;
  tone: 'neutral' | 'accent' | 'sapphire';
}

export function useVehicleState() {
  const [state, setState] = useState<VehicleState>(loadInitialState);
  const [feedback, setFeedback] = useState<FeedbackNotice | null>(null);
  const timerRef = useRef<number | null>(null);

  const notify = useCallback((message: string, tone: FeedbackNotice['tone'] = 'neutral') => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setFeedback({ id: Date.now(), message, tone });
    timerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Live thermal & charging simulation tick
  useEffect(() => {
    const interval = window.setInterval(() => {
      setState((prev) => {
        let next = prev;
        let changed = false;

        if (prev.climateOn && Math.abs(prev.cabinTempC - prev.targetTempC) > 0.05) {
          const delta = prev.targetTempC > prev.cabinTempC ? 0.2 : -0.2;
          const updatedCabin = Number((prev.cabinTempC + delta).toFixed(1));
          next = { ...next, cabinTempC: updatedCabin };
          changed = true;
        }

        if (prev.preconditionBattery && prev.batteryTempC < 36) {
          next = { ...next, batteryTempC: prev.batteryTempC + 1 };
          changed = true;
        }

        if (prev.isCharging) {
          if (prev.batteryPercent >= prev.chargeLimitPercent) {
            next = {
              ...next,
              isCharging: false,
              chargeRateKw: 0,
            };
            changed = true;
          } else {
            const taper = prev.batteryPercent > 80 ? 115 : prev.batteryPercent > 65 ? 240 : 342;
            next = {
              ...next,
              batteryPercent: Math.min(prev.chargeLimitPercent, prev.batteryPercent + 1),
              chargeRateKw: taper,
            };
            changed = true;
          }
        }

        return changed ? next : prev;
      });
    }, 2200);

    return () => window.clearInterval(interval);
  }, []);

  const toggleLock = useCallback(() => {
    setState((prev) => {
      const nextLocked = !prev.locked;
      notify(
        nextLocked ? 'Vehicle locked · Sentry armed' : 'Vehicle unlocked · Welcome sequence active',
        nextLocked ? 'neutral' : 'accent',
      );
      return {
        ...prev,
        locked: nextLocked,
        ignitionOn: nextLocked ? false : prev.ignitionOn,
        launchControlArmed: nextLocked ? false : prev.launchControlArmed,
        driverDoorOpen: nextLocked ? false : prev.driverDoorOpen,
        passengerDoorOpen: nextLocked ? false : prev.passengerDoorOpen,
      };
    });
  }, [notify]);

  const toggleIgnition = useCallback(() => {
    setState((prev) => {
      const nextOn = !prev.ignitionOn;
      if (nextOn) {
        const spec = DRIVE_MODE_SPECS[prev.driveMode];
        notify(
          `Powertrain started · ${spec.name} mode (${prev.valetMode ? 320 : spec.peakKw} kW ready)`,
          'accent',
        );
        return {
          ...prev,
          ignitionOn: true,
          locked: false,
          lightsOn: true,
        };
      }
      notify('Powertrain stopped · Vehicle in standby', 'neutral');
      return {
        ...prev,
        ignitionOn: false,
        launchControlArmed: false,
        lightsOn: false,
      };
    });
  }, [notify]);

  const toggleSentry = useCallback(() => {
    setState((prev) => {
      const next = !prev.sentryActive;
      notify(next ? 'Sentry Guard enabled' : 'Sentry Guard paused');
      return { ...prev, sentryActive: next };
    });
  }, [notify]);

  const triggerFlashLights = useCallback(() => {
    setState((prev) => ({ ...prev, lightsOn: true }));
    notify('Headlights & horn pulsed');
    window.setTimeout(() => {
      setState((prev) => ({ ...prev, lightsOn: false }));
    }, 1600);
  }, [notify]);

  const toggleLights = useCallback(() => {
    setState((prev) => {
      const next = !prev.lightsOn;
      notify(next ? 'Blade headlights illuminated' : 'Headlights turned off');
      return { ...prev, lightsOn: next };
    });
  }, [notify]);

  const toggleCompartment = useCallback(
    (part: 'frunkOpen' | 'rearDeckOpen' | 'chargePortOpen' | 'driverDoorOpen' | 'passengerDoorOpen') => {
      const labels: Record<typeof part, string> = {
        frunkOpen: 'Front trunk',
        rearDeckOpen: 'Rear aero deck',
        chargePortOpen: '800V charge port',
        driverDoorOpen: 'Driver dihedral door',
        passengerDoorOpen: 'Passenger dihedral door',
      };
      setState((prev) => {
        const opening = !prev[part];
        if (opening && prev.locked && (part === 'driverDoorOpen' || part === 'passengerDoorOpen')) {
          notify(`${labels[part]} opened · Vehicle unlocked`, 'accent');
          return { ...prev, locked: false, [part]: true };
        }
        notify(`${labels[part]} ${opening ? 'opened' : 'closed'}`);
        return { ...prev, [part]: opening };
      });
    },
    [notify],
  );

  const toggleValetMode = useCallback(() => {
    setState((prev) => {
      const next = !prev.valetMode;
      notify(
        next ? 'Valet limit active · Power capped at 320 kW' : 'Valet limit removed · Full power restored',
        next ? 'accent' : 'neutral',
      );
      return {
        ...prev,
        valetMode: next,
        driveMode: next ? 'range' : prev.driveMode,
        launchControlArmed: false,
      };
    });
  }, [notify]);

  const setDriveMode = useCallback(
    (mode: DriveMode) => {
      setState((prev) => {
        if (prev.valetMode && mode !== 'range') {
          notify('Disable Valet Mode to unlock sport drive modes', 'accent');
          return prev;
        }
        const spec = DRIVE_MODE_SPECS[mode];
        notify(`${spec.name} mode active · ${spec.peakKw.toLocaleString()} kW profile`, mode === 'track' ? 'accent' : 'neutral');
        return {
          ...prev,
          driveMode: mode,
          aeroAngle: spec.defaultAero,
          rideHeight: spec.defaultHeight,
          rearTorqueBias: spec.defaultTorqueBias,
          launchControlArmed: mode === 'track' ? prev.launchControlArmed : false,
        };
      });
    },
    [notify],
  );

  const setAeroAngle = useCallback(
    (aeroAngle: AeroAngle) => {
      const names: Record<AeroAngle, string> = {
        auto: 'Auto Adaptive',
        low_drag: 'Low Drag',
        high_downforce: 'High Downforce',
        airbrake: 'Full Airbrake',
      };
      notify(`Rear wing set to ${names[aeroAngle]}`);
      setState((prev) => ({ ...prev, aeroAngle }));
    },
    [notify],
  );

  const setRideHeight = useCallback(
    (rideHeight: RideHeight) => {
      const names: Record<RideHeight, string> = {
        low: 'Track Low (-25 mm)',
        standard: 'Standard Clearance',
        lift: 'Nose Lift (+40 mm)',
      };
      notify(`Active suspension: ${names[rideHeight]}`);
      setState((prev) => ({ ...prev, rideHeight }));
    },
    [notify],
  );

  const setRegenLevel = useCallback(
    (regenLevel: RegenLevel) => {
      const names: Record<RegenLevel, string> = {
        low: 'Low Coasting',
        balanced: 'Balanced Regen',
        high: 'High Recovery',
        one_pedal: 'One-Pedal Drive',
      };
      notify(`Regenerative braking: ${names[regenLevel]}`);
      setState((prev) => ({ ...prev, regenLevel }));
    },
    [notify],
  );

  const setRearTorqueBias = useCallback((rearTorqueBias: number) => {
    setState((prev) => ({ ...prev, rearTorqueBias }));
  }, []);

  const setTractionStage = useCallback(
    (tractionStage: number) => {
      notify(`Traction control set to Stage ${tractionStage}`);
      setState((prev) => ({ ...prev, tractionStage }));
    },
    [notify],
  );

  const toggleLaunchControl = useCallback(() => {
    setState((prev) => {
      if (prev.valetMode) {
        notify('Launch Control unavailable in Valet Mode', 'accent');
        return prev;
      }
      const next = !prev.launchControlArmed;
      notify(
        next ? 'Launch Control armed · Dual motors primed' : 'Launch Control disarmed',
        next ? 'accent' : 'neutral',
      );
      return {
        ...prev,
        launchControlArmed: next,
        driveMode: next ? 'track' : prev.driveMode,
        aeroAngle: next ? 'high_downforce' : prev.aeroAngle,
        rideHeight: next ? 'low' : prev.rideHeight,
      };
    });
  }, [notify]);

  const toggleClimate = useCallback(() => {
    setState((prev) => {
      const next = !prev.climateOn;
      notify(
        next ? `Cabin preconditioning to ${prev.targetTempC.toFixed(1)} °C` : 'Cabin climate paused',
        next ? 'sapphire' : 'neutral',
      );
      return { ...prev, climateOn: next };
    });
  }, [notify]);

  const adjustTargetTemp = useCallback((temp: number) => {
    const clamped = Math.min(28, Math.max(16, Number(temp.toFixed(1))));
    setState((prev) => ({ ...prev, targetTempC: clamped, climateOn: true }));
  }, []);

  const cycleSeatHeat = useCallback((seat: 'driverSeatHeat' | 'passengerSeatHeat') => {
    setState((prev) => {
      const nextLevel = (prev[seat] + 1) % 4;
      const label = seat === 'driverSeatHeat' ? 'Driver seat' : 'Passenger seat';
      notify(`${label} heating: ${nextLevel === 0 ? 'Off' : `Level ${nextLevel}`}`);
      return { ...prev, [seat]: nextLevel, seatVentilation: nextLevel > 0 ? false : prev.seatVentilation };
    });
  }, [notify]);

  const toggleSeatVentilation = useCallback(() => {
    setState((prev) => {
      const next = !prev.seatVentilation;
      notify(next ? 'Seat cooling ventilation active' : 'Seat ventilation off', next ? 'sapphire' : 'neutral');
      return {
        ...prev,
        seatVentilation: next,
        driverSeatHeat: next ? 0 : prev.driverSeatHeat,
        passengerSeatHeat: next ? 0 : prev.passengerSeatHeat,
      };
    });
  }, [notify]);

  const toggleDefrost = useCallback(() => {
    setState((prev) => {
      const next = !prev.defrostOn;
      notify(next ? 'Max windshield & mirror defrost active' : 'Defrost turned off', next ? 'accent' : 'neutral');
      return { ...prev, defrostOn: next, climateOn: next ? true : prev.climateOn };
    });
  }, [notify]);

  const toggleIonizer = useCallback(() => {
    setState((prev) => {
      const next = !prev.ionizerActive;
      notify(next ? 'Cabin HEPA & plasma ionizer active' : 'Ionizer paused');
      return { ...prev, ionizerActive: next };
    });
  }, [notify]);

  const setGlassTint = useCallback(
    (glassTint: GlassTint) => {
      const names: Record<GlassTint, string> = {
        clear: 'Clear Panoramic',
        privacy: '40% Privacy Tint',
        opaque: '95% Solar Shield',
      };
      notify(`Electrochromic roof: ${names[glassTint]}`);
      setState((prev) => ({ ...prev, glassTint }));
    },
    [notify],
  );

  const setAmbientHue = useCallback(
    (ambientHue: AmbientHue) => {
      setState((prev) => ({ ...prev, ambientHue }));
    },
    [],
  );

  const setChargeLimit = useCallback((chargeLimitPercent: number) => {
    setState((prev) => ({ ...prev, chargeLimitPercent }));
  }, []);

  const toggleCharging = useCallback(() => {
    setState((prev) => {
      if (!prev.isCharging && prev.batteryPercent >= prev.chargeLimitPercent) {
        notify(`Battery already at ${prev.chargeLimitPercent}% charge limit`, 'sapphire');
        return prev;
      }
      const next = !prev.isCharging;
      notify(
        next ? '800V DC fast charging initiated' : 'Charging session stopped',
        next ? 'sapphire' : 'neutral',
      );
      return {
        ...prev,
        isCharging: next,
        chargePortOpen: next ? true : prev.chargePortOpen,
        chargeRateKw: next ? (prev.batteryPercent > 80 ? 115 : 342) : 0,
      };
    });
  }, [notify]);

  const togglePreconditionBattery = useCallback(() => {
    setState((prev) => {
      const next = !prev.preconditionBattery;
      notify(
        next ? 'Battery thermal preconditioning active' : 'Battery preconditioning off',
        next ? 'sapphire' : 'neutral',
      );
      return { ...prev, preconditionBattery: next };
    });
  }, [notify]);

  const toggleScheduledDeparture = useCallback(() => {
    setState((prev) => {
      const next = !prev.scheduledDepartureEnabled;
      notify(next ? `Departure scheduled for ${prev.scheduledDepartureTime}` : 'Scheduled departure disabled');
      return { ...prev, scheduledDepartureEnabled: next };
    });
  }, [notify]);

  const setScheduledDepartureTime = useCallback((scheduledDepartureTime: string) => {
    setState((prev) => ({ ...prev, scheduledDepartureTime }));
  }, []);

  const selectChargingStation = useCallback(
    (stationId: string, stationName: string) => {
      setState((prev) => ({
        ...prev,
        selectedStationId: stationId,
        preconditionBattery: true,
      }));
      notify(`Route sent to car · Preconditioning for ${stationName}`, 'sapphire');
    },
    [notify],
  );

  const applyPreset = useCallback(
    (preset: CustomPreset) => {
      setState((prev) => {
        if (prev.valetMode && preset.driveMode !== 'range') {
          notify('Disable Valet Mode to load performance presets', 'accent');
          return prev;
        }
        notify(`Loaded "${preset.name}" setup`, 'accent');
        return {
          ...prev,
          driveMode: preset.driveMode,
          aeroAngle: preset.aeroAngle,
          rideHeight: preset.rideHeight,
          regenLevel: preset.regenLevel,
          rearTorqueBias: preset.rearTorqueBias,
          tractionStage: preset.tractionStage,
        };
      });
    },
    [notify],
  );

  const savePreset = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setState((prev) => {
        const newPreset: CustomPreset = {
          id: `preset-${Date.now()}`,
          name: trimmed,
          driveMode: prev.driveMode,
          aeroAngle: prev.aeroAngle,
          rideHeight: prev.rideHeight,
          regenLevel: prev.regenLevel,
          rearTorqueBias: prev.rearTorqueBias,
          tractionStage: prev.tractionStage,
        };
        notify(`Saved preset "${trimmed}"`, 'accent');
        return {
          ...prev,
          presets: [newPreset, ...prev.presets].slice(0, 6),
        };
      });
    },
    [notify],
  );

  const deletePreset = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        presets: prev.presets.filter((p) => p.id !== id),
      }));
      notify('Custom preset removed');
    },
    [notify],
  );

  // Derived estimated range (base 610 km at 100% in Touring)
  const modeSpec = DRIVE_MODE_SPECS[state.driveMode];
  const estimatedRangeKm = Math.round((state.batteryPercent / 100) * 610 * modeSpec.rangeFactor);

  return {
    state,
    feedback,
    estimatedRangeKm,
    dismissFeedback: () => setFeedback(null),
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
  };
}
