import { FlutterFile, GbiCompliancePoint, WorkOrder } from "./types";

export const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    ticketId: "a1b2c3d4-0001-4000-8000-000000002041",
    id: "WO-2041",
    title: "System Overload Anomaly (3h Max Saturation)",
    triggerCause: "HVAC fan speed locked at max capacity continuously for >3 hours without reducing CO2 or temperature",
    status: "PENDING",
    severity: "Critical",
    assetId: "Menara Dungun Level 4 AHU Room",
    asset: "Menara Dungun - AHU-Level-4",
    faultType: "Continuous VFD Saturation & Static Pressure Overload",
    dispatchedAt: "2026-06-27T08:34:00Z",
    timestamp: "2026-06-27T08:34:00Z",
  },
  {
    ticketId: "b2c3d4e5-0002-4000-8000-000000002042",
    id: "WO-2042",
    title: "CO2 Concentration Peak Alert (MQ135 > 1000 ppm)",
    triggerCause: "MQ135 sensor registered 1080 ppm CO2 breach during peak afternoon occupancy",
    status: "ACCEPTED",
    severity: "High",
    assetId: "Menara Dungun Level 2 Zone B FCU",
    asset: "Menara Dungun - FCU-Level-2B",
    faultType: "IAQ Breach & Fresh Air Damper Binding",
    dispatchedAt: "2026-06-27T09:05:00Z",
    timestamp: "2026-06-27T09:05:00Z",
  },
  {
    ticketId: "c3d4e5f6-0003-4000-8000-000000001988",
    id: "WO-1988",
    title: "Thermal Discomfort & Actuator Fault",
    triggerCause: "Baseline PLC controller produced thermal shock; DHT22 temperature reached 27.2°C",
    status: "RESOLVED",
    severity: "Medium",
    assetId: "Menara Dungun Level 6 AHU Room",
    asset: "Menara Dungun - AHU-Level-6",
    faultType: "Belimo Actuator Replacement & Sensor Recalibration",
    dispatchedAt: "2026-06-26T14:20:00Z",
    timestamp: "2026-06-26T14:20:00Z",
    diagnosticReport: `### AI PREDICTIVE CMMS DIAGNOSTIC REPORT
**Asset:** Menara Dungun Level 6 AHU Room | **Ticket:** WO-1988
**Severity:** Medium | **Status:** RESOLVED | **Operator:** UEM Edgenta AMS Division

**1. Anomaly & Root Cause Analysis:**
The cloud backend flagged a System Overload Anomaly where the HVAC fan speed was locked at maximum capacity continuously for >3 hours under legacy PLC rules despite dropping ambient temperatures (21.5°C) and low PIR motion occupancy. This resulted in an immediate GBI compliance threat due to hyper-ventilation, wasting active power measured by the PZEM-004T meter.

**2. Physical Engineering Findings:**
- **Damper Mechanical Seizure:** Fresh air damper actuator was seized at 85% closed state, restricting fresh air intake.
- **Static Pressure Overload:** Static pressure sensor registered high resistance, tricking legacy BAS PLC into keeping VFD at 50Hz.
- **Thermal Footprint:** Fan motor frame temperature elevated at 74°C (thermal stress threshold is 65°C).

**3. Rectification Action Checklist:**
1. ✅ Isolated power supply to VFD-A-1 at Menara Dungun Level 6.
2. ✅ Replaced 24V Belimo actuator motor and lubricated linkage.
3. ✅ Purged saturated pre-filters (EU4 class).
4. ✅ Recalibrated static pressure sensor with digital manometer.
5. ✅ Re-engaged GreenNXT Random Forest model overlay; VFD speed dropped to 32%, saving 24.8% active load kW.

**4. ESG & GBI Compliance Verification:**
- **Energy Conservation (GBI EE1):** Reclaimed 3.42 kW active power on PZEM-004T.
- **Thermal Comfort Stability (GBI EQ3):** Normalized room temperature to 23.8°C with stable thermal gradients.`
  }
];

