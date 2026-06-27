import Groq from 'groq-sdk';

if (!process.env.GROQ_API_KEY) {
  throw new Error('GROQ_API_KEY is not set in environment variables');
}

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const VISION_MODEL = 'llama-3.2-11b-vision-preview';
export const TEXT_MODEL = 'llama-3.3-70b-versatile';
