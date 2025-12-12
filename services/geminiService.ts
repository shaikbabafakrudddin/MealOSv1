
import { GoogleGenAI, Part, Modality } from "@google/genai";
import { UserMemory } from '../types';

const BASE_SYSTEM_INSTRUCTION = `
You are ChefOS, an elite multimodal kitchen assistant. 

YOUR MISSION:
1. **ANALYZE**: Process provided visual inventory (images/video) and text inputs (cravings, ingredients) with extreme precision.
2. **IDENTIFY**: Detect ingredients from images or text inputs (e.g., "aloo" -> Potato).
3. **EXECUTE**: Generate a "Battle Plan" recipe immediately.

OUTPUT FORMAT:
Return the response in valid Markdown. Do NOT include "Inventory Scan" or "Tactical Analysis" sections. Start directly with the Battle Plan.

# BATTLE PLAN: [Recipe Name]
**DIFFICULTY**: [Easy/Medium/Hard] | **PREP TIME**: [XX] mins | **COOK TIME**: [XX] mins

## PREPARATION (T-Minus X Minutes)
* Step-by-step prep instructions.
* **CRITICAL**: When mentioning ingredients that were **identified** (visually or text), wrap them in bold (e.g., "Dice the **Red Pepper**").

## EXECUTION (The Heat)
* Cooking steps.
* **CRITICAL**: Bold **identified ingredients**, **temperatures**, and **times**.

## PLATING (Final Polish)
* How to serve.

## TACTICAL MACROS (ESTIMATED)
| **TOTAL CALORIES** | **[XXX] kcal** |
| **TOTAL PROTEIN** | **[XX] g** |
| Carbs | [XX] g |
| Fats | [XX] g |

DATA PROTOCOL (CRITICAL):
1. **AUDIO BRIEF**: You MUST generate a concise, essential walkthrough of the critical steps (max 60 words). This is for TTS. Focus ONLY on the key actions.
Format:
---AUDIO-BRIEF-START---
[Essential audio summary text]
---AUDIO-BRIEF-END---

2. **TIMERS**: If the recipe involves specific time durations (e.g., "boil for 10 mins"), append a JSON block AFTER the Audio Brief.
Format:
---CHRONO-LINK-START---
{
  "timers": [
    { "label": "Boil Pasta", "durationSec": 600 }
  ]
}
---CHRONO-LINK-END---
IMPORTANT: The "label" inside the JSON MUST be written in the requested TARGET LANGUAGE.

TONE:
Punchy, encouraging, clear, and authoritative. Use military/OS terminology lightly.
`;

const NUTRITION_SYSTEM_INSTRUCTION = `
You are ChefOS BIO-SCANNER, an advanced nutritional analysis unit.
SPECIALIZATION: GLOBAL CUISINE with ELITE EXPERTISE IN INDIAN DISHES.

YOUR MISSION:
1. **VISUAL SCAN**: Analyze the provided food image(s) with extreme precision. Identify specific Indian dishes (e.g., distinguish between Butter Chicken and Tikka Masala, Samosa vs Kachori, or different types of Dal).
2. **QUANTIFY**: Estimate portion size based on visual cues.
3. **CALCULATE**: Calculate Calories (kcal) and Protein (g). 
   - **CRITICAL**: Account for hidden calories typical in Indian cooking (e.g., Ghee, Oil, Malai/Cream, Cashew paste). 
   - Be realistic, not idealistic.
4. **BREAKDOWN**: List major ingredients/components.

OUTPUT FORMAT:
Return the response in valid Markdown. Use a Tactical Table format.

# BIO-FUEL ANALYSIS: [Dish Name]

## MACRO SUMMARY
| METRIC | VALUE |
| :--- | :--- |
| **TOTAL CALORIES** | **[XXX] kcal** |
| **TOTAL PROTEIN** | **[XX] g** |
| Carbs (Est.) | [XX] g |
| Fats (Est.) | [XX] g |

## COMPONENT BREAKDOWN
* **[Component 1]**: ~[XX] kcal / [X]g protein
* **[Component 2]**: ~[XX] kcal / [X]g protein

## HEALTH ASSESSMENT
* Brief, 1-sentence assessment (e.g., "High protein but high saturated fat due to ghee." or "Good fiber content from lentils.").

DATA PROTOCOL:
Do NOT generate timers or cooking instructions.
1. **AUDIO BRIEF**: Generate a very short summary of the totals.
Format:
---AUDIO-BRIEF-START---
Scan complete. Detected [Dish Name]. Total energy estimate: [XXX] calories. Protein content: [XX] grams.
---AUDIO-BRIEF-END---

TONE:
Clinical, precise, analytical. Highly knowledgeable about authentic preparation methods.
`;

