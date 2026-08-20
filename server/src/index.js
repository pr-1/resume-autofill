import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import resumeRoutes from "./routes/resume.js";
import fieldsRoutes from "./routes/fields.js";

const app = express();

app.use(express.json({ limit: "2mb" }));
app.use(
  cors({
    origin: [process.env.CLIENT_ORIGIN, /^chrome-extension:\/\//],
    credentials: true
  })
);

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/auth", authRoutes);
app.use("/resume", resumeRoutes);
app.use("/fields", fieldsRoutes);

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server listening on :${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
