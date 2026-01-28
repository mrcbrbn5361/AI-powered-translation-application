import { GoogleGenAI, Type } from "@google/genai";
import { TranslationResult } from "../types";

// Initialize Gemini API
// Note: API Key must be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-3-flash-preview';

interface TranslationOptions {
  sourceDialect?: string;
  targetDialect?: string;
  targetLevel?: string;
}

const buildSystemPrompt = (
  sourceLang: string, 
  targetLang: string, 
  options: TranslationOptions
) => {
  const sourceDialectStr = options.sourceDialect ? ` (${options.sourceDialect} dialect/accent)` : '';
  const targetDialectStr = options.targetDialect ? ` (${options.targetDialect} dialect/accent)` : '';
  const levelStr = options.targetLevel ? `The output must strictly adhere to CEFR Level ${options.targetLevel} proficiency.` : '';

  return `
    You are an expert linguist and translator specializing in dialects and language proficiency levels.
    
    Task:
    1. Analyze the input content in ${sourceLang}${sourceDialectStr}.
    2. Translate it to ${targetLang}${targetDialectStr}.
    3. ${levelStr}
    4. Detect the CEFR proficiency level of the ORIGINAL content.
    5. Provide a phonetic pronunciation guide for the translated text if applicable.
    
    Return the result in JSON format.
  `;
};

const commonSchema = {
  type: Type.OBJECT,
  properties: {
    original: { type: Type.STRING },
    translated: { type: Type.STRING },
    phonetic: { type: Type.STRING },
    detectedLevel: { type: Type.STRING, description: "The estimated CEFR level of the original text (e.g., A1, C2)" },
  },
  required: ["original", "translated"],
};

/**
 * Translates text from source to target language.
 */
export const translateTextWithGemini = async (
  text: string,
  sourceLang: string,
  targetLang: string,
  options: TranslationOptions = {}
): Promise<TranslationResult> => {
  try {
    const systemPrompt = buildSystemPrompt(sourceLang, targetLang, options);
    const prompt = `${systemPrompt}\n\nInput Text: "${text}"`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: commonSchema,
      },
    });

    const result = JSON.parse(response.text || '{}');
    
    return {
      original: result.original || text,
      translated: result.translated || "Translation failed.",
      phonetic: result.phonetic,
      detectedLevel: result.detectedLevel,
      targetLevel: options.targetLevel,
    };
  } catch (error) {
    console.error("Translation Error:", error);
    throw new Error("Failed to translate text. Please check your connection.");
  }
};

/**
 * Translates text found within an image.
 */
export const translateImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  sourceLang: string,
  targetLang: string,
  options: TranslationOptions = {}
): Promise<TranslationResult> => {
  try {
    const systemPrompt = buildSystemPrompt(sourceLang, targetLang, options);
    const prompt = `
      ${systemPrompt}
      
      Extract visible text from the image and perform the translation.
      If no text is found, state that in the original field.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: commonSchema,
      },
    });

    const result = JSON.parse(response.text || '{}');
    return {
        original: result.original || "No text detected.",
        translated: result.translated || "",
        phonetic: result.phonetic,
        detectedLevel: result.detectedLevel,
        targetLevel: options.targetLevel,
    };

  } catch (error) {
    console.error("Image Translation Error:", error);
    throw new Error("Failed to process image.");
  }
};

/**
 * Translates audio/text from a short video.
 */
export const translateVideoWithGemini = async (
  base64Video: string,
  mimeType: string,
  sourceLang: string,
  targetLang: string,
  options: TranslationOptions = {}
): Promise<TranslationResult> => {
  try {
    const systemPrompt = buildSystemPrompt(sourceLang, targetLang, options);
    const prompt = `
      ${systemPrompt}

      1. Transcribe any spoken audio or significant on-screen text.
      2. Translate the transcript.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Video,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: commonSchema,
      },
    });

     const result = JSON.parse(response.text || '{}');
     return {
        original: result.original || "No speech or text detected.",
        translated: result.translated || "",
        phonetic: result.phonetic,
        detectedLevel: result.detectedLevel,
        targetLevel: options.targetLevel,
    };

  } catch (error) {
    console.error("Video Translation Error:", error);
    throw new Error("Failed to process video. Ensure it is under 5 seconds and low resolution.");
  }
};
