import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

function getModel() {
  if (!apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY environment variable. Add it to your .env file."
    );
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: modelName });
}

/**
 * Strips markdown code fences (```json ... ```) that Gemini sometimes
 * wraps around JSON responses, then parses the JSON.
 */
function parseJsonResponse(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Step 1: Classify whether a prompt is a genuine travel-planning request,
 * and if so, extract the destination and number of days in one call.
 *
 * Returns:
 *  { isTravel: true, destination: "Thailand", days: 4 }
 *  { isTravel: false, reason: "..." }
 */
export async function classifyAndExtractTravelPrompt(prompt) {
  const model = getModel();

  const instruction = `You are a strict JSON API. Analyze the user's travel prompt below.

Task 1: Decide if this is a genuine request to plan/generate a trip or travel itinerary to one identifiable destination (a country, city, or region).
Task 2: If it IS a travel planning request, extract:
   - "destination": the primary destination name, properly capitalized (e.g. "Thailand", "Paris", "Bali")
   - "days": the trip duration in whole days as a number. If no duration is mentioned, default to 3.

Respond with ONLY raw JSON (no markdown, no commentary), in exactly this shape:
{
  "isTravel": true or false,
  "destination": "string or null",
  "days": number or null,
  "reason": "short explanation, especially if isTravel is false"
}

Rules:
- If the prompt is not about travel/trip planning at all (e.g. general questions, coding help, unrelated chat), set "isTravel" to false and explain briefly in "reason".
- If it mentions multiple destinations, pick the primary/first one.
- "days" must be a positive integer between 1 and 30. Clamp if outside this range.

User prompt: """${prompt}"""`;

  const result = await model.generateContent(instruction);
  const text = result.response.text();

  let parsed;
  try {
    parsed = parseJsonResponse(text);
  } catch (err) {
    throw new Error("Failed to parse Gemini classification response as JSON.");
  }

  return parsed;
}

/**
 * Step 2: Generate destination highlights + a day-by-day itinerary.
 *
 * Returns:
 *  {
 *    highlights: ["...", "..."],
 *    itinerary: [{ day: 1, title: "...", activities: ["...", "..."] }, ...]
 *  }
 */
export async function generateTravelPlan(destination, days) {
  const model = getModel();

  const instruction = `You are a professional travel planner. Create a travel plan for a ${days}-day trip to ${destination}.

Respond with ONLY raw JSON (no markdown, no commentary), in exactly this shape:
{
  "highlights": ["highlight 1", "highlight 2", "highlight 3", "highlight 4", "highlight 5"],
  "itinerary": [
    {
      "day": 1,
      "title": "Short catchy title for the day",
      "activities": ["activity 1", "activity 2", "activity 3", "activity 4"]
    }
  ]
}

Rules:
- "highlights" should contain 4-6 short phrases describing must-see attractions or experiences in ${destination}.
- "itinerary" must contain exactly ${days} entries, one per day, with "day" numbered 1 through ${days} in order.
- Each day should have 3-5 concrete, specific activities (include real place names where sensible), written as short phrases, not full sentences.
- Keep the tone exciting but practical.`;

  const result = await model.generateContent(instruction);
  const text = result.response.text();

  let parsed;
  try {
    parsed = parseJsonResponse(text);
  } catch (err) {
    throw new Error("Failed to parse Gemini itinerary response as JSON.");
  }

  if (!Array.isArray(parsed.itinerary) || !Array.isArray(parsed.highlights)) {
    throw new Error("Gemini itinerary response was missing expected fields.");
  }

  return parsed;
}
