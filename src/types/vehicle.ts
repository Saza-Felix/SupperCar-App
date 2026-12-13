export type AppTab = 'cockpit' | 'dynamics' | 'climate' | 'energy';

export type DriveMode = 'range' | 'touring' | 'sport' | 'track';

export type AeroAngle = 'auto' | 'low_drag' | 'high_downforce' | 'airbrake';

export type RideHeight = 'low' | 'standard' | 'lift';

export type RegenLevel = 'low' | 'balanced' | 'high' | 'one_pedal';

export type GlassTint = 'clear' | 'privacy' | 'opaque';

export type AmbientHue = 'amber' | 'titanium' | 'sapphire' | 'crimson';

export interface TireTelemetry {
  id: 'FL' | 'FR' | 'RL' | 'RR';
  label: string;
  psi: number;
  tempC: number;
}

export interface CustomPreset {
  id: string;
  name: string;
  driveMode: DriveMode;
  aeroAngle: AeroAngle;
  rideHeight: RideHeight;
  regenLevel: RegenLevel;
  rearTorqueBias: number;
  tractionStage: number;
}

export interface ChargingStation {
  id: string;
  name: string;
  distanceKm: number;
  maxKw: number;
  availableStalls: number;
  totalStalls: number;
  pricePerKwh: string;
}

export interface VehicleState {
  ignitionOn: boolean;
  locked: boolean;
  sentryActive: boolean;
  lightsOn: boolean;
  frunkOpen: boolean;
  rearDeckOpen: boolean;
  chargePortOpen: boolean;
  driverDoorOpen: boolean;
  passengerDoorOpen: boolean;
  valetMode: boolean;
  driveMode: DriveMode;
  aeroAngle: AeroAngle;
  rideHeight: RideHeight;
  regenLevel: RegenLevel;
  rearTorqueBias: number; // 50 (balanced 50:50) to 90 (rear-wheel bias 10:90)
  tractionStage: number; // 1 (Full Assist) to 5 (Track Slip)
  launchControlArmed: boolean;
  climateOn: boolean;
  targetTempC: number;
  cabinTempC: number;
  ambientTempC: number;
  driverSeatHeat: number; // 0-3
  passengerSeatHeat: number; // 0-3
  seatVentilation: boolean;
  defrostOn: boolean;
  ionizerActive: boolean;
  glassTint: GlassTint;
  ambientHue: AmbientHue;
  batteryPercent: number;
  chargeLimitPercent: number;
  isCharging: boolean;
  chargeRateKw: number;
  batteryTempC: number;
  preconditionBattery: boolean;
  scheduledDepartureEnabled: boolean;
  scheduledDepartureTime: string;
  selectedStationId: string | null;
  odometerKm: number;
  efficiencyWhKm: number;
  tires: TireTelemetry[];
  presets: CustomPreset[];
}

export interface DriveModeSpec {
  id: DriveMode;
  name: string;
  tagline: string;
  peakKw: number;
  zeroToHundred: string;
  topSpeedKmh: number;
  rangeFactor: number;
  defaultAero: AeroAngle;
  defaultHeight: RideHeight;
  defaultTorqueBias: number;
}

export const DRIVE_MODE_SPECS: Record<DriveMode, DriveModeSpec> = {
  range: {
    id: 'range',
    name: 'Range',
    tagline: 'Dual-motor efficiency and low drag profile',
    peakKw: 620,
    zeroToHundred: '2.95 s',
    topSpeedKmh: 260,
    rangeFactor: 1.08,
    defaultAero: 'low_drag',
    defaultHeight: 'low',
    defaultTorqueBias: 55,
  },
  touring: {
    id: 'touring',
    name: 'Touring',
    tagline: 'Balanced damping for grand touring comfort',
    peakKw: 980,
    zeroToHundred: '2.30 s',
    topSpeedKmh: 330,
    rangeFactor: 1.0,
    defaultAero: 'auto',
    defaultHeight: 'standard',
    defaultTorqueBias: 65,
  },
  sport: {
    id: 'sport',
    name: 'Sport',
    tagline: 'Sharpened throttle and rear-biased vectoring',
    peakKw: 1240,
    zeroToHundred: '2.02 s',
    topSpeedKmh: 375,
    rangeFactor: 0.89,
    defaultAero: 'auto',
    defaultHeight: 'low',
    defaultTorqueBias: 75,
  },
  track: {
    id: 'track',
    name: 'Track',
    tagline: 'Full 1,420 kW output with active downforce',
    peakKw: 1420,
    zeroToHundred: '1.85 s',
    topSpeedKmh: 412,
    rangeFactor: 0.72,
    defaultAero: 'high_downforce',
    defaultHeight: 'low',
    defaultTorqueBias: 82,
  },
};

export const CHARGING_STATIONS: ChargingStation[] = [
  {
    id: 'st-1',
    name: 'Veloce HyperCharge Hub · Marina',
    distanceKm: 3.4,
    maxKw: 350,
    availableStalls: 6,
    totalStalls: 8,
    pricePerKwh: '$0.38/kWh',
  },
  {
    id: 'st-2',
    name: 'Circuit North 800V Plaza',
    distanceKm: 11.8,
    maxKw: 320,
    availableStalls: 4,
    totalStalls: 10,
    pricePerKwh: '$0.34/kWh',
  },
  {
    id: 'st-3',
    name: 'Apex Lounge Charging Gallery',
    distanceKm: 18.2,
    maxKw: 270,
    availableStalls: 2,
    totalStalls: 4,
    pricePerKwh: '$0.42/kWh',
  },
];

export const AMBIENT_HUE_META: Record<AmbientHue, { label: string; hex: string }> = {
  amber: { label: 'Solar Amber', hex: '#FF5A1F' },
  titanium: { label: 'Warm Titanium', hex: '#E2E4E9' },
  sapphire: { label: 'Ice Sapphire', hex: '#38BDF8' },
  crimson: { label: 'Track Crimson', hex: '#EF4444' },
};

export const VEHICLE_IMAGES = {
  heroStudio: '/src/assets/images/chiron_hero_studio_1797145587271.jpg',
  heroMobile: '/src/assets/images/chiron_hero_mobile_1797145778237.jpg',
  topView: '/src/assets/images/supercar_top_view_1797144095143.jpg',
  cabinInterior: '/src/assets/images/chiron_cabin_interior_1797145587360.jpg',
};
