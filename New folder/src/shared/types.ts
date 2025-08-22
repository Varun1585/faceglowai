import z from "zod";

// Assessment related types
export const AssessmentSchema = z.object({
  id: z.number(),
  user_session: z.string(),
  front_image_url: z.string(),
  profile_left_url: z.string(),
  profile_right_url: z.string(),
  ai_analysis: z.string(),
  suggested_treatments: z.string(),
  estimated_cost: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Assessment = z.infer<typeof AssessmentSchema>;

export const TreatmentSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  price_range_min: z.number().nullable(),
  price_range_max: z.number().nullable(),
  category: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Treatment = z.infer<typeof TreatmentSchema>;

export interface AIAnalysis {
  assessment: string;
  keyAreas: string[];
  confidence: number;
}

export interface AssessmentRequest {
  frontImage: string;
  profileLeftImage: string;
  profileRightImage: string;
  userSession?: string;
}

export interface AssessmentResponse {
  success: boolean;
  sessionId: string;
  analysis: AIAnalysis;
  treatments: Treatment[];
  estimatedCost: number;
}
