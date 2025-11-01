import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash-image';

export const restorePhoto = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    const candidate = response.candidates?.[0];
    
    // Check for explicit blocking from prompt feedback
    if (response.promptFeedback?.blockReason) {
      throw new Error(`Request was blocked due to ${response.promptFeedback.blockReason}.`);
    }

    if (!candidate) {
      throw new Error("No response candidate found. The model may have failed to generate a response.");
    }
    
    // Check for non-stop finish reasons
    if (candidate.finishReason && candidate.finishReason !== 'STOP') {
        throw new Error(`Image generation stopped prematurely. Reason: ${candidate.finishReason}.`);
    }

    // Find the image part in the response
    const imagePart = candidate.content?.parts?.find(part => part.inlineData);

    if (imagePart?.inlineData) {
      return imagePart.inlineData.data;
    }
    
    // If no image, check if there's a text response instead
    let textResponse = '';
    try {
        textResponse = response.text;
    } catch (e) {
        // This is expected if there is no text part, so we can ignore it.
    }
    
    if (textResponse) {
        throw new Error(`Model returned a text response instead of an image: "${textResponse}"`);
    }

    // Generic fallback error if no image and no text response is found
    throw new Error("No image data found in the API response, and no alternative text response was provided.");

  } catch (error) {
    console.error("Error during photo restoration:", error);
    if (error instanceof Error) {
        // Re-throw a more contextual error
        throw new Error(`The AI model failed to process the image. Reason: ${error.message}`);
    }
    throw new Error("The AI model failed to process the image due to an unknown error.");
  }
};