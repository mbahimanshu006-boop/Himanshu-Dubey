import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Mock data for the API route as requested
  const mockSlots = [
    { id: "A-101", status: "available", type: "standard", floor: 1 },
    { id: "B-204", status: "occupied", type: "ev-charging", floor: 2 },
    { id: "C-112", status: "available", type: "handicap", floor: 1 },
  ];

  app.get("/api/parking-status", (req, res) => {
    res.json({
      timestamp: new Date().toISOString(),
      totalSlots: 120,
      available: 45,
      occupied: 70,
      reserved: 5,
      slots: mockSlots
    });
  });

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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
