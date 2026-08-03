import mongoose from "mongoose";

const ItineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    activities: { type: [String], default: [] },
  },
  { _id: false }
);

const ImagesSchema = new mongoose.Schema(
  {
    background: { type: String, default: "" },
    gallery: { type: [String], default: [] },
  },
  { _id: false }
);

const PlanSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, index: true },
  destination: { type: String, required: true },
  days: { type: Number, required: true },
  originalPrompt: { type: String, default: "" },
  highlights: { type: [String], default: [] },
  itinerary: { type: [ItineraryDaySchema], default: [] },
  images: { type: ImagesSchema, default: () => ({}) },
  createdAt: { type: Date, default: Date.now },
});

// Avoid recompiling the model on every hot reload in dev
export default mongoose.models.Plan || mongoose.model("Plan", PlanSchema);
