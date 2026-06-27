import { groq, TEXT_MODEL } from './client';
import { z } from 'zod';

const voiceFoodItemSchema = z.object({
  name: z.string(),
  portion: z.string(),
  calories: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  isHalal: z.boolean().nullable(),
});

const voiceParseResponseSchema = z.object({
  items: z.array(voiceFoodItemSchema),
  totalCalories: z.number(),
});

export type VoiceParseResponse = z.infer<typeof voiceParseResponseSchema>;

export async function parseVoiceLog(transcript: string): Promise<VoiceParseResponse> {
  const response = await groq.chat.completions.create({
    model: TEXT_MODEL,
    max_tokens: 512,
    temperature: 0.1,
    messages: [
      {
        role: 'system',
        content: `You are a nutrition expert. Parse meal descriptions into structured JSON.
Handle informal language, South Asian food names (roti, dal, biryani, chai), Middle Eastern foods (shawarma, hummus, falafel), and gym foods (protein shake, oats, chicken breast).
Return ONLY valid JSON, no markdown.`,
      },
      {
        role: 'user',
        content: `Parse this meal description into food items with nutritional data:
"${transcript}"

Return ONLY this JSON:
{
  "items": [
    {
      "name": "Food name",
      "portion": "Portion description",
      "calories": 200,
      "protein": 10,
      "carbs": 25,
      "fat": 5,
      "isHalal": true
    }
  ],
  "totalCalories": 200
}`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Failed to parse voice input');

  const parsed = JSON.parse(jsonMatch[0]);
  const validated = voiceParseResponseSchema.parse(parsed);
  validated.totalCalories = validated.items.reduce((s, i) => s + i.calories, 0);
  return validated;
}