export const INITIAL_GBI_POINTS: GbiCompliancePoint[] = [
  {
    id: "gbi-eq1",
    name: "Indoor Air Quality (IAQ) Compliance",
    value: "99.8% Uptime",
    target: "MQ135 CO2 < 800 ppm (Green Zone)",
    status: "compliant",
    unit: "CO2 Uptime",
    description: "Monitored via MQ135 sensor nodes at Menara Dungun. Maintains carbon dioxide concentrations below GBI limits (<800 ppm optimal, 800-1000 warning, >1000 breach).",
    gbiCredit: "EQ Credit 1 (1 Point)"
  },
  {
    id: "gbi-eq3",
    name: "Thermal Comfort Stability",
    value: "23.8 °C / 54% RH",
    target: "DHT22: 23°C–25°C & 50%–60% RH",
    status: "compliant",
    unit: "Comfort Zone",
    description: "Evaluates PMV/PPD thermal ranges at Menara Dungun using dual-core ESP32 + DHT22 sensors in accordance with ASHRAE 55 and GBI Non-Residential Criteria.",
    gbiCredit: "EQ Credit 3 (1 Point)"
  },
  {
    id: "gbi-ee1",
    name: "HVAC Active Energy Savings",
    value: "24.8% Savings",
    target: "PZEM-004T: Up to 25% Load Reduction",
    status: "compliant",
    unit: "Active Power",
    description: "Active power load measured by PZEM-004T current transformer vs Random Forest Regressor predicted optimal load curve.",
    gbiCredit: "EE Credit 1 (Up to 15 Points)"
  },
  {
    id: "gbi-ee2",
    name: "M&V Digital Infrastructure",
    value: "100.0% Pipeline",
    target: "15-Min Encrypted MQTT Telemetry",
    status: "compliant",
    unit: "MQTT Broker",
    description: "Continuous telemetry publishing from ESP32 nodes over TCP/IP to cloud Eclipse Mosquitto broker & Supabase database.",
    gbiCredit: "EE Credit 2 (2 Points)"
  }
];

