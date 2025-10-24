import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Product, WritingAssistanceAction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// Helper function to convert a File to a base64 string
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // remove the header `data:mime/type;base64,`
            resolve(result.split(',')[1]);
        };
        reader.onerror = error => reject(error);
    });
};

type GenerateContents = string | { parts: ({ text: string } | { inlineData: { mimeType: string, data: string } })[] };

export const generateText = async (prompt: string, useGoogleSearch: boolean = false) => {
    try {
        const config: any = {};
        if (useGoogleSearch) {
            config.tools = [{ googleSearch: {} }];
        } else {
            config.thinkingConfig = { thinkingBudget: 0 };
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config,
        });
        
        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        return {
            text: response.text,
            citations: groundingMetadata?.groundingChunks || []
        };

    } catch (error: any) {
        console.error("Gemini API Error:", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`產生文字失敗：${message}`);
    }
};

export const generateTextStream = async (contents: GenerateContents, useGoogleSearch: boolean = false, systemInstruction?: string) => {
    try {
        const config: any = {};
        if (useGoogleSearch) {
            config.tools = [{ googleSearch: {} }];
        } else {
            config.thinkingConfig = { thinkingBudget: 0 };
        }
        
        if (systemInstruction) {
            config.systemInstruction = systemInstruction;
        }

        const stream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: contents,
            config,
        });
        
        return stream;

    } catch (error: any) {
        console.error("Gemini API Stream Error:", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`產生文字串流失敗：${message}`);
    }
};

export const getWritingAssistance = async (text: string, action: WritingAssistanceAction): Promise<string | string[]> => {
    let prompt = '';
    const config: any = { thinkingConfig: { thinkingBudget: 0 } };

    const actionPrompts = {
        rephrase: `將以下文字以三種不同的方式改寫。以 JSON 字串陣列格式傳回結果。文字：「${text}」`,
        fix: `修正以下文字中的任何拼字和文法錯誤。只傳回更正後的文字，不含任何前言。文字：「${text}」`,
        expand: `擴寫以下文字，使其更詳細、更具描述性。文字：「${text}」`,
        explain: `用簡單明瞭的方式解釋以下文字。文字：「${text}」`,
    };

    prompt = actionPrompts[action];

    if (action === 'rephrase') {
        config.responseMimeType = "application/json";
        config.responseSchema = { type: Type.ARRAY, items: { type: Type.STRING } };
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config
        });

        const resultText = response.text.trim();

        if (action === 'rephrase') {
            try {
                // The API should return a valid JSON string now.
                return JSON.parse(resultText);
            } catch (e) {
                console.error("剖析改寫建議失敗：", e);
                // Fallback for unexpected format
                return [resultText];
            }
        }
        return resultText;

    } catch (error: any) {
        console.error("Gemini API 錯誤 (寫作輔助)：", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`寫作輔助失敗：${message}`);
    }
};


export const generateImage = async (prompt: string, numberOfImages: number, aspectRatio: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages,
                outputMimeType: 'image/png',
                aspectRatio,
            }
        });
        
        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("API 未傳回任何圖片。");
        }

        return response.generatedImages.map(img => `data:image/png;base64,${img.image.imageBytes}`);

    } catch (error: any) {
        console.error("Gemini Image API Error:", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`產生圖片失敗：${message}`);
    }
};

export const editImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { inlineData: { data: base64ImageData, mimeType: mimeType } },
                    { text: prompt },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                // The API returns PNGs for image editing
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
        // If no image is returned, throw an error with the text response from the model
        throw new Error("AI 未傳回圖片。它可能已回覆文字：" + response.text);

    } catch (error: any) {
        console.error("Gemini Image Edit API Error:", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`編輯圖片失敗：${message}`);
    }
};

export const generateSpeech = async (text: string, voice: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voice },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            throw new Error("API 未傳回任何音訊資料。");
        }
        return base64Audio;
    } catch (error: any) {
        console.error("Gemini TTS API Error:", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`產生語音失敗：${message}`);
    }
};


export const searchProducts = async (query: string): Promise<Product[]> => {
    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                productName: { type: Type.STRING },
                seller: { type: Type.STRING },
                rating: { type: Type.STRING, description: "A string representing the rating, e.g., '4.5 out of 5 stars'" },
                price: { type: Type.STRING },
                imageUrl: { type: Type.STRING, description: "A direct URL to a product image" },
                purchaseUrl: { type: Type.STRING, description: "A direct URL to the product purchasing page" },
            },
            required: ["productName", "seller", "rating", "price", "imageUrl", "purchaseUrl"],
        },
    };

    try {
        const prompt = `Find up to 6 products based on the query: "${query}". For each product, provide the product name, seller, price, rating, a direct image URL, and a purchase URL.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
                thinkingConfig: { thinkingBudget: 0 },
            }
        });

        const jsonString = response.text.trim();
        if (!jsonString.startsWith('[')) {
             throw new Error("AI 傳回無效的回應。可能是安全封鎖或 API 問題。");
        }
        return JSON.parse(jsonString);

    } catch (error: any) {
        console.error("Gemini API Error (Product Search):", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`搜尋產品失敗：${message}`);
    }
};

export const startVideoGeneration = async (prompt: string, aspectRatio: string): Promise<any> => {
    console.log(`Starting video generation for prompt: "${prompt}" with aspect ratio: ${aspectRatio}`);

    try {
        const operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                aspectRatio: aspectRatio,
            }
        });
        return operation;
    } catch (error: any) {
        console.error("Gemini Video API Error (start):", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`啟動影片產生失敗：${message}`);
    }
};

export const checkVideoGenerationStatus = async (operation: any): Promise<any> => {
    try {
        const updatedOperation = await ai.operations.getVideosOperation({ operation: operation });

        if (updatedOperation.done) {
            const downloadLink = updatedOperation.response?.generatedVideos?.[0]?.video?.uri;
            if (downloadLink) {
                const fullUrl = `${downloadLink}&key=${process.env.API_KEY as string}`;
                const response = await fetch(fullUrl);
                if (!response.ok) {
                    throw new Error(`下載影片失敗，狀態： ${response.status} ${response.statusText}`);
                }
                const videoBlob = await response.blob();
                // Attach the blob to the returned object.
                (updatedOperation as any).videoBlob = videoBlob;
            }
        }
        return updatedOperation;

    } catch (error: any) {
        console.error("Gemini Video API Error (check status):", error);
        const message = error.message || "發生未知錯誤。";
        throw new Error(`檢查影片狀態失敗：${message}`);
    }
};

export const analyzeVideoStream = async (videoFile: File, prompt: string) => {
    try {
        const videoBase64 = await fileToBase64(videoFile);

        const videoPart = {
            inlineData: {
                mimeType: videoFile.type,
                data: videoBase64,
            },
        };

        const textPart = {
            text: prompt,
        };

        const stream = await ai.models.generateContentStream({
            model: 'gemini-2.5-pro',
            contents: { parts: [textPart, videoPart] },
            config: {
                thinkingConfig: { thinkingBudget: 32768 }
            }
        });

        return stream;
    } catch (error: any) {
        console.error("Gemini API Video Analysis Error:", error);
        const message = error.message || "發生未知錯誤。";
        if (message.includes("API key not valid")) {
            throw new Error("API 金鑰無效或未設定。");
        }
        throw new Error(`分析影片失敗：${message}`);
    }
};