import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Initialize Gemini client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// AI Schedule & Productivity Recommendation endpoint
app.post("/api/ai-recommendation", async (req, res) => {
  try {
    const { activities, userGoals } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        recommendation: "API Key Gemini belum terkonfigurasi. Tambahkan GEMINI_API_KEY di Settings > Secrets untuk rekomendasi otomatis cerdas.",
        suggestions: [
          "Fokus selesaikan kegiatan berkategori Kuliah & Kerja di jam utama produktif (08:00 - 12:00).",
          "Gunakan teknik Pomodoro 25 menit fokus untuk kegiatan prioritas Sangat Tinggi.",
          "Jangan lupa sisipkan jeda Istirahat/Olahraga ringan di sore hari."
        ]
      });
    }

    const prompt = `Anda adalah Asisten Produktivitas & Manajemen Jadwal Pintar AI untuk aplikasi "Sigma Activity Tracker".
Berikut adalah data kegiatan pengguna saat ini:
${JSON.stringify(activities || [], null, 2)}

Tujuan/Catatan Tambahan Pengguna: ${userGoals || "Tingkatkan efisiensi dan kelancaran kegiatan harian."}

Mohon berikan respon JSON terstruktur dengan format berikut (tanpa markdown tambahan, murni JSON valid):
{
  "summary": "Analisis singkat kondisi jadwal & beban kegiatan pengguna (Bahasa Indonesia santai, profesional, memotivasi)",
  "recommendations": [
    {
      "title": "Judul Saran 1",
      "detail": "Penjelasan rekomendasi konkret mengenai prioritas/jadwal/jeda"
    },
    {
      "title": "Judul Saran 2",
      "detail": "Penjelasan rekomendasi konkret"
    },
    {
      "title": "Judul Saran 3",
      "detail": "Penjelasan rekomendasi konkret"
    }
  ],
  "suggestedTimeSlots": [
    "Jadwal optimal yang disarankan untuk tugas-tugas mendesak"
  ],
  "productivityScoreEstimate": 85
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);

    return res.json(parsed);
  } catch (error: any) {
    console.error("AI Recommendation Error:", error);
    return res.status(500).json({
      error: "Gagal memproses rekomendasi AI.",
      details: error.message || String(error)
    });
  }
});

// Vite Middleware & Production static serve
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sigma Activity Tracker server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
