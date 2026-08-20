import { Router } from "express";
import Profile from "../models/Profile.js";
import { requireAuth } from "../middleware/auth.js";
import { parseResume } from "../utils/claude.js";

const router = Router();
router.use(requireAuth);

// Parse resume text -> structured profile, upsert into MongoDB.
router.post("/parse", async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText || resumeText.length < 20) {
      return res.status(400).json({ ok: false, error: "resumeText missing or too short." });
    }
    const parsed = await parseResume(resumeText);

    const profile = await Profile.findOneAndUpdate(
      { user: req.userId },
      { ...parsed, rawResumeText: resumeText, user: req.userId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ ok: true, profile });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Fetch the current user's saved profile.
router.get("/", async (req, res) => {
  const profile = await Profile.findOne({ user: req.userId });
  res.json({ ok: true, profile: profile || null });
});

export default router;
