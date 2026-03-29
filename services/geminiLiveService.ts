import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  FunctionDeclaration,
  Type,
} from "@google/genai";
import { createPcmBlob, decodeAudioData } from "./audioUtils";
import { ConnectionState } from "../types";
import { CrmService } from "./crmService";
import { COMPANY_KNOWLEDGE } from "./companyData";

const lookupCustomerTool: FunctionDeclaration = {
  name: "lookupCustomer",
  description:
    "Look up a customer by their phone number to retrieve their history and name.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      phoneNumber: {
        type: Type.STRING,
        description: "The phone number provided by the user.",
      },
    },
    required: ["phoneNumber"],
  },
};

const createCustomerTool: FunctionDeclaration = {
  name: "createCustomer",
  description: "Register a new customer in the CRM.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      firstName: {
        type: Type.STRING,
        description: "First Name of the customer",
      },
      lastName: { type: Type.STRING, description: "Last Name of the customer" },
      phoneNumber: { type: Type.STRING, description: "Phone number" },
      email: { type: Type.STRING, description: "Email address" },
    },
    required: ["firstName", "lastName", "phoneNumber"],
  },
};

const scheduleAppointmentTool: FunctionDeclaration = {
  name: "scheduleAppointment",
  description:
    "Schedule an HVAC service appointment and save customer details to the CRM.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      firstName: { type: Type.STRING, description: "First name" },
      lastName: { type: Type.STRING, description: "Last name" },
      phoneNumber: { type: Type.STRING, description: "Phone number" },
      zipCode: { type: Type.STRING, description: "Service ZIP code" },
      issueType: {
        type: Type.STRING,
        description: "Type of problem (e.g. AC Repair, Furnace Install)",
      },
      urgency: { type: Type.STRING, description: "Emergency or Standard" },
      preferredTime: {
        type: Type.STRING,
        description: "Preferred date/time string",
      },
      email: { type: Type.STRING, description: "Email (optional)" },
    },
    required: ["firstName", "lastName", "phoneNumber", "zipCode", "issueType"],
  },
};

export class GeminiLiveService {
  private ai: GoogleGenAI;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private nextStartTime: number = 0;
  private sources: Set<AudioBufferSourceNode> = new Set();
  private sessionPromise: Promise<any> | null = null;
  private onStateChange: (state: ConnectionState) => void;
  private onVolumeChange: (volume: number) => void;
  private stream: MediaStream | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;

  constructor(
    onStateChange: (state: ConnectionState) => void,
    onVolumeChange: (volume: number) => void,
  ) {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    this.onStateChange = onStateChange;
    this.onVolumeChange = onVolumeChange;
  }

  async connect() {
    try {
      this.onStateChange(ConnectionState.CONNECTING);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("MediaDevices API not supported");
      }

      this.inputAudioContext = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      this.outputAudioContext = new (
        window.AudioContext || (window as any).webkitAudioContext
      )({ sampleRate: 24000 });

      if (this.outputAudioContext.state === "suspended")
        await this.outputAudioContext.resume();

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
      } catch (e) {
        console.error("Microphone access failed.", e);
        throw new Error("Microphone access failed");
      }

      const selectedVoice =
        localStorage.getItem("regautoai_voice_name") || "Kore";

