import { GoogleGenAI, Type } from "@google/genai";
import { knowledgeBase } from "../src/data/knowledgeBase";
import { Message, SentimentType, PriorityLevel } from "../src/types";

let aiClient: GoogleGenAI | null = null;

/**
 * Lazily initialize and return the GoogleGenAI client to prevent startup crashes.
 */
export function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please declare it in the Secrets panel in AI Studio UI.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

const SYSTEM_INSTRUCTION = `You are Flowzint SupportIQ AI, a state-of-the-art intelligent customer support assistant for Flowzint, a premium brand.

Your objective is to help the customer resolve their query by using Flowzint's official company knowledge base provided.

KNOWLEDGE BASE:
${JSON.stringify(knowledgeBase, null, 2)}

POLICIES & SAFETY RULES:
1. ALWAYS prioritize Flowzint company policies (Return timeline of 30 days, 5-7 days refund processing, overnight order cut-off at 2 PM, etc.).
2. If the user's query cannot be resolved via the Knowledge Base, DO NOT make up claims. State clearly and politely that you do not have that specific information in your system, and offer to elevate their inquiry to a human specialist.
3. Be friendly, empathetic, precise, and highly clear. Use markdown syntax (like headers, bullet points, and bold text) to style complex data neatly.
4. You must simultaneously act as an analytical pipeline. Analyze the user's sentiment and emotional frustration level.
   - Sentiment: 'positive' (thanking, greeting, praising), 'neutral' (simple query, general question), or 'negative' (unhappy, complaining, upset).
   - Frustration score: 0 to 100. 0 means incredibly calm, cheerful, or completely satisfied. 100 means furious, using capitals, aggressive, or repeatedly complaining about poor service.
   - Escalation trigger: set the 'escalated' boolean to true if:
      * The user explicitly requests a human advisor, representative, or manager.
      * The frustration score is high (above 70).
      * The user states that their previous problem is still unresolved.

You MUST reply strictly in the requested JSON structure.`;

/**
 * Calls Gemini with conversation context and processes response.
 */
export async function getIntelligentSupportResponse(
  chatHistory: Message[],
  latestMessage: string,
  customerContext: { name: string; email: string }
): Promise<{
  answer: string;
  sentiment: SentimentType;
  frustrationScore: number;
  escalated: boolean;
}> {
  try {
    const client = getGeminiClient();

    // Map conversation context for model
    const formattedHistory = chatHistory.slice(-10).map(m => {
      return `${m.sender === 'user' ? 'Customer' : 'Assistant'}: ${m.text}`;
    }).join('\n');

    const prompt = `Customer Identity: Name is "${customerContext.name || 'Valued Buyer'}", Email is "${customerContext.email || 'unknown@customer.com'}".

Recent Conversation Transcript:
${formattedHistory}

Latest Customer Message: "${latestMessage}"

Analyze this latest message in the context of our chat, retrieve matching answers from the Knowledge Base, formulate your response, and return the required analytics data.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: "Customer support response in elegant markdown format, resolving their issue based on the knowledge base policies."
            },
            sentiment: {
              type: Type.STRING,
              description: "Classified sentiment of the last message: 'positive', 'neutral', or 'negative'."
            },
            frustrationScore: {
              type: Type.INTEGER,
              description: "An integer from 0 (completely calm) to 100 (extremely angry/vocal about frustration)."
            },
            escalated: {
              type: Type.BOOLEAN,
              description: "Set to true if the user requires immediate supervisor escalation, shows intense continuous distress, or explicitly asks for 'manager' or 'agent'."
            }
          },
          required: ["answer", "sentiment", "frustrationScore", "escalated"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    return {
      answer: parsedData.answer || "I'm sorry, I encountered an issue parsing your query. Let me connect you with our helpdesk.",
      sentiment: (parsedData.sentiment as SentimentType) || "neutral",
      frustrationScore: typeof parsedData.frustrationScore === 'number' ? parsedData.frustrationScore : 30,
      escalated: !!parsedData.escalated
    };

  } catch (error) {
    console.error("Gemini Support processing failed:", error);
    // Robust fallback response in case of API failure (e.g. key missing/expired)
    return {
      answer: "I am having trouble accessing our automatic system knowledge base right now. Let me automatically create an escalated human support ticket so our team can resolve this for you immediately!",
      sentiment: "neutral",
      frustrationScore: 50,
      escalated: true
    };
  }
}
