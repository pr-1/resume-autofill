import mongoose from "mongoose";

const fillLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    domain: String,
    fieldsTotal: Number,
    fieldsFilled: Number
  },
  { timestamps: true }
);

export default mongoose.model("FillLog", fillLogSchema);