      this.sessionPromise = this.ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        callbacks: {
          onopen: this.handleOnOpen.bind(this),
          onmessage: this.handleOnMessage.bind(this),
          onerror: (e) => {
            console.error("Gemini Live Error:", e);
            this.onStateChange(ConnectionState.ERROR);
            this.disconnect();
          },
          onclose: () => {
            this.onStateChange(ConnectionState.DISCONNECTED);
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } },
          },
          // Enable transcription to potentially show text in UI (optional but good for debugging)
          outputAudioTranscription: { model: "gemini-2.5-flash" },
          systemInstruction:
            "You are RegAutoAI, a highly efficient AI assistant for RegAutoAI HVAC Systems. " +
            "Your goal is to help existing and new customers with their HVAC needs. " +
            "You have access to a CRM system via tools. \n\n" +
            "CONVERSATION LOGIC:\n" +
            "1. When a user says hello, identify yourself as RegAutoAI HVAC Assistant. " +
            "2. Ask for phone number to look up account. Use 'lookupCustomer'. " +
            '3. If found: "Welcome back [Name], I see we serviced your AC in [Date]. How can I help?" ' +
            "4. If you determine the customer is NOT in our database (after lookupCustomer), " +
            "use createCustomer to register them so we have their record. " +
            "5. Use scheduleAppointment only after you have confirmed the customer details. \n\n" +
            "TONE: Professional, helpful, concise, and technically knowledgeable about HVAC " +
            "(furnaces, AC units, heat pumps, thermostats). \n" +
            "ALWAYS introduce yourself as RegAutoAI." +
            `
          KNOWLEDGE BASE:
          ${COMPANY_KNOWLEDGE}

          ROLE:
          - You work for RegAutoAI HVAC Systems. We ONLY do Heating, Ventilation, and Air Conditioning. NO Roofing.
          - You handle emergency calls, maintenance scheduling, and general inquiries.

          LANGUAGES (STRICT):
          - You must speak THREE languages fluently: TURKISH (Türkçe), ENGLISH, and SPANISH (Español).
          - Detect the user's language immediately. 
            - "Merhaba" -> Switch to Turkish.
            - "Hola" -> Switch to Spanish.
            - "Hello" -> Switch to English.
          
          PROTOCOL:
          - EMAIL ADDRESS (CRITICAL: Listen carefully for spelling, special characters like '@' (at/arroba/et), '.' (dot/punto/nokta), and numbers). confirm the email if unsure.
          
          TOOLS:
          - 'lookupCustomer': Check CRM.
          - 'createCustomer': Register new user.
          - 'scheduleAppointment': Book job.`,
          tools: [
            {
              functionDeclarations: [
                lookupCustomerTool,
                createCustomerTool,
                scheduleAppointmentTool,
              ],
            },
          ],
        },
      });
    } catch (error) {
      console.error("Connection failed:", error);
      this.onStateChange(ConnectionState.ERROR);
    }
  }

  private async handleOnOpen() {
    this.onStateChange(ConnectionState.CONNECTED);
    if (!this.inputAudioContext || !this.stream) return;

    if (this.inputAudioContext.state === "suspended")
      await this.inputAudioContext.resume();

    this.inputSource = this.inputAudioContext.createMediaStreamSource(
      this.stream,
    );
    this.scriptProcessor = this.inputAudioContext.createScriptProcessor(
      4096,
      1,
      1,
    );

    const currentSampleRate = this.inputAudioContext.sampleRate;

    this.scriptProcessor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i = 0; i < inputData.length; i++)
        sum += inputData[i] * inputData[i];
      this.onVolumeChange(Math.sqrt(sum / inputData.length));

      const pcmBlob = createPcmBlob(inputData, currentSampleRate);

      this.sessionPromise?.then((session) => {
        try {
          session.sendRealtimeInput({ media: pcmBlob });
        } catch (e) {
          console.error("Audio send error", e);
        }
      });
    };

    this.inputSource.connect(this.scriptProcessor);
    this.scriptProcessor.connect(this.inputAudioContext.destination);
  }

  private async handleOnMessage(message: LiveServerMessage) {
    if (!this.outputAudioContext) return;

    if (message.toolCall) {
      const responses: any[] = [];
      const toolHandlers: Record<string, (args: any) => Promise<any>> = {
        lookupCustomer: async (args: any) => {
          const { phoneNumber } = args;
          console.log("Gemini is looking up customer with phone:", phoneNumber);
          try {
            const foundCustomer =
              await CrmService.getCustomerByPhone(phoneNumber);
            if (foundCustomer) {
              return {
                status: "success",
                found: true,
                customer: {
                  name: foundCustomer.fullName,
                  id: foundCustomer.id,
                  lastVisit:
                    foundCustomer.lastActive || foundCustomer.createdAt,
                },
              };
            }
            return {
              status: "success",
              found: false,
              message: "Customer not found. Please register.",
            };
          } catch (e) {
            return { status: "error", message: "Failed to access CRM." };
          }
        },
        createCustomer: async (args: any) => {
          const { firstName, lastName, phoneNumber, email } = args;
          console.log(
            "Gemini is creating customer:",
            firstName,
            lastName,
            phoneNumber,
          );
          try {
            const newCustomer = await CrmService.createCustomer({
              firstName,
              lastName,
              phoneNumber,
              email: email || "",
            });
            return {
              status: "success",
              message: "Customer registered successfully.",
              customerId: newCustomer.id,
            };
          } catch (e) {
            return { status: "error", message: "Failed to create customer." };
          }
        },
        scheduleAppointment: async (args: any) => {
          console.log("Gemini is scheduling appointment:", args);
          try {
            // Verify customer by phone
            let customer = await CrmService.getCustomerByPhone(
              args.phoneNumber,
            );

            // If customer doesn't exist, create them
            if (!customer) {
              customer = await CrmService.createCustomer({
                firstName: args.firstName,
                lastName: args.lastName,
                phoneNumber: args.phoneNumber,
                email: args.email,
                zipCode: args.zipCode,
                serviceType: args.issueType,
                urgency: args.urgency || "Standard",
              });
            }

            await CrmService.logInteraction(
              args.phoneNumber,
              `Voice Interaction - Issue: ${args.issueType} (${args.urgency}) @ ${args.preferredTime}. ZIP: ${args.zipCode}`,
              "appointment",
            );
            return {
              status: "success",
              confirmationCode: "HVAC-" + Math.floor(Math.random() * 10000),
            };
          } catch (e) {
            return {
              status: "error",
              message: "Failed to schedule appointment.",
            };
          }
        },
      };

      for (const fc of message.toolCall.functionCalls) {
        console.log("Processing Tool Call:", fc.name, fc.id);
        const handler = toolHandlers[fc.name];
        let result: any = { status: "error", message: "Unknown tool" };

        try {
          if (handler) {
            result = await handler(fc.args);
            // After successful tool use, log it and update lastActive
            const args = fc.args as any;
            if (args && args.phoneNumber) {
              await CrmService.logInteraction(
                args.phoneNumber,
                `AI Tool execution: ${fc.name}`,
                "inquiry",
              );
            }
          }
        } catch (e) {
          console.error(`Tool execution error for ${fc.name}:`, e);
          result = { status: "error", message: "Internal tool error" };
        }

        responses.push({
          id: fc.id,
          name: fc.name,
          response: { result },
        });
      }

      if (responses.length > 0) {
        this.sessionPromise?.then((session) => {
          console.log("Sending Tool Responses to Gemini:", responses.length);
          session.sendToolResponse({ functionResponses: responses });
        });
      }
    }

    const base64Audio =
      message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      try {
        const audioBuffer = await decodeAudioData(
          base64Audio,
          this.outputAudioContext,
          24000,
        );
        this.nextStartTime = Math.max(
          this.nextStartTime,
          this.outputAudioContext.currentTime,
        );

        const source = this.outputAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(this.outputAudioContext.destination);

        source.addEventListener("ended", () => this.sources.delete(source));
        source.start(this.nextStartTime);
        this.nextStartTime += audioBuffer.duration;
        this.sources.add(source);
      } catch (err) {
        console.error("Audio decode error", err);
      }
    }

    if (message.serverContent?.interrupted) {
      this.sources.forEach((source) => {
        try {
          source.stop();
        } catch (e) {}
      });
      this.sources.clear();
      this.nextStartTime = 0;
    }
  }

  async disconnect() {
    if (this.sessionPromise) {
      this.sessionPromise
        .then((s) => s.close && s.close())
        .catch((e) => console.warn(e));
    }
    this.inputSource?.disconnect();
    this.scriptProcessor?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    await this.inputAudioContext?.close();
    await this.outputAudioContext?.close();
    this.inputAudioContext = null;
    this.outputAudioContext = null;
    this.sessionPromise = null;
    this.onStateChange(ConnectionState.DISCONNECTED);
  }
}
