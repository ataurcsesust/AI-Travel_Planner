import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import Plan from "@/models/Plan";
import { classifyAndExtractTravelPrompt, generateTravelPlan } from "@/lib/gemini";
import { fetchDestinationImages } from "@/lib/images";
import { buildSlug } from "@/lib/slug";

export async function POST(request) {
  try {
    const body = await request.json();
    const prompt = (body?.prompt || "").toString().trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "Please enter a travel prompt." },
        { status: 400 }
      );
    }

    // 1. Validate + extract destination/days via Gemini
    let extraction;
    try {
      extraction = await classifyAndExtractTravelPrompt(prompt);
    } catch (err) {
      console.error("Gemini classification error:", err);
      return NextResponse.json(
        {
          error:
            "We couldn't understand that request right now. Please try again in a moment.",
        },
        { status: 502 }
      );
    }

    if (!extraction.isTravel || !extraction.destination) {
      return NextResponse.json(
        {
          error:
            extraction.reason ||
            "That doesn't look like a travel planning request. Try something like \"Thailand tour for 4 days\".",
        },
        { status: 422 }
      );
    }

    const destination = extraction.destination.toString().trim();
    let days = Number(extraction.days) || 3;
    days = Math.min(Math.max(days, 1), 30);

    // 2. Build the expected slug
    const slug = buildSlug(destination, days);

    // 3. Connect to DB and check cache
    await dbConnect();
    const existing = await Plan.findOne({ slug }).lean();

    if (existing) {
      return NextResponse.json({ slug: existing.slug, cached: true });
    }

    // 4. Not cached — generate itinerary + highlights via Gemini
    let planContent;
    try {
      planContent = await generateTravelPlan(destination, days);
    } catch (err) {
      console.error("Gemini generation error:", err);
      return NextResponse.json(
        {
          error:
            "We hit an issue generating your itinerary. Please try again shortly.",
        },
        { status: 502 }
      );
    }

    // 5. Fetch images (never hard-fails; falls back internally)
    const images = await fetchDestinationImages(destination);

    // 6. Save to MongoDB
    const newPlan = await Plan.create({
      slug,
      destination,
      days,
      originalPrompt: prompt,
      highlights: planContent.highlights,
      itinerary: planContent.itinerary,
      images,
    });

    return NextResponse.json({ slug: newPlan.slug, cached: false });
  } catch (err) {
    console.error("generate-plan route error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
