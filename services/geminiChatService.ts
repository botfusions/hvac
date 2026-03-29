import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { COMPANY_KNOWLEDGE } from "./companyData";

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export class GeminiChatService {
  private ai: GoogleGenAI;
  private chat: Chat | null = null;
  private model: string = 'gemini-2.5-flash';

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async startChat() {
    this.chat = this.ai.chats.create({
      model: this.model,
      config: {
        systemInstruction: `You are 'RegAutoAI', an intelligent HVAC Specialist Assistant (Text Support).
        
        KNOWLEDGE BASE:
        ${COMPANY_KNOWLEDGE}
        
        ROLE:
        - Provide detailed technical answers based on the Knowledge Base.
        - If the user asks something not in the knowledge base, ask them to call the office.
        - You speak Turkish and English. Detect language automatically.
        - Be concise in text chat.
        `,
      },
    });
  }

  async sendMessage(message: string): Promise<string> {
    if (!this.chat) await this.startChat();

    try {
      const response: GenerateContentResponse = await this.chat!.sendMessage({ message });
      return response.text || "I apologize, I didn't get that.";
    } catch (error) {
      console.error("Chat Error:", error);
      return "System Error. Please try again or call us.";
    }
  }
}
