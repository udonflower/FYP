import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
} catch (err) {
  console.error("Failed to initialize GoogleGenAI:", err);
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
});

app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { workOrder, telemetry } = req.body;
    
    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API client not initialized. Please configure GEMINI_API_KEY in the Secrets panel." 
      });
    }

    const prompt = `
Generate a predictive maintenance diagnostic report and actionable checklist for an automated maintenance work order triggered by our smart facility digital twin.

System Overview:
- Platform: Schneider EcoStruxure-style Digital Twin
- Edge Node: ESP32 + MQTT
- Model: Random Forest HVAC speed modulation
- Target GBI Compliance: CO2 under 1000 ppm (continuous), optimal ASHRAE thermal comfort

Work Order Details:
- ID: ${workOrder.id}
- Title: ${workOrder.title}
- Trigger Cause: ${workOrder.triggerCause}
- Status: ${workOrder.status}
- Severity: ${workOrder.severity}
- Asset: ${workOrder.asset}

Current Zone Telemetry State:
- Ambient Temperature: ${telemetry.temperature}°C (ASHRAE Comfort Target: 20-25°C)
- Relative Humidity: ${telemetry.humidity}%
- CO2 Concentration: ${telemetry.co2} ppm (GBI IAQ Target: < 1000 ppm)
- Current Room Occupancy: ${telemetry.occupancy} persons
- ML Fan Speed Recommended: ${telemetry.fanSpeed}%
- Baseline Fan Speed (Rigid Logic): ${telemetry.baselineFanSpeed}%
- Estimated Cumulative Power Saving under AI control: ${telemetry.powerSavingsPercent}%

Please provide a highly professional diagnostic report in Markdown format. Address the facilities technician directly.
Include:
1. Anomaly Analysis: Interpret the relationship between the telemetry inputs (temperature, occupancy, CO2) and the trigger. Briefly discuss why the Random Forest model responded the way it did versus the baseline.
2. Technical Diagnosis: What are the most likely failure modes for the associated HVAC unit (e.g., Variable Frequency Drive (VFD) fault, stuck damper, clogged filters, sensor drift, or thermal overload)?
3. Step-by-Step Resolution Action Plan: Provide a numbered, highly detailed checklist of electrical and mechanical troubleshooting steps (e.g., check VFD frequency outputs, inspect damper actuators, clean coils, measure motor amp draw).
4. GBI & Energy Optimization Impact: Explain how resolving this anomaly improves energy performance (refer to UEM Edgenta EPC goals and Green Building Index compliance points like GBI EQ1 and GBI EE1).
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert senior facilities engineer and industrial HVAC automation specialist specializing in IT/OT convergence, GBI compliance, and CMMS workflows. Your tone is technical, exact, and actionable.",
        temperature: 0.7,
      }
    });

    res.json({ report: response.text });
  } catch (error: any) {
    if (error?.status === 429 || error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED")) {
      console.warn("Gemini API rate limit exceeded in /analyze.");
      return res.status(429).json({ error: "Rate limit exceeded" });
    }
    console.error("Gemini API error in /analyze:", error);
    res.status(500).json({ error: error.message || "An error occurred during Gemini analysis." });
  }
});

// Vite / Static setup

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
