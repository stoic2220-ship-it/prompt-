import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  app.use(express.json());

  app.post('/api/generate-prompt', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not set' });
      }
      
      const { mode = 'text', topic, role, tone, length, constraints, imageOptions } = req.body;
      
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      let systemInstruction = '';
      let promptText = '';

      if (mode === 'text') {
          if (!topic) return res.status(400).json({ error: 'Topic is required' });
          systemInstruction = `
You are an expert Prompt Engineer. Your task is to generate a highly effective, clear, and structured prompt based on the user's requirements.
The output should be ONLY the generated prompt itself, ready to be copied and pasted into an AI model. Do not include any meta-commentary, introductory text, or concluding remarks.

CRITICAL INSTRUCTION: The user's input might be in Myanmar (Burmese) language. You must understand the Myanmar input, but your final generated prompt MUST be written entirely in English.

Use the following guidelines for the generated prompt:
- Role/Persona: ${role || 'Expert Assistant'}
- Tone: ${tone || 'Professional'}
- Expected Length: ${length || 'Comprehensive'}
- Constraints: ${constraints || 'None'}

Format the prompt using clear markdown sections (e.g., Role, Task, Context, Output Format, Restrictions) to maximize its effectiveness with AI models.`;
          promptText = `Create a prompt for the following topic/task:\n\n${topic}`;
      } else if (mode === 'image') {
          if (!imageOptions || !imageOptions.subject) return res.status(400).json({ error: 'Subject is required for image prompts' });
          systemInstruction = `You are an expert AI Image Prompt Engineer (Midjourney/DALL-E).
Your task is to take the user's subject and style preferences and generate a highly effective, detailed, comma-separated image generation prompt.

CRITICAL INSTRUCTION: The user's input might be in Myanmar (Burmese) language. You must understand the Myanmar input, but your final generated prompt MUST be written entirely in English.

Ensure you follow this structure if possible:
[Subject/Scene Description], [Art Style Keywords], [Lighting Keywords], [Color Palette Keywords], [Texture Keywords], [Composition Keywords], [Mood Keywords]

Output ONLY the final prompt text, ready to be pasted. No introductory or concluding text, no markdown block formatting unless it helps clarity.`;

          promptText = `
Subject: ${imageOptions.subject}
Art Style: ${imageOptions.artStyle || 'None specified'}
Lighting: ${imageOptions.lighting || 'None specified'}
Color Palette: ${imageOptions.colorPalette || 'None specified'}
Texture: ${imageOptions.texture || 'None specified'}
Composition: ${imageOptions.composition || 'None specified'}
Mood: ${imageOptions.mood || 'None specified'}
Aspect Ratio: ${imageOptions.aspectRatio || 'None specified'}

Expand on the subject slightly to blend gracefully with the keywords, then list the keywords format. If a specific aspect ratio is given (e.g., 16:9), append the Midjourney aspect ratio parameter at the very end of your final prompt (e.g. --ar 16:9).
`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: promptText,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.7,
        }
      });

      res.json({ prompt: response.text });
    } catch (error: any) {
      console.error('Error generating prompt:', error);
      res.status(500).json({ error: error.message || 'Failed to generate prompt' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Express 4 uses * for wildcards
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
