import { groq, VISION_MODEL } from './client';
import { z } from 'zod';

const recognizedFoodSchema = z.object({
  name: z.string(),
  portion: z.string(),
  calories: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  isHalal: z.boolean().nullable(),
  confidence: z.number().min(0).max(1),
});

const recognitionResponseSchema = z.object({
  items: z.array(recognizedFoodSchema),
  totalCalories: z.number(),
});

export type RecognitionResponse = z.infer<typeof recognitionResponseSchema>;

const SYSTEM_PROMPT = `You are a certified nutrition expert and food scientist specializing in South Asian, Middle Eastern, and global cuisines.
Analyze meal photos and return precise nutritional data.
Always respond with ONLY valid JSON — no markdown, no explanation, no preamble.`;

const USER_PROMPT = `Analyze this meal photo carefully. Identify every visible food item, estimate portions based on visual cues (plate size, utensils, typical serving sizes), and calculate nutritional content.

For isHalal:
- true: clearly halal ingredients (vegetables, fruits, halal-labeled chicken/beef/fish, rice, lentils, eggs)
- false: clearly haram (pork, bacon, alcohol-based sauces)
- null: uncertain or mixed ingredients

Return ONLY this JSON structure:
{
  "items": [
    {
      "name": "Food name",
      "portion": "Visual portion description e.g. '1 plate (300g)'",
      "calories": 450,
      "protein": 28.5,
      "carbs": 52.0,
      "fat": 12.0,
      "isHalal": true,
      "confidence": 0.87
    }
  ],
  "totalCalories": 450
}`;

export async function recognizeFood(base64Image: string, mediaType: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg'): Promise<RecognitionResponse> {
  const response = await groq.chat.completions.create({
    model: VISION_MODEL,
    max_tokens: 1024,
    temperature: 0.1,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: `data:${mediaType};base64,${base64Image}`,
            },
          },
          { type: 'text', text: USER_PROMPT },
        ],
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? '';

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No JSON found in AI response');
  }

  const parsed = JSON.parse(jsonMatch[0]);
  const validated = recognitionResponseSchema.parse(parsed);

  // Recalculate totalCalories from items for accuracy
  validated.totalCalories = Math.round(
    validated.items.reduce((sum, item) => sum + item.calories, 0)
  );

  return validated;
}
