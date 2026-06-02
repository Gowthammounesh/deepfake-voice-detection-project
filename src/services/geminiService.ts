import { GoogleGenAI, Type } from "@google/genai";
import { ScanResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeAudio(base64Data: string, mimeType: string, filename: string): Promise<{ result: ScanResult; confidence: number; explanation: string }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        },
        {
          text: `You are a forensic audio expert. Analyze this audio file named "${filename}" for markers of deepfake voice synthesis. 
          Look for:
          1. Spectral inconsistencies.
          2. Robotic monologues or unnatural breath patterns.
          3. Synthetic artifacts or unusual noise floors.
          
          Respond in JSON format with:
          - result: "REAL" or "FAKE" or "INCONCLUSIVE"
          - confidence: a number between 0 and 100
          - explanation: a brief summary of your forensic findings.`,
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            result: { type: Type.STRING, enum: ["REAL", "FAKE", "INCONCLUSIVE"] },
            confidence: { type: Type.NUMBER },
            explanation: { type: Type.STRING },
          },
          required: ["result", "confidence", "explanation"],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    return {
      result: result.result || 'INCONCLUSIVE',
      confidence: result.confidence || 0,
      explanation: result.explanation || 'No clear forensic evidence found.',
    };
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return {
      result: 'INCONCLUSIVE',
      confidence: 0,
      explanation: "Analysis engine encountered an error. Please try again.",
    };
  }
}
