import { Router } from "express";
import Profile from "../models/Profile.js";
import FillLog from "../models/FillLog.js";
import { requireAuth } from "../middleware/auth.js";
import { mapFieldsToProfile } from "../utils/claude.js";

const router = Router();
router.use(requireAuth);

router.post("/map", async (req, res) => {
  try {
    const { fields, domain } = req.body;
    if (!Array.isArray(fields)) {
      return res.status(400).json({ ok: false, error: "fields (array) is required." });
    }
    const profile = await Profile.findOne({ user: req.userId });
    if (!profile) return res.status(400).json({ ok: false, error: "No resume uploaded yet." });

    const mapping = await mapFieldsToProfile(fields, profile.toObject());

    await FillLog.create({
      user: req.userId,
      domain,
      fieldsTotal: fields.length,
      fieldsFilled: mapping.length
    });

    res.json({ ok: true, mapping });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
