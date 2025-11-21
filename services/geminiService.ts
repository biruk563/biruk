import { GoogleGenAI, Type } from "@google/genai";
import { FileAnalysis } from "../types";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || '' }); // Fallback for safety, though Env is guaranteed

/**
 * Analyze a text-based file to extract metadata.
 */
export const analyzeTextFile = async (text: string, fileName: string): Promise<FileAnalysis> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `You are a smart file system. Analyze the following text file named "${fileName}".
    Provide a JSON response with a concise title, a short summary (max 30 words), 3 relevant tags, and a 'safe' boolean indicating if content is appropriate.
    Also add a 'magicDescription' which is a whimsical, 1-sentence description of what this file feels like.`;

    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            { text: text.slice(0, 10000) } // Limit context window usage for safety
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            safe: { type: Type.BOOLEAN },
            magicDescription: { type: Type.STRING }
          },
          required: ['title', 'summary', 'tags', 'safe', 'magicDescription']
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as FileAnalysis;
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("Analysis failed:", error);
    return {
      title: fileName,
      summary: "Could not analyze file content.",
      tags: ["text"],
      safe: true,
      magicDescription: "A mysterious scroll that resists interpretation."
    };
  }
};

/**
 * Analyze an image file.
 */
export const analyzeImageFile = async (base64Data: string, mimeType: string, fileName: string): Promise<FileAnalysis> => {
  try {
    // Use gemini-2.5-flash for multimodal understanding (image analysis).
    // gemini-2.5-flash-image is primarily for image generation and may not support responseSchema consistently.
    const model = 'gemini-2.5-flash';
    
    const prompt = `Analyze this image named "${fileName}". 
    Return a valid JSON object with the following keys:
    - title: A short creative title for the image.
    - summary: A brief visual description (max 20 words).
    - tags: An array of 3-5 keywords.
    - safe: Boolean, true if safe for work, false otherwise.
    - magicDescription: A poetic or fun single sentence describing the vibe of the image.`;

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
            {
                inlineData: {
                    mimeType: mimeType,
                    data: base64Data
                }
            },
            {
                text: prompt
            }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            safe: { type: Type.BOOLEAN },
            magicDescription: { type: Type.STRING }
          },
          required: ['title', 'summary', 'tags', 'safe', 'magicDescription']
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as FileAnalysis;
    }
    throw new Error("No response text");

  } catch (error) {
    console.error("Image analysis failed:", error);
    return {
      title: fileName,
      summary: "Could not analyze image.",
      tags: ["image"],
      safe: true,
      magicDescription: "A visually enigmatic artifact."
    };
  }
};