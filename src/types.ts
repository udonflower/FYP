export interface Telemetry {
  temperature: number; // DHT22 Sensor (°C)
  humidity: number; // DHT22 Sensor (%)
  co2: number; // MQ135 Sensor (ppm)
  occupancy: number; // PIR Sensor (PAX)
  activeLoadKw: number; // PZEM-004T Power Meter (kW)
  predictedLoadKw: number; // Random Forest Regressor Prediction (kW)
  fanSpeed: number; // Random Forest modulated fan speed %
  baselineFanSpeed: number; // Rigid baseline fan speed %
  powerSavingsPercent: number; // Calculated dynamic power savings %
  timestamp: string;
}

export interface WorkOrder {
  ticketId: string;
  id: string;
  title: string;
  triggerCause: string;
  status: "PENDING" | "ACCEPTED" | "RESOLVED";
  severity: "Low" | "Medium" | "High" | "Critical";
  assetId: string; // e.g., 'Menara Dungun Level 4 AHU Room'
  asset: string;
  faultType: string;
  dispatchedAt: string;
  timestamp: string;
  diagnosticReport?: string;
  isAnalyzing?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  role: "technician" | "manager";
}

export interface TelemetryLog {
  logId: number;
  timestamp: string;
  buildingId: string; // 'Menara_Dungun'
  zoneId: string;
  temperature: number;
  humidity: number;
  co2Level: number;
  occupancy: number;
  activeLoad: number;
}

export interface GbiCompliancePoint {
  id: string;
  name: string;
  value: string;
  target: string;
  status: "compliant" | "warning" | "breached";
  unit: string;
  description: string;
  gbiCredit: string;
}

export interface FlutterFile {
  name: string;
  path: string;
  content: string;
  language: string;
  description: string;
}

