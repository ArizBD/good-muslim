import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { generateChatReply, ChatError } from "./api/chat";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/chat", async (req, res) => {
    try {
      const text = await generateChatReply(req.body?.messages);
      res.json({ text });
    } catch (error: any) {
      const status = error instanceof ChatError ? error.status : 500;
      if (status === 500) console.error("Chat API error:", error);
      res.status(status).json({ error: error.message || "Failed to generate response" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
