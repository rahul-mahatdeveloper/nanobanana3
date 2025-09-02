
import { GoogleGenAI, Modality } from "@google/genai";
import type { ImageResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Function to convert data URL to base64 and mimeType
function dataUrlToParts(dataUrl: string): { base64Data: string; mimeType: string } {
    const parts = dataUrl.split(',');
    const mimeType = parts[0].match(/:(.*?);/)?.[1] ?? 'image/jpeg';
    const base64Data = parts[1];
    return { base64Data, mimeType };
}

export async function generatePortrait(
    originalImage: ImageResult,
    clothing: string,
    background: string
): Promise<ImageResult | null> {
    const model = 'gemini-2.5-flash-image-preview';

    const { base64Data, mimeType } = dataUrlToParts(originalImage.base64);

    const fullPrompt = `The user wants a professional portrait.
    Change the clothing to: "${clothing}".
    Change the background to: "${background}".
    Crucially, you MUST NOT change the person's face, facial expression, hair, body structure, or pose. The identity and physical features must remain 100% identical to the original photo.
    Preserve natural skin texture and details. The final image should look like a high-resolution, DSLR-quality photograph with natural lighting.`;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Data,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: fullPrompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        
        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    return {
                        base64: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
                        mimeType: part.inlineData.mimeType
                    };
                }
            }
        }
        
        // If no image part is found in the response
        return null;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate portrait due to an API error.");
    }
}
