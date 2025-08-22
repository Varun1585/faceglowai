import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import OpenAI from "openai";

const app = new Hono<{ Bindings: Env }>();

// Validation schemas
const AssessmentRequestSchema = z.object({
  frontImage: z.string(),
  profileLeftImage: z.string(),
  profileRightImage: z.string(),
  userSession: z.string().optional(),
});

// Initialize OpenAI client
function getOpenAIClient(env: Env) {
  return new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });
}

// API Routes
app.post("/api/assess", zValidator("json", AssessmentRequestSchema), async (c) => {
  try {
    const { frontImage, profileLeftImage, profileRightImage, userSession } = c.req.valid("json");
    const env = c.env;
    
    if (!env.OPENAI_API_KEY) {
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }

    const openai = getOpenAIClient(env);

    // Create AI analysis prompt
    const analysisPrompt = `You are a humorous, non-medical aesthetic consultant. Analyze these three facial photos (front view and two profile angles) and provide:

1. A fun, light-hearted assessment of facial features (wrinkles, skin texture, facial symmetry, etc.)
2. Keep it positive and encouraging
3. Focus on common aesthetic concerns like:
   - Fine lines and wrinkles
   - Skin texture and tone
   - Facial volume
   - Under-eye area
   - Jawline definition
   - Skin brightness

Make it entertaining but not mean-spirited. This is NOT medical advice.

Respond in JSON format with:
{
  "assessment": "Your humorous assessment here",
  "keyAreas": ["area1", "area2", "area3"],
  "confidence": 0.85
}`;

    // Call OpenAI Vision API
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: analysisPrompt },
            {
              type: "image_url",
              image_url: {
                url: frontImage,
                detail: "high"
              }
            },
            {
              type: "image_url",
              image_url: {
                url: profileLeftImage,
                detail: "high"
              }
            },
            {
              type: "image_url",
              image_url: {
                url: profileRightImage,
                detail: "high"
              }
            }
          ]
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content;
    
    // Parse AI response
    let analysisData;
    try {
      analysisData = JSON.parse(aiResponse || "{}");
    } catch {
      analysisData = {
        assessment: aiResponse || "Unable to analyze images at this time.",
        keyAreas: ["General skin care"],
        confidence: 0.5
      };
    }

    // Get suggested treatments based on key areas
    const treatments = await getSuggestedTreatments(analysisData.keyAreas, env);
    const estimatedCost = treatments.reduce((sum, t) => {
      const min = Number(t.price_range_min) || 0;
      const max = Number(t.price_range_max) || 0;
      return sum + ((min + max) / 2);
    }, 0);

    // Save assessment to database
    const sessionId = userSession || crypto.randomUUID();
    await env.DB.prepare(`
      INSERT INTO assessments (user_session, front_image_url, profile_left_url, profile_right_url, ai_analysis, suggested_treatments, estimated_cost)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(sessionId, frontImage, profileLeftImage, profileRightImage, JSON.stringify(analysisData), JSON.stringify(treatments), estimatedCost).run();

    return c.json({
      success: true,
      sessionId,
      analysis: analysisData,
      treatments,
      estimatedCost,
    });
  } catch (error) {
    console.error("Assessment error:", error);
    return c.json({ error: "Failed to process assessment" }, 500);
  }
});

app.get("/api/treatments", async (c) => {
  try {
    const env = c.env;
    const treatments = await env.DB.prepare("SELECT * FROM treatments ORDER BY name").all();
    return c.json(treatments.results);
  } catch (error) {
    console.error("Treatments error:", error);
    return c.json({ error: "Failed to fetch treatments" }, 500);
  }
});

app.get("/api/assessment/:sessionId", async (c) => {
  try {
    const sessionId = c.req.param("sessionId");
    const env = c.env;
    
    const assessment = await env.DB.prepare(
      "SELECT * FROM assessments WHERE user_session = ? ORDER BY created_at DESC LIMIT 1"
    ).bind(sessionId).first();

    if (!assessment) {
      return c.json({ error: "Assessment not found" }, 404);
    }

    return c.json({
      ...assessment,
      ai_analysis: JSON.parse(assessment.ai_analysis as string),
      suggested_treatments: JSON.parse(assessment.suggested_treatments as string),
    });
  } catch (error) {
    console.error("Get assessment error:", error);
    return c.json({ error: "Failed to fetch assessment" }, 500);
  }
});

// Helper function to get suggested treatments
async function getSuggestedTreatments(_keyAreas: string[], env: Env) {
  // Default treatments if database is empty
  const defaultTreatments = [
    {
      id: 1,
      name: "Hydrating Facial",
      description: "Deep cleansing and moisturizing treatment",
      price_range_min: 80,
      price_range_max: 120,
      category: "skincare"
    },
    {
      id: 2,
      name: "Anti-Aging Serum Treatment",
      description: "Targeted wrinkle reduction therapy",
      price_range_min: 150,
      price_range_max: 250,
      category: "anti-aging"
    },
    {
      id: 3,
      name: "Brightening Peel",
      description: "Gentle chemical peel for skin brightening",
      price_range_min: 100,
      price_range_max: 180,
      category: "brightening"
    },
    {
      id: 4,
      name: "Eye Rejuvenation Treatment",
      description: "Specialized care for under-eye area",
      price_range_min: 120,
      price_range_max: 200,
      category: "eye-care"
    }
  ];

  try {
    const dbTreatments = await env.DB.prepare("SELECT * FROM treatments LIMIT 10").all();
    if (dbTreatments.results && dbTreatments.results.length > 0) {
      return dbTreatments.results.slice(0, 3);
    }
  } catch (error) {
    console.error("Database query error:", error);
  }

  // Return default treatments
  return defaultTreatments.slice(0, 3);
}

export default app;
