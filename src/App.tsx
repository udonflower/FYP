import React, { useState, useEffect, useRef } from "react";
import { 
  Cpu, 
  Database, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Users, 
  Thermometer, 
  Droplets, 
  Wind, 
  FileCode, 
  Folder, 
  Terminal, 
  Settings, 
  Play, 
  Pause, 
  RefreshCw, 
  Copy, 
  FileText, 
  Layers, 
  Activity, 
  Sparkles, 
  ShieldAlert,
  ChevronRight,
  Maximize2,
  BookOpen,
  TrendingDown,
  Box,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Telemetry, WorkOrder, GbiCompliancePoint, FlutterFile } from "./types";
import { INITIAL_GBI_POINTS, INITIAL_WORK_ORDERS, FLUTTER_CODEBASE } from "./data";
import { DigitalTwin3D } from "./components/DigitalTwin3D";
import Markdown from "react-markdown";

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"dashboard" | "codebase" | "3d-twin">("dashboard");

  // TTF Predictive State
  const [selectedAssetTTF, setSelectedAssetTTF] = useState<string>("AHU-Zone-B-G1");
  const [hoveredTtfNode, setHoveredTtfNode] = useState<{ cycle: number; val: number; x: number; y: number; date: string } | null>(null);
  const ttfHistoryData: Record<string, number[]> = {
    "AHU-Zone-B-G1": [95, 88, 85, 78, 70, 65, 58, 52, 45, 40, 35, 28, 22, 15, 12],
    "FCU-Z4-4.1": [130, 125, 120, 115, 108, 102, 95, 90, 85, 78, 72, 65, 58, 52, 45],
    "AHU-Zone-A-Main": [220, 218, 215, 212, 208, 205, 202, 198, 195, 192, 188, 185, 182, 180, 180],
  };

  const handleDownloadCSV = () => {
    const data = ttfHistoryData[selectedAssetTTF];
    if (!data) return;
    const csvContent = "Cycle,TTF_Days\n" + data.map((val, i) => `${i + 1},${val}`).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${selectedAssetTTF}_TTF_Data.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Telemetry state & history (simulating real-time feed)
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [occupancy, setOccupancy] = useState<number>(12); // Simulated slider values
  const [roomTemp, setRoomTemp] = useState<number>(23.8); // °C
  const [ambientCo2, setAmbientCo2] = useState<number>(550); // ppm
  const [humidity, setHumidity] = useState<number>(52.4); // %

  const [telemetry, setTelemetry] = useState<Telemetry>({
    temperature: roomTemp,
    humidity: humidity,
    co2: ambientCo2,
    occupancy: occupancy,
    activeLoadKw: 12.4,
    predictedLoadKw: 9.3,
    fanSpeed: 45,
    baselineFanSpeed: 60,
    powerSavingsPercent: 25.0,
    timestamp: new Date().toISOString(),
  });

  // Rolling telemetry history for SVG graphing (20 data points)
  const [history, setHistory] = useState<Telemetry[]>([]);

  // Energy Accumulators
  const [accumulatedAiEnergy, setAccumulatedAiEnergy] = useState<number>(341.35); // Initial simulated state starting values
  const [accumulatedLegacyEnergy, setAccumulatedLegacyEnergy] = useState<number>(452.10);
  const [powerSavings, setPowerSavings] = useState<number>(25.0);

  // CMMS & Alerts State
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);
  const [gbiPoints, setGbiPoints] = useState<GbiCompliancePoint[]>(INITIAL_GBI_POINTS);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [co2AnomalousDuration, setCo2AnomalousDuration] = useState<number>(0);

  // Flutter Code Explorer state
  const [selectedFlutterFile, setSelectedFlutterFile] = useState<FlutterFile>(FLUTTER_CODEBASE[0]);
  const [copiedFileName, setCopiedFileName] = useState<string | null>(null);

  // Diagnostic Report modal
  const [diagnosticReport, setDiagnosticReport] = useState<string | null>(null);
  const [isGeneratingDiagnostic, setIsGeneratingDiagnostic] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<{ geminiConfigured: boolean } | null>(null);

  // Load backend status on mount
  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setApiStatus(data))
      .catch(() => setApiStatus({ geminiConfigured: false }));
  }, []);

  // Initialize historical dataset for charts
  useEffect(() => {
    const initialHistory: Telemetry[] = [];
    const now = new Date();
    for (let i = 19; i >= 0; i--) {
      const pastTime = new Date(now.getTime() - i * 15 * 60000); // 15-min intervals
      // Mock historical modulation
      const pastOccupancy = Math.floor(Math.random() * 8) + 8;
      const pastTemp = 23.0 + Math.sin(i / 3) * 0.8;
      const pastCo2 = 420 + pastOccupancy * 30 + Math.random() * 40;
      
      const rfFanSpeed = calculateRfSpeed(pastTemp, pastOccupancy, pastCo2);
      const baselineSpeed = calculateBaselineSpeed(pastTemp, pastOccupancy);
      const activeKw = parseFloat((15.0 * (baselineSpeed / 100) + (Math.random() - 0.5) * 0.4).toFixed(2));
      const predKw = parseFloat((15.0 * (rfFanSpeed / 100) + (Math.random() - 0.5) * 0.3).toFixed(2));

      initialHistory.push({
        temperature: parseFloat(pastTemp.toFixed(1)),
        humidity: parseFloat((50 + Math.sin(i / 4) * 5).toFixed(1)),
        co2: parseFloat(pastCo2.toFixed(0)),
        occupancy: pastOccupancy,
        activeLoadKw: activeKw,
        predictedLoadKw: predKw,
        fanSpeed: parseFloat(rfFanSpeed.toFixed(1)),
        baselineFanSpeed: baselineSpeed,
        powerSavingsPercent: 24.8,
        timestamp: pastTime.toISOString(),
      });
    }
    setHistory(initialHistory);
  }, []);

  // Fan speed prediction logic mapping the Random Forest regression
  function calculateRfSpeed(temp: number, occ: number, co2Val: number): number {
    // Base load is 20% to keep minimum air circulation (GBI requirements)
    let speed = 20;
    
    // Occupancy factor
    speed += occ * 1.6;
    
    // Thermal stress factor (progressive)
    if (temp > 22.5) {
      speed += (temp - 22.5) * 8.5;
    }
    
    // CO2 ppm factor (ventilation response)
    if (co2Val > 400) {
      speed += (co2Val - 400) * 0.045;
    }
    
    // Cap at 100%
    return Math.min(100, Math.max(20, parseFloat(speed.toFixed(1))));
  }

  // Rigid baseline logic mapping legacy building control (on/off thresholds)
  function calculateBaselineSpeed(temp: number, occ: number): number {
    // Legacy rules: If temp > 26°C OR occupancy > 20, cycle at 100% duty
    // Otherwise lock at a rigid fixed 40% speed or turn off (which causes CO2 build-up)
    if (temp >= 26.0 || occ >= 20) {
      return 100;
    }
    return 40;
  }

  // Main simulation loop running every 1s (representing real-time MQTT streams from ESP32)
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      // Add subtle environmental drift
      const noiseTemp = roomTemp + (Math.random() - 0.5) * 0.15;
      const noiseHumidity = humidity + (Math.random() - 0.5) * 0.3;
      // CO2 builds up progressively based on occupancy if fan speed is too low
      const ventilationRate = telemetry.fanSpeed / 100;
      const co2Generation = occupancy * 12; // 12 ppm build rate per person per step
      const co2Dissipation = ventilationRate * 180; // Dissipation rate
      const newCo2 = Math.max(380, Math.min(1800, ambientCo2 + co2Generation - co2Dissipation + (Math.random() - 0.5) * 10));

      const aiFan = calculateRfSpeed(noiseTemp, occupancy, newCo2);
      const baseFan = calculateBaselineSpeed(noiseTemp, occupancy);

      // Accumulate energy consumption
      // VFD Power load formula: Power varies with cube of speed, but linearly modeled here for display simplicity:
      // Fan motor rated at 1.5 kW
      const aiStepKw = (aiFan / 100) * 1.5 * (1 / 3600); // consumed per second (kWh)
      const baseStepKw = (baseFan / 100) * 1.5 * (1 / 3600);

      const newAiEnergy = accumulatedAiEnergy + aiStepKw;
      const newBaseEnergy = accumulatedLegacyEnergy + baseStepKw;
      const currentSavings = ((newBaseEnergy - newAiEnergy) / newBaseEnergy) * 100;

      setAccumulatedAiEnergy(newAiEnergy);
      setAccumulatedLegacyEnergy(newBaseEnergy);
      setPowerSavings(parseFloat(currentSavings.toFixed(1)));

      const currentActiveKw = parseFloat((15.0 * (baseFan / 100) + (Math.random() - 0.5) * 0.2).toFixed(2));
      const currentPredKw = parseFloat((15.0 * (aiFan / 100) + (Math.random() - 0.5) * 0.2).toFixed(2));

      const currentTelemetryPoint: Telemetry = {
        temperature: parseFloat(noiseTemp.toFixed(1)),
        humidity: parseFloat(noiseHumidity.toFixed(1)),
        co2: parseFloat(newCo2.toFixed(0)),
        occupancy: occupancy,
        activeLoadKw: currentActiveKw,
        predictedLoadKw: currentPredKw,
        fanSpeed: aiFan,
        baselineFanSpeed: baseFan,
        powerSavingsPercent: parseFloat(currentSavings.toFixed(1)),
        timestamp: new Date().toISOString(),
      };

      setTelemetry(currentTelemetryPoint);

      // Append to line chart history (maintain rolling 20 points)
      setHistory((prev) => [...prev.slice(1), currentTelemetryPoint]);

      // Update real-time GBI score card values dynamically
      setGbiPoints((prev) => {
        return prev.map((point) => {
          if (point.id === "gbi-eq1") {
            const isCompliant = newCo2 < 1000;
            return {
              ...point,
              value: `${isCompliant ? "100%" : "82.4%"} Uptime`,
              status: isCompliant ? "compliant" : "warning",
            };
          }
          if (point.id === "gbi-eq3") {
            const isComfortable = noiseTemp >= 21.0 && noiseTemp <= 25.0;
            return {
              ...point,
              value: `${noiseTemp.toFixed(1)} °C`,
              status: isComfortable ? "compliant" : "warning",
            };
          }
          if (point.id === "gbi-ee1") {
            return {
              ...point,
              value: `${currentSavings.toFixed(1)}% Saved`,
              status: currentSavings >= 20 ? "compliant" : "warning",
            };
          }
          return point;
        });
      });

      // Automated CMMS Triggers check
      // If CO2 breaches 1000 ppm or system overload occurs, trigger high priority WO
      if (newCo2 >= 1000) {
        setCo2AnomalousDuration((prev) => {
          const duration = prev + 1;
          if (duration === 5) {
            // Trigger automatic work order
            const autogenWo: WorkOrder = {
              ticketId: "d4e5f6a7-0004-4000-8000-000000002045",
              id: "WO-AUTOGEN",
              title: "System Overload Anomaly (IAQ Peak >1000 ppm)",
              triggerCause: `Zone CO2 peaked at ${newCo2.toFixed(0)} ppm under insufficient ventilation. High GBI environmental rating penalty predicted.`,
              status: "PENDING",
              severity: "High",
              assetId: "Menara Dungun Level 4 AHU Room",
              asset: "Menara Dungun - AHU-Level-4",
              faultType: "System Overload Anomaly (IAQ Breach)",
              dispatchedAt: new Date().toISOString(),
              timestamp: new Date().toISOString(),
            };
            setWorkOrders((prevWo) => {
              if (prevWo.some((wo) => wo.id === "WO-AUTOGEN")) return prevWo;
              return [autogenWo, ...prevWo];
            });
          }
          return duration;
        });
      } else {
        setCo2AnomalousDuration(0);
      }

    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, occupancy, roomTemp, ambientCo2, humidity, accumulatedAiEnergy, accumulatedLegacyEnergy, telemetry, workOrders]);

  // Request AI Maintenance Diagnosis via server proxy
  const handleRequestAiDiagnostic = async (wo: WorkOrder) => {
    setIsGeneratingDiagnostic(true);
    setSelectedWorkOrder(wo);
    
    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workOrder: wo,
          telemetry: {
            temperature: telemetry.temperature,
            humidity: telemetry.humidity,
            co2: telemetry.co2,
            occupancy: telemetry.occupancy,
            fanSpeed: telemetry.fanSpeed,
            baselineFanSpeed: telemetry.baselineFanSpeed,
            powerSavingsPercent: powerSavings
          }
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.report) {
        // Update the work order report in local state
        setWorkOrders((prev) => 
          prev.map((item) => item.id === wo.id ? { ...item, diagnosticReport: data.report } : item)
        );
        setDiagnosticReport(data.report);
      } else {
        throw new Error(data.error || "Failed to parse API response");
      }
    } catch (err) {
      console.warn("Falling back to local high-fidelity predictive diagnostic rule-engine...", err);
      // Fallback: Generate custom expert checklist
      const fallbackReport = generateFallbackDiagnostic(wo);
      setWorkOrders((prev) => 
        prev.map((item) => item.id === wo.id ? { ...item, diagnosticReport: fallbackReport } : item)
      );
      setDiagnosticReport(fallbackReport);
    } finally {
      setIsGeneratingDiagnostic(false);
    }
  };

  function generateFallbackDiagnostic(wo: WorkOrder): string {
    return `### AI PREDICTIVE CMMS DIAGNOSTIC REPORT (LOCAL FALLBACK ENGINE)
**Asset:** ${wo.asset} | **WO-ID:** ${wo.id}
**Severity:** ${wo.severity} | **Status:** Active (In Diagnostics)

**1. Telemetry Anomaly Analysis:**
The digital twin detected a GBI compliance drift or operational saturation on asset **${wo.asset}**. 
- Temperature: **${telemetry.temperature}°C** 
- carbon dioxide: **${telemetry.co2} ppm** (GBI Threshold: <1000 ppm)
- Occupancy density: **${telemetry.occupancy} persons** 
- VFD Fan modulation: **${telemetry.fanSpeed}%** load recommendation vs **${telemetry.baselineFanSpeed}%** baseline load.

The Random Forest model has automatically flagged this anomaly. In a legacy rule-based system, the HVAC would cycle directly to full throttle, leading to instant thermal comfort spikes and severe mechanical stresses on the damper motor linkages.

**2. Physical Troubleshooting Action Plan:**
1. **[Damper Mechanical Inspection]**: Inspect the 0-10V analog voltage output from the controller. Verify if the proportional damper actuator has locked up or lost mechanical linkage alignment.
2. **[VFD Frequency Checking]**: Hook up a handheld voltmeter and inspect the VFD frequency range (0-50Hz). Confirm that output corresponds directly to the AI-recommended speed modulation.
3. **[Pressure Differential Check]**: Take static duct pressure measurements across the supply fan filters. If differential pressure exceeds 150 Pa, replace pre-filters immediately.
4. **[Sensor Recalibration]**: Check the infrared sensor module of the CO2 edge node. Perform a fresh air baseline calibration (400 ppm) to ensure correct PPM readings.

**3. GBI Rating Points Guarded:**
- **GBI EQ Credit 1 (IAQ Compliance)**: Guaranteed continuous ventilation above standard requirement, avoiding hazardous CO2 peaks.
- **GBI EE Credit 1 (Energy Efficiency)**: Dynamic modulation saves an average of **${powerSavings}%** of the motor load over rigid binary threshold control.`;
  }

  // Copy codebase file to clipboard
  const handleCopyCode = (file: FlutterFile) => {
    navigator.clipboard.writeText(file.content);
    setCopiedFileName(file.name);
    setTimeout(() => setCopiedFileName(null), 2500);
  };

  // Helper function to build custom SVG paths for sparklines
  const buildSvgPath = (data: Telemetry[], key: keyof Telemetry, minVal: number, maxVal: number, width: number, height: number): string => {
    if (data.length === 0) return "";
    const padding = 10;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    return data.map((point, index) => {
      const val = point[key] as number;
      const x = padding + (index / (data.length - 1)) * chartWidth;
      // Map y value between minVal and maxVal
      const percent = (val - minVal) / (maxVal - minVal || 1);
      const y = padding + chartHeight - percent * chartHeight;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(" ");
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-300 relative overflow-hidden">
      
      {/* Decorative ambient background elements */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] left-[-5%] w-[40%] h-[40%] rounded-full bg-emerald-900/15 blur-[130px] animate-pulse mix-blend-screen" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-blue-900/10 blur-[130px] animate-pulse mix-blend-screen" style={{ animationDuration: '10s' }}></div>
      </div>
      
      {/* 🚀 Industrial Top Control Navigation Bar */}
      <header className="border-b border-slate-800 bg-[#090f1a]/80 backdrop-blur-md sticky top-0 z-40 px-4 md:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] tracking-widest text-emerald-500 font-bold uppercase bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-800/40">
                  GreenNXT IT/OT Digital Twin
                </span>
                <span className="text-slate-500 text-xs font-mono">• EcoStruxure Pilot</span>
              </div>
              <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5 font-sans">
                GreenNXT Control Center
              </h1>
            </div>
          </div>

          {/* Quick Metrics Header Overlay */}
          <div className="flex items-center gap-3 md:gap-6 text-xs font-mono">
            <div className="bg-slate-900/60 border border-slate-800/80 px-3 py-1.5 rounded-md flex items-center gap-2">
              <Wind className="h-3.5 w-3.5 text-cyan-400" />
              <div>
                <span className="text-slate-400 text-[10px] block uppercase">Avg CO₂</span>
                <span className="font-bold text-slate-200">{telemetry.co2.toFixed(0)} ppm</span>
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 px-3 py-1.5 rounded-md flex items-center gap-2">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              <div>
                <span className="text-slate-400 text-[10px] block uppercase">ML Savings</span>
                <span className="font-bold text-emerald-400">-{powerSavings}% kWh</span>
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 px-3 py-1.5 rounded-md flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <div>
                <span className="text-slate-400 text-[10px] block uppercase">CMMS Queue</span>
                <span className="font-bold text-amber-500">{workOrders.filter(w => w.status !== "RESOLVED").length} active</span>
              </div>
            </div>
          </div>

          {/* Nav Tabs */}
          <div className="flex bg-slate-900/90 border border-slate-800 p-1 rounded-lg">
            <button 
              id="nav-tab-dashboard"
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all duration-300 ${
                activeTab === "dashboard" 
                  ? "bg-emerald-500 text-slate-950 font-extrabold shadow-md shadow-emerald-500/20" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Digital Twin Simulator
            </button>
            <button 
              id="nav-tab-codebase"
              onClick={() => setActiveTab("codebase")}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all duration-300 ${
                activeTab === "codebase" 
                  ? "bg-emerald-500 text-slate-950 font-extrabold shadow-md shadow-emerald-500/20" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FileCode className="h-3.5 w-3.5" />
              Flutter Reference App
            </button>
            <button 
              id="nav-tab-3d-twin"
              onClick={() => setActiveTab("3d-twin")}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all duration-300 ${
                activeTab === "3d-twin" 
                  ? "bg-emerald-500 text-slate-950 font-extrabold shadow-md shadow-emerald-500/20" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              3D Mockup
            </button>
          </div>

        </div>
      </header>

      {/* 📊 Main Content Area */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 relative z-10">
        <AnimatePresence mode="wait">
        {/* TAB 1: Real-time Telemetry Dashboard Simulator */}
        {activeTab === "dashboard" && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            
            {/* 🛠️ LEFT PANEL (Lg: 4/12): ESP32 IoT Edge Device Simulator */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              <div className="bg-slate-900/80 border border-emerald-500/30 rounded-xl p-5 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.05)] relative overflow-hidden group">
                {/* Sweep effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out pointer-events-none"></div>
                
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Database className="h-4.5 w-4.5 text-emerald-400" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">ESP32 IoT Sensor Nodes</h2>
                  </div>
                  
                  {/* Play/Pause Simulator Control */}
                  <div className="flex items-center gap-1.5">
                    <button
                      id="simulator-play-toggle"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className={`h-7 px-3 rounded text-[10px] font-bold font-mono uppercase flex items-center gap-1 transition ${
                        isPlaying 
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25" 
                          : "bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25"
                      }`}
                    >
                      {isPlaying ? <Play className="h-3 w-3 fill-emerald-400" /> : <Pause className="h-3 w-3 fill-amber-400" />}
                      {isPlaying ? "Live Stream" : "Paused"}
                    </button>
                    
                    <button
                      id="simulator-reset-btn"
                      onClick={() => {
                        setOccupancy(12);
                        setRoomTemp(23.8);
                        setAmbientCo2(550);
                        setHumidity(52.4);
                        setAccumulatedAiEnergy(341.35);
                        setAccumulatedLegacyEnergy(452.10);
                        setWorkOrders(INITIAL_WORK_ORDERS);
                      }}
                      title="Reset Telemetry Simulation"
                      className="h-7 w-7 rounded bg-slate-800 border border-slate-700 hover:bg-slate-700 flex items-center justify-center transition text-slate-300"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-400 mb-4 font-normal leading-relaxed">
                  Toggle occupancy and change environmental vectors below to simulate the physical DHT22 & MQ135 sensor signals broadcasted via MQTT.
                </p>

                {/* Simulated Sliders */}
                <div className="flex flex-col gap-4">
                  
                  {/* Occupancy */}
                  <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/40">
                    <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-purple-400" /> Room Occupancy
                      </span>
                      <span className="text-white font-bold">{occupancy} persons</span>
                    </div>
                    <input
                      id="slider-occupancy"
                      type="range"
                      min="0"
                      max="40"
                      value={occupancy}
                      onChange={(e) => setOccupancy(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                      <span>0 (Empty)</span>
                      <span>20 (Normal)</span>
                      <span>40 (Max Capacity)</span>
                    </div>
                  </div>

                  {/* Temperature */}
                  <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/40">
                    <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Thermometer className="h-3.5 w-3.5 text-orange-400" /> Ambient Temp
                      </span>
                      <span className="text-white font-bold">{roomTemp.toFixed(1)} °C</span>
                    </div>
                    <input
                      id="slider-temperature"
                      type="range"
                      min="18"
                      max="32"
                      step="0.1"
                      value={roomTemp}
                      onChange={(e) => setRoomTemp(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                      <span>18°C (Cold)</span>
                      <span>24°C (Comfort)</span>
                      <span>32°C (Hot)</span>
                    </div>
                  </div>

                  {/* CO2 Base load */}
                  <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/40">
                    <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Wind className="h-3.5 w-3.5 text-cyan-400" /> CO₂ Emission Rate
                      </span>
                      <span className="text-white font-bold">{ambientCo2.toFixed(0)} ppm</span>
                    </div>
                    <input
                      id="slider-co2"
                      type="range"
                      min="350"
                      max="1500"
                      value={ambientCo2}
                      onChange={(e) => setAmbientCo2(parseInt(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                      <span>350 (Fresh Air)</span>
                      <span>1000 (GBI Limit)</span>
                      <span>1500 (Hazards)</span>
                    </div>
                  </div>

                  {/* Humidity */}
                  <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/40">
                    <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                      <span className="text-slate-400 flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 text-cyan-500" /> Ambient Humidity
                      </span>
                      <span className="text-white font-bold">{humidity.toFixed(1)} %</span>
                    </div>
                    <input
                      id="slider-humidity"
                      type="range"
                      min="30"
                      max="80"
                      step="0.5"
                      value={humidity}
                      onChange={(e) => setHumidity(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>

                </div>
              </div>

              {/* 📊 MODULE A: GBI LIVE TELEMETRY SCOREBOARD */}
              {(() => {
                const currentGbiStatus = telemetry.co2 >= 1000 || telemetry.temperature < 20 || telemetry.temperature > 26 
                  ? "Red (Breach)" 
                  : telemetry.co2 >= 800 
                  ? "Amber (Warning)" 
                  : "Green (Optimal)";
                
                const borderColor = currentGbiStatus.startsWith("Red") 
                  ? "border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]" 
                  : currentGbiStatus.startsWith("Amber") 
                  ? "border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]" 
                  : "border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]";

                return (
                  <div className={`bg-slate-900/90 border-2 ${borderColor} rounded-xl p-5 backdrop-blur-md transition-all duration-300`}>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4.5 w-4.5 text-emerald-400" />
                        <div>
                          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Module A: GBI Live Telemetry Scoreboard</h2>
                          <span className="text-[10px] text-slate-400 font-mono">Menara Dungun ESP32 Edge Sensor Feed</span>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold font-mono uppercase ${
                        currentGbiStatus.startsWith("Red") 
                          ? "bg-red-950 text-red-400 border border-red-800 animate-pulse" 
                          : currentGbiStatus.startsWith("Amber") 
                          ? "bg-amber-950 text-amber-400 border border-amber-800" 
                          : "bg-emerald-950 text-emerald-400 border border-emerald-800"
                      }`}>
                        {currentGbiStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {gbiPoints.map((point) => (
                        <div 
                          key={point.id} 
                          className={`p-3 rounded-lg border text-xs transition duration-200 ${
                            point.status === "breached" 
                              ? "bg-red-950/20 border-red-900/50" 
                              : point.status === "warning"
                              ? "bg-amber-950/20 border-amber-900/50"
                              : "bg-slate-950/30 border-slate-800/80"
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono font-bold text-slate-200 mb-1">
                            <span className="text-slate-100 font-sans font-medium">{point.name}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] ${
                              point.status === "compliant" 
                                ? "bg-emerald-950/50 text-emerald-400 border border-emerald-900/50"
                                : "bg-amber-950/50 text-amber-400 border border-amber-900/50"
                            }`}>
                              {point.value}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">{point.description}</p>
                          <div className="flex items-center justify-between text-[10px] font-mono border-t border-slate-800/40 pt-1.5 mt-1">
                            <span className="text-slate-500">{point.gbiCredit}</span>
                            <span className="text-slate-400 uppercase">Target: {point.target}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

            </div>

            {/* 📈 MIDDLE PANEL (Lg: 5/12): Real-time Telemetry Graphing & AI Modulation */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Telemetry Sensor Panels - High Density Grid */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Temp */}
                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-orange-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">Temp DHT22</span>
                    <Thermometer className="h-4.5 w-4.5 text-orange-400 group-hover:scale-110 transition duration-300" />
                  </div>
                  <div className="my-1.5">
                    <span className="font-mono text-2xl font-black text-slate-100">{telemetry.temperature.toFixed(1)}</span>
                    <span className="text-sm font-mono text-slate-400 ml-1">°C</span>
                  </div>
                  <span className="text-[9px] font-mono text-orange-400/90 font-bold tracking-tight bg-orange-950/30 border border-orange-900/30 px-2 py-0.5 rounded w-max">
                    {telemetry.temperature >= 22.5 && telemetry.temperature <= 25.5 ? "Comfort Stable" : "Thermoregulation Active"}
                  </span>
                </div>

                {/* CO2 */}
                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">CO₂ MQ135</span>
                    <Wind className={`h-4.5 w-4.5 group-hover:scale-110 transition duration-300 ${telemetry.co2 >= 1000 ? 'text-red-400' : 'text-emerald-400'}`} />
                  </div>
                  <div className="my-1.5">
                    <span className="font-mono text-2xl font-black text-slate-100">{telemetry.co2.toFixed(0)}</span>
                    <span className="text-xs font-mono text-slate-400 ml-1">ppm</span>
                  </div>
                  <span className={`text-[9px] font-mono font-bold tracking-tight px-2 py-0.5 rounded w-max border ${
                    telemetry.co2 >= 1000 
                      ? "text-red-400 bg-red-950/30 border-red-900/30 animate-pulse" 
                      : "text-emerald-400 bg-emerald-950/30 border-emerald-900/30"
                  }`}>
                    {telemetry.co2 >= 1000 ? "GBI Threshold Breach" : "Good Air Quality"}
                  </span>
                </div>

                {/* Humidity */}
                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-cyan-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">Humidity DHT22</span>
                    <Droplets className="h-4.5 w-4.5 text-cyan-400 group-hover:scale-110 transition duration-300" />
                  </div>
                  <div className="my-1.5">
                    <span className="font-mono text-2xl font-black text-slate-100">{telemetry.humidity.toFixed(1)}</span>
                    <span className="text-sm font-mono text-slate-400 ml-1">%</span>
                  </div>
                  <span className="text-[9px] font-mono text-cyan-400/90 font-bold tracking-tight bg-cyan-950/30 border border-cyan-900/30 px-2 py-0.5 rounded w-max">
                    {telemetry.humidity >= 40 && telemetry.humidity <= 60 ? "Nominal Damp" : "Dehumidifier Trigger"}
                  </span>
                </div>

                {/* Occupancy */}
                <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex flex-col justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-purple-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-[10px] uppercase text-slate-400 tracking-wider">Occupancy PIR</span>
                    <Users className="h-4.5 w-4.5 text-purple-400 group-hover:scale-110 transition duration-300" />
                  </div>
                  <div className="my-1.5">
                    <span className="font-mono text-2xl font-black text-slate-100">{telemetry.occupancy}</span>
                    <span className="text-xs font-mono text-slate-400 ml-1">PAX</span>
                  </div>
                  <span className="text-[9px] font-mono text-purple-400/90 font-bold tracking-tight bg-purple-950/30 border border-purple-900/30 px-2 py-0.5 rounded w-max">
                    {telemetry.occupancy === 0 ? "Zone Empty" : "Zone Active"}
                  </span>
                </div>

              </div>

              {/* 📉 REAL-TIME INDUSTRIAL SIGNAL PLOT (CO2 & Temperature Sparklines) */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4.5 w-4.5 text-cyan-400" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">Real-time Telemetry Trend Logs</h2>
                  </div>
                  <div className="flex items-center gap-3 text-[9px] font-mono text-slate-400">
                    <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-cyan-400 inline-block"></span> CO₂ (ppm)</span>
                    <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-orange-400 inline-block"></span> Temp (°C)</span>
                  </div>
                </div>

                {/* SVG Live chart */}
                <div className="relative w-full h-44 bg-slate-950/60 rounded-lg border border-slate-800/80 p-2 overflow-hidden flex flex-col justify-between">
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
                  
                  {/* CO2 Path */}
                  <svg className="absolute inset-0 h-full w-full pointer-events-none">
                    <motion.path 
                      d={buildSvgPath(history, "co2", 300, 1600, 400, 176)}
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Temp Path */}
                    <motion.path 
                      d={buildSvgPath(history, "temperature", 16, 32, 400, 176)}
                      fill="none"
                      stroke="#f97316"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeDasharray="4 2"
                    />
                  </svg>
                  
                  <div className="flex justify-between w-full text-[9px] text-slate-500 font-mono">
                    <span>1600 ppm / 32°C</span>
                    <span>CO₂ Scale (cyan) | Temp Scale (orange)</span>
                  </div>
                  <div className="flex justify-between w-full text-[9px] text-slate-500 font-mono">
                    <span>300 ppm / 16°C</span>
                    <span>15m steps logs</span>
                  </div>
                </div>
              </div>

              {/* ⚡ MODULE B: AI ENERGY FORECASTING PANEL (PZEM-004T Active Load kW vs Random Forest Predicted Load Curve) */}
              <div className="bg-slate-900/80 border border-emerald-500/30 rounded-xl p-5 backdrop-blur-md relative overflow-hidden group">
                <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none transform scale-100 group-hover:scale-125 transition duration-500"></div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 relative z-10">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4.5 w-4.5 text-emerald-400" />
                    <div>
                      <h2 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
                        Module B: AI Energy Forecasting Panel
                      </h2>
                      <span className="text-[10px] text-slate-400 font-mono">PZEM-004T Active Meter (kW) vs Random Forest Model</span>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-emerald-400 font-bold bg-emerald-950/50 px-2 py-1 rounded border border-emerald-900/40">
                    Up to 25% Power Savings
                  </span>
                </div>

                <div className="relative w-full h-44 bg-slate-950/60 rounded-lg border border-slate-800/80 p-2 overflow-hidden flex flex-col justify-between mb-4">
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
                  
                  {/* Load Curve paths */}
                  <svg className="absolute inset-0 h-full w-full pointer-events-none">
                    {/* PZEM-004T Active Load Path */}
                    <motion.path 
                      d={buildSvgPath(history, "activeLoadKw", 0, 20, 400, 176)}
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {/* Random Forest Predicted Curve Path */}
                    <motion.path 
                      d={buildSvgPath(history, "predictedLoadKw", 0, 20, 400, 176)}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  
                  <div className="flex justify-between w-full text-[9px] text-slate-500 font-mono z-10">
                    <span>20.0 kW Max</span>
                    <span className="flex items-center gap-2">
                      <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-cyan-400 inline-block"></span> PZEM-004T Active Load (kW)</span>
                      <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block"></span> Random Forest Prediction (kW)</span>
                    </span>
                  </div>
                  <div className="flex justify-between w-full text-[9px] text-slate-500 font-mono z-10">
                    <span>0.0 kW Min</span>
                    <span>Live 15-min MQTT Sync Feed</span>
                  </div>
                </div>

                {/* Live kW Reading Banner */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800/60 font-mono text-center">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1">PZEM-004T Meter</span>
                    <span className="text-sm font-bold text-cyan-400">{telemetry.activeLoadKw?.toFixed(2) || "12.40"} kW</span>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800/60 font-mono text-center">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1">AI RF Forecast</span>
                    <span className="text-sm font-bold text-emerald-400">{telemetry.predictedLoadKw?.toFixed(2) || "9.30"} kW</span>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800/60 font-mono text-center">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1">Active Reduction</span>
                    <span className="text-sm font-extrabold text-emerald-400 flex items-center justify-center gap-0.5">
                      <TrendingUp className="h-3.5 w-3.5" /> -{powerSavings}%
                    </span>
                  </div>
                </div>

              </div>

            </div>

            {/* 📋 RIGHT PANEL (Lg: 3/12): Computerized Maintenance Management System (CMMS) */}
            <div className="lg:col-span-3 flex flex-col gap-6">

              {/* Asset Health Predictive Card */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 backdrop-blur-md shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-4.5 w-4.5 text-blue-400" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">Predictive Asset Health</h2>
                  </div>
                  <button 
                    onClick={handleDownloadCSV}
                    className="p-1.5 rounded-md hover:bg-slate-800/80 text-slate-400 hover:text-emerald-400 transition-colors"
                    title="Download TTF History (CSV)"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-col gap-3">
                  {[
                    { asset: "AHU-Zone-B-G1", risk: "High", time: "12 Days", status: "Critical Fatigue" },
                    { asset: "FCU-Z4-4.1", risk: "Medium", time: "45 Days", status: "Bearing Wear" },
                    { asset: "AHU-Zone-A-Main", risk: "Low", time: "180+ Days", status: "Nominal" },
                  ].map((prediction, idx) => (
                    <motion.div 
                      key={idx} 
                      whileHover={{ scale: 1.02, x: 5 }}
                      onClick={() => setSelectedAssetTTF(prediction.asset)}
                      className={`flex items-center justify-between bg-slate-950/30 p-3 rounded-lg border cursor-pointer transition-colors ${selectedAssetTTF === prediction.asset ? 'border-blue-500/50 bg-blue-500/10' : 'border-slate-800/80 hover:border-slate-700'}`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-200">{prediction.asset}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{prediction.status}</div>
                      </div>
                      <div className="text-right">
                        <div className={`text-xs font-bold font-mono ${prediction.risk === 'High' ? 'text-red-400' : prediction.risk === 'Medium' ? 'text-amber-400' : 'text-emerald-400'}`}>
                          TTF: {prediction.time}
                        </div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-tight mt-0.5">Est. Next Failure</div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* SVG Line Chart for selected asset TTF */}
                {(() => {
                  const data = ttfHistoryData[selectedAssetTTF] || [];
                  if (data.length === 0) return null;
                  
                  const width = 100;
                  const height = 40;
                  const maxVal = Math.max(...data, 100);
                  const minVal = 0;
                  const range = maxVal - minVal || 1;
                  
                  const points = data.map((val, i) => {
                    const x = (i / (data.length - 1)) * width;
                    const y = height - ((val - minVal) / range) * (height - 10) - 5;
                    return `${x},${y}`;
                  });
                  const pathD = `M ${points.join(" L ")}`;
                  const areaPathD = `M 0,${height} L ${points.join(" L ")} L ${width},${height} Z`;

                  return (
                    <div className="mt-4 pt-4 border-t border-slate-800/80">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">{selectedAssetTTF} Trend</span>
                        <span className="text-[10px] text-emerald-400 font-mono">15 Cycles</span>
                      </div>
                      <div className="w-full h-24 bg-slate-950/50 rounded-lg p-2 border border-slate-800/50 flex flex-col justify-between relative overflow-hidden">
                        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible preserve-3d" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="gradient-ttf" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#10b981" />
                              <stop offset="50%" stopColor="#f59e0b" />
                              <stop offset="100%" stopColor="#ef4444" />
                            </linearGradient>
                            <linearGradient id="gradient-area" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#10b981" />
                              <stop offset="50%" stopColor="#f59e0b" />
                              <stop offset="100%" stopColor="#ef4444" />
                            </linearGradient>
                            <linearGradient id="fade-out" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="white" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="white" stopOpacity="0" />
                            </linearGradient>
                            <mask id="area-mask">
                              <rect x="0" y="0" width={width} height={height} fill="url(#fade-out)" />
                            </mask>
                          </defs>

                          <line x1="0" y1={height} x2={width} y2={height} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                          <line x1="0" y1={height/2} x2={width} y2={height/2} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2" />
                          <line x1="0" y1="0" x2={width} y2="0" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2" />
                          
                          <motion.path 
                            key={`area-${selectedAssetTTF}`}
                            d={areaPathD} 
                            fill="url(#gradient-area)" 
                            mask="url(#area-mask)"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1.2, ease: "easeInOut" }}
                          />

                          <motion.path 
                            key={`path-${selectedAssetTTF}`}
                            d={pathD} 
                            fill="none" 
                            stroke="url(#gradient-ttf)" 
                            strokeWidth="1.5" 
                            vectorEffect="non-scaling-stroke"
                            className="drop-shadow-[0_2px_4px_rgba(59,130,246,0.3)]"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 1.2, ease: "easeInOut" }}
                          />
                          
                          {data.map((val, i) => {
                            const x = (i / (data.length - 1)) * width;
                            const y = height - ((val - minVal) / range) * (height - 10) - 5;
                            const isHovered = hoveredTtfNode?.cycle === i + 1;
                            const simulatedDate = new Date(Date.now() - (data.length - 1 - i) * 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                            
                            return (
                              <g 
                                key={`${selectedAssetTTF}-${i}`} 
                                className="cursor-crosshair"
                                onMouseEnter={() => setHoveredTtfNode({ cycle: i + 1, val, x, y, date: simulatedDate })}
                                onMouseLeave={() => setHoveredTtfNode(null)}
                              >
                                <circle 
                                  cx={x} 
                                  cy={y} 
                                  r="4" 
                                  fill="transparent" 
                                />
                                <motion.circle 
                                  cx={x} 
                                  cy={y} 
                                  r={isHovered ? 2.5 : 1} 
                                  fill={isHovered ? "#38bdf8" : "#fff"} 
                                  initial={{ opacity: 0, scale: 0 }}
                                  animate={{ opacity: (i === data.length - 1 || isHovered) ? 1 : 0.2, scale: 1 }}
                                  transition={{ duration: 0.3, delay: (i / data.length) * 1.2 }}
                                />
                              </g>
                            );
                          })}
                        </svg>
                        
                        {/* Tooltip Overlay */}
                        <AnimatePresence>
                          {hoveredTtfNode && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 5 }}
                              transition={{ duration: 0.15 }}
                              className="absolute z-10 bg-slate-800 text-white text-[10px] px-2 py-1.5 rounded shadow-lg border border-slate-700 pointer-events-none whitespace-nowrap flex flex-col items-center gap-0.5"
                              style={{ 
                                left: `${hoveredTtfNode.x}%`, 
                                top: `${hoveredTtfNode.y}%`,
                                transform: 'translate(-50%, -120%)' // Center above node
                              }}
                            >
                              <span className="font-bold text-slate-300">Cycle {hoveredTtfNode.cycle}</span>
                              <span className="text-[9px] text-slate-400">{hoveredTtfNode.date}</span>
                              <span className="text-emerald-400 font-mono mt-0.5">{hoveredTtfNode.val} Days</span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })()}
              </div>
              
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 backdrop-blur-md shadow-lg flex-1 flex flex-col max-h-[700px]">
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />
                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">Automated CMMS Alerts</h2>
                  </div>
                  <span className="h-5 w-5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full flex items-center justify-center text-[10px] font-bold font-mono">
                    {workOrders.filter(w => w.status !== "RESOLVED").length}
                  </span>
                </div>

                <p className="text-xs text-slate-400 mb-4 leading-relaxed font-normal">
                  Our digital twin predicts component fatigue and automatic work order dispatches to eliminate reactive building asset breakdowns.
                </p>

                {/* Alerts List */}
                <div className="flex flex-col gap-3 max-h-[550px] overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {workOrders.map((wo) => (
                      <motion.div
                        key={wo.id}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-3 rounded-lg border text-xs flex flex-col gap-2 transition duration-200 ${
                          wo.id === "WO-AUTOGEN" 
                            ? "bg-red-950/20 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.05)]" 
                            : wo.status === "RESOLVED"
                            ? "bg-slate-950/10 border-slate-800/80 opacity-60"
                            : "bg-slate-950/30 border-slate-800/80"
                        }`}
                      >
                        {/* Header metadata */}
                        <div className="flex items-center justify-between">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ${
                            wo.id === "WO-AUTOGEN"
                              ? "bg-red-500 text-slate-950"
                              : wo.status === "RESOLVED"
                              ? "bg-slate-800 text-slate-400"
                              : "bg-slate-900 text-slate-300 border border-slate-800"
                          }`}>
                            {wo.id}
                          </span>
                          
                          <span className={`text-[9px] font-bold tracking-tight uppercase ${
                            wo.severity === "Critical"
                              ? "text-red-500 animate-pulse"
                              : wo.severity === "High"
                              ? "text-orange-400"
                              : "text-amber-400"
                          }`}>
                            {wo.severity} Severity
                          </span>
                        </div>

                        {/* Title & info */}
                        <div>
                          <h3 className="font-bold text-slate-100 font-sans mb-1">{wo.title}</h3>
                          <p className="text-[11px] text-slate-400 font-normal leading-relaxed">{wo.triggerCause}</p>
                        </div>

                        {/* Fault Type & Asset details */}
                        <div className="text-[10px] font-mono text-slate-400 bg-slate-950/60 p-2 rounded border border-slate-800/60">
                          <div><span className="text-slate-500">Asset ID:</span> <span className="text-slate-200 font-bold">{wo.assetId || wo.asset}</span></div>
                          <div><span className="text-slate-500">Fault:</span> <span className="text-amber-400 font-bold">{wo.faultType || wo.title}</span></div>
                          {wo.dispatchedAt && <div><span className="text-slate-500">Dispatched:</span> <span className="text-slate-400">{new Date(wo.dispatchedAt).toLocaleTimeString()}</span></div>}
                        </div>

                        {/* Footer details & CTA */}
                        <div className="border-t border-slate-800/60 pt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono mt-1">
                          <span className={`px-2 py-0.5 rounded font-bold ${
                            wo.status === 'RESOLVED' 
                              ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/40' 
                              : wo.status === 'ACCEPTED'
                              ? 'bg-blue-950/60 text-blue-400 border border-blue-900/40'
                              : 'bg-red-950/60 text-red-400 border border-red-900/40 animate-pulse'
                          }`}>
                            STATUS: {wo.status}
                          </span>
                          
                          <div className="flex items-center gap-2">
                            {wo.status === "PENDING" && (
                              <button
                                onClick={() => {
                                  setWorkOrders((prev) => prev.map((w) => w.id === wo.id ? { ...w, status: "ACCEPTED" } : w));
                                }}
                                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-2 py-1 rounded text-[10px] font-extrabold flex items-center gap-1 transition-all"
                              >
                                <CheckCircle className="h-3 w-3" /> Acknowledge & Accept
                              </button>
                            )}

                            {wo.status === "RESOLVED" ? (
                              <span className="text-emerald-400 flex items-center gap-1 font-bold">
                                <CheckCircle className="h-3 w-3" /> Resolved
                              </span>
                            ) : (
                              <button
                                id={`wo-action-${wo.id}`}
                                onClick={() => handleRequestAiDiagnostic(wo)}
                                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 font-bold hover:underline transition-all"
                              >
                                <Sparkles className="h-3 w-3" /> AI Diagnose
                              </button>
                            )}
                          </div>
                        </div>

                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

              </div>

            </div>

          </motion.div>
        )}

        {/* TAB 2: Flutter Code & Architecture Hub */}
        {activeTab === "codebase" && (
          <motion.div 
            key="codebase"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            
            {/* Left IDE File Explorer (Lg: 4/12) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              {/* Architecture and packages Summary */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 backdrop-blur-md">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
                  <Layers className="h-4.5 w-4.5 text-emerald-400" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white">Flutter Project Architecture</h2>
                </div>
                
                <p className="text-xs text-slate-400 mb-4 leading-relaxed font-normal">
                  The codebase is structured following Domain-Driven Design (DDD) principles. This isolates core telemetry logic from real-time network subscriptions (MQTT) and CMMS databases (Firebase).
                </p>

                {/* Riverpod streams visualization */}
                <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800/80 mb-4">
                  <span className="text-[10px] font-bold font-mono text-emerald-400 block mb-2 uppercase tracking-wider">
                    OT/IT Data Pipeline Architecture
                  </span>
                  <div className="flex flex-col gap-2 text-[10px] font-mono text-slate-300">
                    <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded border border-slate-800/60">
                      <span className="h-4 w-4 bg-purple-500/10 text-purple-400 rounded flex items-center justify-center text-[8px] font-bold">1</span>
                      <span><strong>Edge ESP32 Sensor Nodes</strong> broadcast JSON payload</span>
                    </div>
                    <div className="h-3 w-px bg-slate-800 ml-4"></div>
                    <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded border border-slate-800/60">
                      <span className="h-4 w-4 bg-cyan-500/10 text-cyan-400 rounded flex items-center justify-center text-[8px] font-bold">2</span>
                      <span><strong>MqttService</strong> listens on HiveMQ Broker</span>
                    </div>
                    <div className="h-3 w-px bg-slate-800 ml-4"></div>
                    <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded border border-slate-800/60">
                      <span className="h-4 w-4 bg-emerald-500/10 text-emerald-400 rounded flex items-center justify-center text-[8px] font-bold">3</span>
                      <span><strong>Riverpod StreamProvider</strong> yields TelemetryModel</span>
                    </div>
                    <div className="h-3 w-px bg-slate-800 ml-4"></div>
                    <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded border border-slate-800/60">
                      <span className="h-4 w-4 bg-orange-500/10 text-orange-400 rounded flex items-center justify-center text-[8px] font-bold">4</span>
                      <span><strong>ConsumerWidget</strong> binds UI reactively</span>
                    </div>
                  </div>
                </div>

                {/* Recommended Pubspec Packages */}
                <div className="border-t border-slate-800/60 pt-3">
                  <span className="text-[10px] font-bold font-mono text-slate-400 block mb-2 uppercase">
                    Pub.dev Core Packages Included
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-emerald-400 font-bold">flutter_riverpod</span>
                      <span className="text-slate-500">Continuous Stream State</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-emerald-400 font-bold">mqtt_client</span>
                      <span className="text-slate-500">ESP32 MQTT Link</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-emerald-400 font-bold">cloud_firestore</span>
                      <span className="text-slate-500">CMMS Persistence</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-emerald-400 font-bold">fl_chart</span>
                      <span className="text-slate-500">High Density Render</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* IDE Interactive Folder Tree Structure */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 backdrop-blur-md shadow-lg">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
                  <Folder className="h-4.5 w-4.5 text-emerald-400" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white">Flutter Project files</h2>
                </div>

                <div className="flex flex-col gap-1.5 font-mono text-xs text-slate-300">
                  {/* Root files */}
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Folder className="h-3.5 w-3.5 fill-slate-800" /> <span>smart_facility_twin/</span>
                  </div>
                  
                  {/* yaml */}
                  <button
                    id="file-tree-pubspec"
                    onClick={() => setSelectedFlutterFile(FLUTTER_CODEBASE[0])}
                    className={`flex items-center justify-between p-1.5 rounded transition pl-6 w-full text-left ${
                      selectedFlutterFile.name === "pubspec.yaml" 
                        ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500" 
                        : "hover:bg-slate-800/40 text-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" /> pubspec.yaml</span>
                    <span className="text-[9px] text-slate-500">Manifest</span>
                  </button>

                  {/* lib folder */}
                  <div className="flex items-center gap-1.5 text-slate-400 pl-6 mt-1">
                    <Folder className="h-3.5 w-3.5 fill-slate-800" /> <span>lib/</span>
                  </div>

                  {/* main.dart */}
                  <button
                    id="file-tree-main"
                    onClick={() => setSelectedFlutterFile(FLUTTER_CODEBASE[1])}
                    className={`flex items-center justify-between p-1.5 rounded transition pl-12 w-full text-left ${
                      selectedFlutterFile.name === "main.dart" 
                        ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500" 
                        : "hover:bg-slate-800/40 text-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><FileCode className="h-3.5 w-3.5 text-cyan-400" /> main.dart</span>
                    <span className="text-[9px] text-slate-500">Root App</span>
                  </button>

                  {/* features folder */}
                  <div className="flex items-center gap-1.5 text-slate-400 pl-12 mt-1">
                    <Folder className="h-3.5 w-3.5 fill-slate-800" /> <span>features/dashboard/</span>
                  </div>

                  {/* telemetry_model.dart */}
                  <button
                    id="file-tree-telemetry-model"
                    onClick={() => setSelectedFlutterFile(FLUTTER_CODEBASE[2])}
                    className={`flex items-center justify-between p-1.5 rounded transition pl-16 w-full text-left ${
                      selectedFlutterFile.name === "telemetry_model.dart" 
                        ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500" 
                        : "hover:bg-slate-800/40 text-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><FileCode className="h-3.5 w-3.5 text-cyan-400" /> domain/telemetry_model.dart</span>
                  </button>

                  {/* mqtt_service.dart */}
                  <button
                    id="file-tree-mqtt-service"
                    onClick={() => setSelectedFlutterFile(FLUTTER_CODEBASE[3])}
                    className={`flex items-center justify-between p-1.5 rounded transition pl-16 w-full text-left ${
                      selectedFlutterFile.name === "mqtt_service.dart" 
                        ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500" 
                        : "hover:bg-slate-800/40 text-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><FileCode className="h-3.5 w-3.5 text-cyan-400" /> data/mqtt_service.dart</span>
                  </button>

                  {/* providers.dart */}
                  <button
                    id="file-tree-providers"
                    onClick={() => setSelectedFlutterFile(FLUTTER_CODEBASE[4])}
                    className={`flex items-center justify-between p-1.5 rounded transition pl-16 w-full text-left ${
                      selectedFlutterFile.name === "providers.dart" 
                        ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500" 
                        : "hover:bg-slate-800/40 text-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><FileCode className="h-3.5 w-3.5 text-cyan-400" /> presentation/providers.dart</span>
                  </button>

                  {/* dashboard_screen.dart */}
                  <button
                    id="file-tree-dashboard-screen"
                    onClick={() => setSelectedFlutterFile(FLUTTER_CODEBASE[5])}
                    className={`flex items-center justify-between p-1.5 rounded transition pl-16 w-full text-left ${
                      selectedFlutterFile.name === "dashboard_screen.dart" 
                        ? "bg-slate-800 text-emerald-400 font-bold border-l-2 border-emerald-500" 
                        : "hover:bg-slate-800/40 text-slate-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5"><FileCode className="h-3.5 w-3.5 text-cyan-400" /> presentation/dashboard_screen.dart</span>
                  </button>

                </div>

              </div>

            </div>

            {/* Right Editor Screen (Lg: 8/12) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-md shadow-xl relative overflow-hidden flex flex-col h-[700px]">
                
                {/* Editor Header Bar */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500 inline-block"></span>
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-500 inline-block"></span>
                    <span className="h-2.5 w-2.5 rounded-full bg-green-500 inline-block"></span>
                    <span className="text-slate-400 font-mono text-xs pl-3 flex items-center gap-1.5 border-l border-slate-800">
                      <Terminal className="h-3.5 w-3.5 text-emerald-400" /> {selectedFlutterFile.path}
                    </span>
                  </div>

                  <button
                    id="btn-copy-flutter-code"
                    onClick={() => handleCopyCode(selectedFlutterFile)}
                    className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500 text-slate-950 font-bold font-mono text-xs rounded hover:bg-emerald-400 transition"
                  >
                    {copiedFileName === selectedFlutterFile.name ? (
                      <>
                        <CheckCircle className="h-3.5 w-3.5" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Code
                      </>
                    )}
                  </button>
                </div>

                {/* File description info */}
                <div className="bg-slate-950/40 border border-slate-800/80 rounded-lg p-3.5 mb-4 text-xs leading-relaxed text-slate-300">
                  <span className="font-bold text-white uppercase block mb-1">Module Description:</span>
                  {selectedFlutterFile.description}
                </div>

                {/* Editor Content Area */}
                <div className="flex-1 overflow-auto rounded-lg bg-slate-950 p-4 font-mono text-[11px] md:text-xs leading-relaxed text-slate-300 border border-slate-800/60 shadow-inner">
                  <pre className="whitespace-pre">{selectedFlutterFile.content}</pre>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 3: 3D Twin Mockup */}
        {activeTab === "3d-twin" && (
          <motion.div 
            key="3dtwin"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="h-[750px] w-full"
          >
            <DigitalTwin3D />
          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {/* 🔮 DRAWER/MODAL FOR AI MAINTENANCE DIAGNOSIS */}
      <AnimatePresence>
        {selectedWorkOrder && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900/90 border border-emerald-500/30 rounded-xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.1)] relative backdrop-blur-xl"
            >
              
              {/* Modal Banner Title */}
              <div className="relative border-b border-emerald-500/20 px-6 py-5 flex items-center justify-between overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-slate-900/50 to-slate-900 z-0 pointer-events-none"></div>
                
                {/* Techy Scanline Effect */}
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(16,185,129,0.05)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
                
                <div className="flex items-center gap-3 relative z-10">
                  <div className="h-10 w-10 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-emerald-400 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                      <span className="text-emerald-400">AI</span> Maintenance Copilot
                    </h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                      <span className="text-[10px] text-slate-400 font-mono">TARGET: {selectedWorkOrder.asset} | REF: {selectedWorkOrder.id}</span>
                    </div>
                  </div>
                </div>
                <button
                  id="modal-close-btn"
                  onClick={() => setSelectedWorkOrder(null)}
                  className="relative z-10 text-slate-400 hover:text-white transition font-mono font-bold text-sm bg-slate-800/50 hover:bg-slate-700/80 border border-slate-700/50 h-8 w-8 rounded-full flex items-center justify-center hover:shadow-[0_0_10px_rgba(255,255,255,0.1)]"
                >
                  ✕
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto max-h-[65vh] text-xs leading-relaxed text-slate-300 relative">
                
                {/* Trigger summary cards */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800/80 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-rose-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
                    <span className="text-slate-500 flex items-center gap-1.5 text-[9px] uppercase font-mono mb-1.5">
                      <AlertTriangle className="h-3 w-3 text-rose-500" /> Anomaly Cause
                    </span>
                    <p className="font-sans text-slate-200 font-semibold leading-relaxed relative z-10">{selectedWorkOrder.triggerCause}</p>
                  </div>
                  <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800/80 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
                    <span className="text-slate-500 flex items-center gap-1.5 text-[9px] uppercase font-mono mb-1.5">
                      <Cpu className="h-3 w-3 text-blue-500" /> Edge Context State
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-300 relative z-10">
                      <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800/50 flex flex-col">
                        <span className="text-slate-500 text-[8px]">TEMP</span>
                        <span className="text-orange-400">{telemetry.temperature}°C</span>
                      </div>
                      <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800/50 flex flex-col">
                        <span className="text-slate-500 text-[8px]">CO₂</span>
                        <span className="text-emerald-400">{telemetry.co2.toFixed(0)} ppm</span>
                      </div>
                      <div className="bg-slate-900/50 p-1.5 rounded border border-slate-800/50 flex flex-col col-span-2">
                        <span className="text-slate-500 text-[8px]">MODULATION</span>
                        <span className="text-blue-400">{telemetry.fanSpeed}% load</span>
                      </div>
                    </div>
                  </div>
                </div>

                {isGeneratingDiagnostic ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-6 relative">
                    <div className="absolute inset-0 bg-emerald-500/5 rounded-full blur-[60px] animate-pulse"></div>
                    <div className="relative h-16 w-16">
                      <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <div className="absolute inset-2 border-4 border-blue-500/40 border-b-transparent rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    </div>
                    <div className="text-center relative z-10">
                      <p className="font-mono text-emerald-400 font-bold uppercase tracking-widest animate-pulse">Synthesizing Diagnostic...</p>
                      <p className="text-[10px] text-slate-500 mt-2 font-mono uppercase">Analyzing Random Forest weights • Thermal stress • GBI metrics</p>
                    </div>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="prose prose-invert prose-xs max-w-none prose-p:leading-relaxed prose-li:my-1 prose-headings:text-emerald-400 prose-headings:font-mono prose-headings:uppercase prose-headings:text-xs prose-headings:tracking-wider prose-strong:text-white"
                  >
                    {/* Decorative Top Border for Report */}
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent mb-6"></div>
                    
                    {/* Diagnostic report rendering */}
                    <div className="markdown-body font-sans text-slate-300">
                      <Markdown>{selectedWorkOrder.diagnosticReport || generateFallbackDiagnostic(selectedWorkOrder)}</Markdown>
                    </div>
                    
                    {/* Decorative Bottom Border for Report */}
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent mt-6"></div>
                  </motion.div>
                )}

              </div>

              {/* Modal Action footer */}
              <div className="bg-slate-950/80 px-6 py-4 border-t border-slate-800/80 flex items-center justify-between backdrop-blur-md">
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5 text-emerald-500" /> Synchronized with Firebase CMMS
                  </span>
                  <span className="text-[8px] font-mono text-slate-600 mt-0.5">Secure AI Endpoint • End-to-End Encrypted</span>
                </div>
                
                <button
                  id="modal-resolve-btn"
                  onClick={() => {
                    // Resolve the work order
                    setWorkOrders((prev) => 
                      prev.map((item) => item.id === selectedWorkOrder.id ? { ...item, status: "RESOLVED" } : item)
                    );
                    setSelectedWorkOrder(null);
                  }}
                  className="relative group px-5 py-2.5 bg-emerald-500/10 hover:bg-emerald-500 border border-emerald-500/50 hover:border-emerald-400 text-emerald-400 hover:text-slate-950 font-bold rounded text-xs transition-all duration-300 uppercase tracking-wider overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" /> Mark Resolved
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