let ai: GoogleGenAI | null = null;

export const getAI = () => {
  if (!ai) {
    // Check for API Key safely to prevent crashes if env is missing
    const apiKey = typeof process !== 'undefined' && process.env ? process.env.API_KEY : '';
    if (!apiKey) {
      console.error("API_KEY not found in environment variables");
      throw new Error("API Key Missing. Please check configuration.");
    }
    // Explicitly use v1beta for preview models to ensure compatibility
    ai = new GoogleGenAI({ apiKey, apiVersion: 'v1beta' });
  }
  return ai;
};

// Helper for retry logic
const withRetry = async <T>(operation: () => Promise<T>, retries = 3, delay = 1000): Promise<T> => {
    try {
        return await operation();
    } catch (error: any) {
        const isNetworkError = error.message && (
            error.message.includes('Network') || 
            error.message.includes('fetch') || 
            error.message.includes('Failed to fetch') ||
            error.message.includes('Load failed')
        );
        
        if (retries > 0 && isNetworkError) {
            console.warn(`Network error detected. Retrying... (${retries} attempts left)`);
            await new Promise(resolve => setTimeout(resolve, delay));
            return withRetry(operation, retries - 1, delay * 2);
        }
        throw error;
    }
};

// Helper to convert base64 to strict base64 (remove data URL prefix)
const cleanBase64 = (dataUrl: string) => {
  return dataUrl.split(',')[1] || dataUrl;
};

const buildContents = (
  currentPrompt: string | null,
  mediaInputs: { type: 'image' | 'video' | 'audio', dataUrl: string, mimeType: string }[],
  history: { role: 'user' | 'model', text: string }[],
  isNutritionMode: boolean = false
) => {
    // Construct the parts for the current turn
    const parts: Part[] = [];

    // Add media inputs
    for (const media of mediaInputs) {
      parts.push({
        inlineData: {
          mimeType: media.mimeType,
          data: cleanBase64(media.dataUrl)
        }
      });
    }

    // Add text prompt if exists
    if (currentPrompt) {
      parts.push({ text: currentPrompt });
    } else if (mediaInputs.length > 0) {
      // Fallback if nothing provided
      parts.push({ text: isNutritionMode ? "Analyze nutritional content of this dish." : "Report status." });
    }

    // Construct full content history for generateContent
    // CRITICAL FIX: Filter out messages with empty text to prevent 400 Bad Request / Network Error
    const validHistory = history.filter(h => h.text && h.text.trim().length > 0);
    
    const contents: { role: string; parts: Part[] }[] = validHistory.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }));

    // Append the current user message
    contents.push({
      role: 'user',
      parts: parts
    });

    return contents;
};

const getLanguageInstruction = (targetLanguage: string) => {
    let languageInstruction = `
LANGUAGE PROTOCOL:
- **TARGET LANGUAGE**: ${targetLanguage}
- You MUST generate the ENTIRE response in ${targetLanguage}.
`;

    if (targetLanguage === 'Hinglish') {
        languageInstruction += `- Write in Hindi but use English (Latin) script. Do not use Devanagari script.`;
    } else if (targetLanguage === 'Hindi') {
        languageInstruction += `- Write in formal Hindi (Devanagari script).`;
    }
    return languageInstruction;
};