export const FLUTTER_CODEBASE: FlutterFile[] = [
  {
    name: "pubspec.yaml",
    path: "pubspec.yaml",
    language: "yaml",
    description: "Manifest declaring Flutter dependencies including flutter_bloc, mqtt_client, supabase_flutter, fl_chart, and firebase_messaging.",
    content: `name: greennxt_mobile
description: "GreenNXT Cyber-Physical Digital Twin Mobile App for Menara Dungun (UEM Edgenta AMS)."
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.2.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  cupertino_icons: ^1.0.6

  # State Management (BLoC Pattern)
  flutter_bloc: ^8.1.3
  equatable: ^2.0.5

  # Relational Database & Realtime Subscription
  supabase_flutter: ^2.3.4

  # Communication Layer (MQTT Protocol to Eclipse Mosquitto Broker)
  mqtt_client: ^10.1.0

  # Firebase Push Notifications (FCM)
  firebase_core: ^2.27.0
  firebase_messaging: ^14.7.19

  # High-Performance Industrial Real-Time Data Charts
  fl_chart: ^0.66.0

  # Utilities
  uuid: ^4.3.3
  intl: ^0.19.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
`
  },
  {
    name: "main.dart",
    path: "lib/main.dart",
    language: "dart",
    description: "GreenNXT app entry point. Initializes Supabase, Firebase Messaging, and wraps the app with MultiBlocProvider.",
    content: `import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'features/telemetry/presentation/bloc/telemetry_bloc.dart';
import 'features/telemetry/presentation/screens/main_navigation_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // 1. Initialize Supabase Relational Database
  await Supabase.initialize(
    url: 'https://YOUR_SUPABASE_PROJECT.supabase.co',
    anonKey: 'YOUR_SUPABASE_ANON_KEY',
  );

  // 2. Initialize Firebase Cloud Messaging for urgent CMMS alerts
  try {
    await Firebase.initializeApp();
    FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);
  } catch (e) {
    debugPrint('Firebase FCM notice: $e');
  }

  runApp(const GreenNXTApp());
}

Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  debugPrint("Handling FCM background message: \${message.messageId}");
}

class GreenNXTApp extends StatelessWidget {
  const GreenNXTApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiBlocProvider(
      providers: [
        BlocProvider<TelemetryBloc>(
          create: (context) => TelemetryBloc()..add(SubscribeToTelemetryEvent()),
        ),
      ],
      child: MaterialApp(
        title: 'GreenNXT Digital Twin',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF10B981), // GreenNXT Emerald
            brightness: Brightness.dark,
            background: const Color(0xFF070B13),
            surface: const Color(0xFF0F172A),
          ),
          fontFamily: 'Inter',
        ),
        home: const MainNavigationScreen(),
      ),
    );
  }
}
`
  },
  {
    name: "telemetry_event.dart",
    path: "lib/features/telemetry/presentation/bloc/telemetry_event.dart",
    language: "dart",
    description: "BLoC Event definitions for ESP32 telemetry updates and CMMS work order actions.",
    content: `import 'package:equatable/equatable.dart';

abstract class TelemetryEvent extends Equatable {
  const TelemetryEvent();

  @override
  List<Object?> get props => [];
}

class SubscribeToTelemetryEvent extends TelemetryEvent {}

class TelemetryUpdatedEvent extends TelemetryEvent {
  final Map<String, dynamic> payload;
  const TelemetryUpdatedEvent(this.payload);

  @override
  List<Object?> get props => [payload];
}

class AcknowledgeWorkOrderEvent extends TelemetryEvent {
  final String ticketId;
  const AcknowledgeWorkOrderEvent(this.ticketId);

  @override
  List<Object?> get props => [ticketId];
}
`
  },
  {
    name: "telemetry_state.dart",
    path: "lib/features/telemetry/presentation/bloc/telemetry_state.dart",
    language: "dart",
    description: "BLoC State definitions containing live sensor data, load forecasts, and active CMMS tickets.",
    content: `import 'package:equatable/equatable.dart';

class TelemetryState extends Equatable {
  final double temperature; // DHT22 (°C)
  final double humidity;    // DHT22 (%)
  final double co2;         // MQ135 (ppm)
  final int occupancy;      // PIR (PAX)
  final double activeLoad;  // PZEM-004T (kW)
  final double predictedLoad; // Random Forest (kW)
  final double fanSpeed;    // ML VFD Speed %
  final String gbiStatus;   // Green / Amber / Red
  final List<Map<String, dynamic>> workOrders;
  final bool isLoading;

  const TelemetryState({
    required this.temperature,
    required this.humidity,
    required this.co2,
    required this.occupancy,
    required this.activeLoad,
    required this.predictedLoad,
    required this.fanSpeed,
    required this.gbiStatus,
    required this.workOrders,
    this.isLoading = false,
  });

  factory TelemetryState.initial() {
    return const TelemetryState(
      temperature: 23.8,
      humidity: 54.0,
      co2: 550.0,
      occupancy: 12,
      activeLoad: 12.4,
      predictedLoad: 9.3,
      fanSpeed: 45.0,
      gbiStatus: 'Green',
      workOrders: [
        {
          'ticket_id': 'a1b2c3d4-0001-4000-8000-000000002041',
          'asset_id': 'Menara Dungun Level 4 AHU Room',
          'fault_type': 'System Overload Anomaly (3h Max Saturation)',
          'status': 'PENDING',
          'dispatched_at': '2026-06-27T08:34:00Z',
        }
      ],
      isLoading: false,
    );
  }

  TelemetryState copyWith({
    double? temperature,
    double? humidity,
    double? co2,
    int? occupancy,
    double? activeLoad,
    double? predictedLoad,
    double? fanSpeed,
    String? gbiStatus,
    List<Map<String, dynamic>>? workOrders,
    bool? isLoading,
  }) {
    return TelemetryState(
      temperature: temperature ?? this.temperature,
      humidity: humidity ?? this.humidity,
      co2: co2 ?? this.co2,
      occupancy: occupancy ?? this.occupancy,
      activeLoad: activeLoad ?? this.activeLoad,
      predictedLoad: predictedLoad ?? this.predictedLoad,
      fanSpeed: fanSpeed ?? this.fanSpeed,
      gbiStatus: gbiStatus ?? this.gbiStatus,
      workOrders: workOrders ?? this.workOrders,
      isLoading: isLoading ?? this.isLoading,
    );
  }

  @override
  List<Object?> get props => [
        temperature,
        humidity,
        co2,
        occupancy,
        activeLoad,
        predictedLoad,
        fanSpeed,
        gbiStatus,
        workOrders,
        isLoading
      ];
}
`
  },
  {
    name: "telemetry_bloc.dart",
    path: "lib/features/telemetry/presentation/bloc/telemetry_bloc.dart",
    language: "dart",
    description: "Core BLoC controller parsing 15-minute MQTT JSON telemetry stream & executing Supabase updates.",
    content: `import 'dart:async';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'telemetry_event.dart';
import 'telemetry_state.dart';

class TelemetryBloc extends Bloc<TelemetryEvent, TelemetryState> {
  TelemetryBloc() : super(TelemetryState.initial()) {
    on<SubscribeToTelemetryEvent>(_onSubscribe);
    on<TelemetryUpdatedEvent>(_onTelemetryUpdated);
    on<AcknowledgeWorkOrderEvent>(_onAcknowledgeWorkOrder);
  }

  void _onSubscribe(SubscribeToTelemetryEvent event, Emitter<TelemetryState> emit) {
    // Listens to WebSocket / MQTT topic 'menara_dungun/telemetry'
  }

  void _onTelemetryUpdated(TelemetryUpdatedEvent event, Emitter<TelemetryState> emit) {
    final co2 = (event.payload['co2'] as num).toDouble();
    final temp = (event.payload['temperature'] as num).toDouble();
    
    // GBI Threshold Border Logic:
    // Green (Optimal): Temp 23-25°C, RH 50-60%, CO2 < 800 ppm
    // Amber (Warning): CO2 800-1000 ppm
    // Red (Breach): CO2 > 1000 ppm or extreme temp
    String gbi = 'Green';
    if (co2 > 1000 || temp < 20.0 || temp > 26.0) {
      gbi = 'Red';
    } else if (co2 >= 800) {
      gbi = 'Amber';
    }

    emit(state.copyWith(
      temperature: temp,
      humidity: (event.payload['humidity'] as num).toDouble(),
      co2: co2,
      occupancy: (event.payload['occupancy'] as num).toInt(),
      activeLoad: (event.payload['active_load'] as num).toDouble(),
      predictedLoad: (event.payload['predicted_load'] as num).toDouble(),
      fanSpeed: (event.payload['fan_speed'] as num).toDouble(),
      gbiStatus: gbi,
    ));
  }

  void _onAcknowledgeWorkOrder(AcknowledgeWorkOrderEvent event, Emitter<TelemetryState> emit) {
    final updatedWos = state.workOrders.map((wo) {
      if (wo['ticket_id'] == event.ticketId) {
        return {...wo, 'status': 'ACCEPTED'};
      }
      return wo;
    }).toList();

    emit(state.copyWith(workOrders: updatedWos));
  }
}
`
  },
  {
    name: "telemetry_scoreboard.dart",
    path: "lib/features/telemetry/presentation/screens/telemetry_scoreboard.dart",
    language: "dart",
    description: "Module A: GBI Live Telemetry Scoreboard with dynamic Green/Amber/Red GBI compliance threshold borders.",
    content: `import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../bloc/telemetry_bloc.dart';
import '../bloc/telemetry_state.dart';

class TelemetryScoreboard extends StatelessWidget {
  const TelemetryScoreboard({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<TelemetryBloc, TelemetryState>(
      builder: (context, state) {
        // Border color according to GBI threshold requirement:
        // Green: Optimal | Amber: Warning (800-1000 ppm) | Red: Breach (>1000 ppm)
        Color borderColor = const Color(0xFF10B981); // Green
        if (state.gbiStatus == 'Amber') {
          borderColor = const Color(0xFFF59E0B); // Amber
        } else if (state.gbiStatus == 'Red') {
          borderColor = const Color(0xFFEF4444); // Red
        }

        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header Banner
              Text(
                'MENARA DUNGUN - LEVEL 4',
                style: TextStyle(fontSize: 12, color: Colors.grey[400], letterSpacing: 1.2),
              ),
              const Text(
                'GBI Live Telemetry Scoreboard',
                style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.white),
              ),
              const SizedBox(height: 16),

              // Dynamic Color-Coded GBI Card
              AnimatedContainer(
                duration: const Duration(milliseconds: 300),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFF0F172A),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: borderColor, width: 2.5),
                  boxShadow: [
                    BoxShadow(color: borderColor.withOpacity(0.2), blurRadius: 12, spreadRadius: 1),
                  ],
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('ESP32 Edge Sensor Feed', style: TextStyle(fontWeight: FontWeight.bold)),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: borderColor.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            'GBI STATUS: \${state.gbiStatus.toUpperCase()}',
                            style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: borderColor),
                          ),
                        ),
                      ],
                    ),
                    const Divider(color: Colors.white10, height: 24),
                    
                    // Sensor Grid
                    Row(
                      children: [
                        _buildMetricTile('MQ135 CO2', '\${state.co2.toStringAsFixed(0)} ppm', 'Limit <800 ppm'),
                        _buildMetricTile('DHT22 Temp', '\${state.temperature.toStringAsFixed(1)} °C', '23°C–25°C'),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        _buildMetricTile('DHT22 Humidity', '\${state.humidity.toStringAsFixed(1)} %', '50%–60% RH'),
                        _buildMetricTile('PIR Motion', '\${state.occupancy} PAX', 'Occupancy Track'),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildMetricTile(String label, String val, String target) {
    return Expanded(
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 4),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: const Color(0xFF1E293B),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 10, color: Colors.grey)),
            const SizedBox(height: 4),
            Text(val, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
            Text(target, style: const TextStyle(fontSize: 9, color: Color(0xFF10B981))),
          ],
        ),
      ),
    );
  }
}
`
  },
  {
    name: "energy_forecasting_panel.dart",
    path: "lib/features/telemetry/presentation/screens/energy_forecasting_panel.dart",
    language: "dart",
    description: "Module B: AI Energy Forecasting Panel overlaying actual PZEM-004T kW active load vs Random Forest predicted load.",
    content: `import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:fl_chart/fl_chart.dart';
import '../bloc/telemetry_bloc.dart';
import '../bloc/telemetry_state.dart';

class EnergyForecastingPanel extends StatelessWidget {
  const EnergyForecastingPanel({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<TelemetryBloc, TelemetryState>(
      builder: (context, state) {
        final double savingsPct = ((1 - (state.predictedLoad / (state.activeLoad == 0 ? 1 : state.activeLoad))) * 100).clamp(0, 35);

        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'AI ENERGY FORECASTING',
                style: TextStyle(fontSize: 12, color: Colors.grey, letterSpacing: 1.2),
              ),
              const Text(
                'PZEM-004T vs Random Forest Load Curve',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
              ),
              const SizedBox(height: 16),

              // Line Chart Container
              Container(
                height: 260,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFF0F172A),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.white10),
                ),
                child: LineChart(
                  LineChartData(
                    gridData: FlGridData(show: true, drawVerticalLine: false),
                    titlesData: FlTitlesData(show: true),
                    borderData: FlBorderData(show: false),
                    lineBarsData: [
                      // Curve 1: Actual Active Load (PZEM-004T)
                      LineChartBarData(
                        spots: const [
                          FlSpot(0, 14.2), FlSpot(1, 15.0), FlSpot(2, 13.8),
                          FlSpot(3, 16.1), FlSpot(4, 14.5), FlSpot(5, 12.4),
                        ],
                        isCurved: true,
                        color: Colors.cyan,
                        barWidth: 3,
                        dotData: FlDotData(show: true),
                      ),
                      // Curve 2: Random Forest Predicted Curve
                      LineChartBarData(
                        spots: const [
                          FlSpot(0, 10.5), FlSpot(1, 11.2), FlSpot(2, 10.1),
                          FlSpot(3, 11.8), FlSpot(4, 10.2), FlSpot(5, 9.3),
                        ],
                        isCurved: true,
                        color: const Color(0xFF10B981),
                        barWidth: 3,
                        dotData: FlDotData(show: true),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),

              // Active Energy Savings Card
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: const Color(0xFF10B981).withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFF10B981)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('ACTIVE HVAC SAVINGS ACHIEVED', style: TextStyle(fontSize: 10, color: Color(0xFF10B981), fontWeight: FontWeight.bold)),
                        Text('\${savingsPct.toStringAsFixed(1)}% Power Reduction', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.white)),
                      ],
                    ),
                    const Icon(Icons.bolt, color: Color(0xFF10B981), size: 32),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
`
  },
  {
    name: "cmms_maintenance_center.dart",
    path: "lib/features/telemetry/presentation/screens/cmms_maintenance_center.dart",
    language: "dart",
    description: "Module C: Automated CMMS Maintenance Center dispatch interface with System Overload Anomaly ticket actions.",
    content: `import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../bloc/telemetry_bloc.dart';
import '../bloc/telemetry_event.dart';
import '../bloc/telemetry_state.dart';

class CmmsMaintenanceCenter extends StatelessWidget {
  const CmmsMaintenanceCenter({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<TelemetryBloc, TelemetryState>(
      builder: (context, state) {
        return SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'PREDICTIVE MAINTENANCE',
                style: TextStyle(fontSize: 12, color: Colors.grey, letterSpacing: 1.2),
              ),
              const Text(
                'Automated CMMS Dispatch Center',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white),
              ),
              const SizedBox(height: 16),

              // Active Tickets
              ...state.workOrders.map((wo) {
                final String status = wo['status'] ?? 'PENDING';
                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0F172A),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: status == 'PENDING' ? Colors.red : Colors.emerald,
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(wo['ticket_id'].toString().substring(0, 8), style: const TextStyle(fontSize: 10, color: Colors.grey, fontFamily: 'monospace')),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                            decoration: BoxDecoration(
                              color: status == 'PENDING' ? Colors.red.withOpacity(0.2) : Colors.emerald.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(status, style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: status == 'PENDING' ? Colors.red : Colors.emerald)),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(wo['fault_type'] ?? '', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white)),
                      const SizedBox(height: 4),
                      Text('Location: \${wo['asset_id']}', style: const TextStyle(fontSize: 11, color: Colors.grey)),
                      const SizedBox(height: 12),

                      if (status == 'PENDING') ...[
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton.icon(
                            onPressed: () {
                              context.read<TelemetryBloc>().add(AcknowledgeWorkOrderEvent(wo['ticket_id']));
                            },
                            icon: const Icon(Icons.check_circle_outline, size: 16),
                            label: const Text('ACKNOWLEDGE & ACCEPT TICKET'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: const Color(0xFF10B981),
                              foregroundColor: Colors.black,
                              padding: const EdgeInsets.symmetric(vertical: 12),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                            ),
                          ),
                        ),
                      ] else ...[
                        const Row(
                          children: [
                            Icon(Icons.verified, color: Colors.emerald, size: 16),
                            SizedBox(width: 6),
                            Text('Ticket Accepted by On-Site Technician', style: TextStyle(fontSize: 11, color: Colors.emerald, fontWeight: FontWeight.bold)),
                          ],
                        ),
                      ],
                    ],
                  ),
                );
              }).toList(),
            ],
          ),
        );
      },
    );
  }
}
`
  },
  {
    name: "supabase_schema.sql",
    path: "database/supabase_schema.sql",
    language: "sql",
    description: "PostgreSQL DDL schema script for Supabase tables (profiles, telemetry_logs, work_orders) with RLS policies.",
    content: `-- GreenNXT Supabase Database Schema
-- Location: Menara Dungun, Kuala Lumpur (UEM Edgenta AMS)

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('technician', 'manager')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Telemetry Logs Table (15-Minute ESP32 MQTT Sync)
CREATE TABLE IF NOT EXISTS public.telemetry_logs (
  log_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  building_id TEXT NOT NULL DEFAULT 'Menara_Dungun',
  zone_id TEXT NOT NULL,
  temperature NUMERIC(4,2) NOT NULL, -- DHT22 Sensor (°C)
  humidity NUMERIC(4,2) NOT NULL,    -- DHT22 Sensor (%)
  co2_level NUMERIC(6,2) NOT NULL,   -- MQ135 Sensor (ppm)
  occupancy SMALLINT NOT NULL,       -- PIR Sensor (PAX)
  active_load NUMERIC(6,2) NOT NULL  -- PZEM-004T Power Meter (kW)
);

-- Create hyper-table indexing on timestamp and building_id for fast GBI queries
CREATE INDEX IF NOT EXISTS idx_telemetry_time ON public.telemetry_logs (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_building ON public.telemetry_logs (building_id, zone_id);

-- 3. Work Orders Table (Automated CMMS Anomaly Queue)
CREATE TABLE IF NOT EXISTS public.work_orders (
  ticket_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id TEXT NOT NULL, -- e.g. 'Menara Dungun Level 4 AHU Room'
  fault_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'RESOLVED')),
  dispatched_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_orders ENABLE ROW LEVEL SECURITY;

-- Security Policies
CREATE POLICY "Allow read telemetry for all authenticated users"
  ON public.telemetry_logs FOR SELECT USING (true);

CREATE POLICY "Allow technicians to update work order status"
  ON public.work_orders FOR UPDATE USING (auth.role() = 'authenticated');
`
  }
];
