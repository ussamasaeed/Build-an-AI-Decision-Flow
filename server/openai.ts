import OpenAI from 'openai';

let client: OpenAI | undefined;
/** Lazily create the server-side OpenAI client so local editor work needs no API key. */
export function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not configured. Add it to .env.');
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}
