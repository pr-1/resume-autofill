import mongoose from "mongoose";

// Mirrors the JSON shape Claude returns when parsing a resume.
const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    personal: {
      firstName: String,
      lastName: String,
      email: String,
      phone: String,
      addressLine: String,
      city: String,
      state: String,
      zip: String,
      country: String,
      linkedin: String,
      website: String,
      github: String
    },
    summary: String,
    experience: [
      {
        company: String,
        title: String,
        location: String,
        startDate: String,
        endDate: String,
        current: Boolean,
        description: String
      }
    ],
    education: [
      {
        school: String,
        degree: String,
        fieldOfStudy: String,
        startDate: String,
        endDate: String,
        gpa: String
      }
    ],
    skills: [String],
    certifications: [String],
    rawResumeText: String
  },
  { timestamps: true }
);

export default mongoose.model("Profile", profileSchema);
