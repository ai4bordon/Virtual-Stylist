
import { GoogleGenAI, Modality } from "@google/genai";
import type { ImageFile, Outfit, OutfitCategory } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (file: ImageFile) => {
  return {
    inlineData: {
      data: file.base64.split(',')[1],
      mimeType: file.mimeType,
    },
  };
};

const generateSingleOutfit = async (
  imageFile: ImageFile,
  category: OutfitCategory
): Promise<Outfit> => {
  const imagePart = fileToGenerativePart(imageFile);
  const textPart = {
    text: `You are a world-class fashion stylist. Based on the provided clothing item, create a complete '${category}' outfit. Generate a clean, minimalist, flat-lay photograph of the complete outfit on a neutral light gray background. The original item must be featured prominently and accurately represented in the flat-lay.`,
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [imagePart, textPart] },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const firstPart = response.candidates?.[0]?.content?.parts?.[0];
  if (firstPart?.inlineData) {
    const base64ImageBytes = firstPart.inlineData.data;
    const mimeType = firstPart.inlineData.mimeType;
    return {
      id: category,
      title: category,
      imageUrl: `data:${mimeType};base64,${base64ImageBytes}`,
    };
  }

  throw new Error(`Failed to generate image for ${category} outfit.`);
};

export const generateOutfits = async (imageFile: ImageFile): Promise<Outfit[]> => {
  const categories: OutfitCategory[] = ['Casual', 'Business', 'Night Out'];
  
  const promises = categories.map(category => generateSingleOutfit(imageFile, category));

  const results = await Promise.all(promises);
  return results;
};


export const editImage = async (imageFile: ImageFile, prompt: string): Promise<string> => {
    const imagePart = fileToGenerativePart(imageFile);
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [imagePart, textPart]
        },
        config: {
            responseModalities: [Modality.IMAGE],
        }
    });
    
    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    if (firstPart?.inlineData) {
        const base64ImageBytes = firstPart.inlineData.data;
        const mimeType = firstPart.inlineData.mimeType;
        return `data:${mimeType};base64,${base64ImageBytes}`;
    }

    throw new Error('Failed to edit image. The model did not return an image.');
};