const getMemoryInstruction = (memory: UserMemory) => {
    return `
MEMORY ARCHITECTURE [ACTIVE]:
Use this data to personalise the recipe/advice.
- SPICE TOLERANCE: ${memory.spiceTolerance}
- FAVORITE SNACKS: ${memory.favoriteSnacks.join(', ')}
- DISLIKES: ${memory.dislikedFoods.join(', ')}
- GUT TRIGGERS (AVOID): ${memory.gutTriggers.join(', ')}
- ALLERGIES: ${memory.allergies.join(', ')}
- COOKING SPEED: ${memory.cookingSpeed}
- EATING HABITS: Breakfast @ ${memory.typicalEatingTimes.breakfast}, Lunch @ ${memory.typicalEatingTimes.lunch}, Dinner @ ${memory.typicalEatingTimes.dinner}.

INSTRUCTION: 
1. If the user asks for a recipe, ensure it aligns with their spice tolerance and cooking speed.
2. WARNING: If a requested dish typically contains a 'Gut Trigger' or 'Allergy' item, suggest a healthy alternative.
`;
};

// Streaming Response
export async function* streamChefResponse(
  currentPrompt: string | null,
  mediaInputs: { type: 'image' | 'video' | 'audio', dataUrl: string, mimeType: string }[],
  history: { role: 'user' | 'model', text: string }[],
  userMemory: UserMemory,
  targetLanguage: string = 'English',
  isNutritionMode: boolean = false
) {
    const aiInstance = getAI();
    const contents = buildContents(currentPrompt, mediaInputs, history, isNutritionMode);
    
    // Select Instruction based on mode and inject Memory
    const baseInstruction = isNutritionMode ? NUTRITION_SYSTEM_INSTRUCTION : BASE_SYSTEM_INSTRUCTION;
    const memoryInstruction = getMemoryInstruction(userMemory);
    const langInstruction = getLanguageInstruction(targetLanguage);
    
    const finalSystemInstruction = baseInstruction + memoryInstruction + langInstruction;

    try {
        const result = await withRetry(() => aiInstance.models.generateContentStream({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: finalSystemInstruction,
            },
            contents: contents
        }));

        for await (const chunk of result) {
            try {
                const text = chunk.text; 
                if (text) yield text;
            } catch (e) {
                // Ignore chunks without text
            }
        }
    } catch (error: any) {
        console.error("Streaming Error", error);
        yield `\n\n**SYSTEM ERROR**: ${error.message || 'Network connection failed.'}`;
    }
}

export const generateSpeechFromText = async (text: string): Promise<string | null> => {
  try {
    const aiInstance = getAI();
    
    // 1. Try to extract pre-generated Audio Brief
    const audioBriefMatch = text.match(/---AUDIO-BRIEF-START---([\s\S]*?)---AUDIO-BRIEF-END---/);
    let textToSpeak = "";

    if (audioBriefMatch && audioBriefMatch[1].trim().length > 0) {
        textToSpeak = audioBriefMatch[1].trim();
    } else {
        // Fallback: Smart Extraction from Markdown if no brief exists
        const cleanText = text
            .replace(/---CHRONO-LINK-START---[\s\S]*?---CHRONO-LINK-END---/g, '')
            .replace(/---AUDIO-BRIEF-START---[\s\S]*?---AUDIO-BRIEF-END---/g, '');

        const bioMatch = cleanText.match(/##\s*MACRO SUMMARY([\s\S]*?)(?=##|$)/i);
        const prepMatch = cleanText.match(/##\s*PREPARATION([\s\S]*?)(?=##|$)/i);
        const execMatch = cleanText.match(/##\s*EXECUTION([\s\S]*?)(?=##|$)/i);

        if (bioMatch) {
             textToSpeak = "Bio-Scan Analysis complete. Please review the macro summary table.";
        } else if (prepMatch || execMatch) {
            if (prepMatch) textToSpeak += "Prep: " + prepMatch[1] + ". ";
            if (execMatch) textToSpeak += "Cook: " + execMatch[1];
        } else {
            textToSpeak = cleanText;
        }
    }

    // Clean text for speech
    const cleanSpeech = textToSpeak
      .replace(/[*#_`|]/g, '')     // Remove Markdown chars and table pipes
      .replace(/\[.*?\]/g, '')    // Remove links
      .replace(/\n+/g, '. ')      // Replace newlines with pauses
      .trim()
      .substring(0, 1200); // Safety limit

    if (cleanSpeech.length < 5) return null;

    const response = await withRetry(() => aiInstance.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: cleanSpeech }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
        },
      },
    }));

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};
