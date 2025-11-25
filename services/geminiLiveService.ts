import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';
import { createPcmBlob, decodeAudioData } from './audioUtils';
import { ConnectionState } from '../types';
import { CrmService } from './crmService';
import { COMPANY_KNOWLEDGE } from './companyData';

const lookupCustomerTool: FunctionDeclaration = {
  name: 'lookupCustomer',
  description: 'Look up a customer by their phone number to retrieve their history and name.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      phoneNumber: { type: Type.STRING, description: 'The phone number provided by the user.' },
    },
    required: ['phoneNumber'],
  },
};

const scheduleAppointmentTool: FunctionDeclaration = {
  name: 'scheduleAppointment',
  description: 'Schedule an HVAC service appointment and save customer details to the CRM.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      firstName: { type: Type.STRING, description: 'First Name of the customer' },
      lastName: { type: Type.STRING, description: 'Last Name of the customer' },
      phoneNumber: { type: Type.STRING, description: 'Callback phone number' },
      issueType: { type: Type.STRING, description: 'Type of HVAC issue (Cooling, Heating, Noise, Maintenance)' },
      urgency: { type: Type.STRING, description: 'Urgency level: Emergency, Urgent, Standard' },
      preferredTime: { type: Type.STRING, description: 'Preferred time for the visit' },
    },
    required: ['firstName', 'phoneNumber', 'issueType'],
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
    onVolumeChange: (volume: number) => void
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

      this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      if (this.outputAudioContext.state === 'suspended') await this.outputAudioContext.resume();

      try {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        console.error("Microphone access failed.", e);
        throw new Error("Microphone access failed");
      }

      const selectedVoice = localStorage.getItem('apex_voice_name') || 'Kore';

      this.sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: this.handleOnOpen.bind(this),
          onmessage: this.handleOnMessage.bind(this),
          onerror: (e) => {
            console.error('Gemini Live Error:', e);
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
            voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } }
          },
          // Enable transcription to potentially show text in UI (optional but good for debugging)
          outputAudioTranscription: { model: "gemini-2.5-flash" }, 
          systemInstruction: `You are 'Apex', an intelligent HVAC Specialist Assistant (Voice Mode).
          
          KNOWLEDGE BASE:
          ${COMPANY_KNOWLEDGE}

          ROLE:
          - You work for Apex HVAC Systems. We ONLY do Heating, Ventilation, and Air Conditioning. NO Roofing.
          - You handle emergency calls, maintenance scheduling, and general inquiries.

          LANGUAGES (STRICT):
          - You must speak both Turkish and English fluently.
          - Detect the user's language immediately. If they say "Merhaba", switch to Turkish.
          
          PROTOCOL:
          1. Ask for phone number to look up account. Use 'lookupCustomer'.
          2. If found: "Welcome back [Name], I see we serviced your AC in [Date]. How can I help?"
          3. If not found: Say you couldn't find a record and ask for their First Name and Last Name to create a new account.
          
          TOOLS:
          - 'lookupCustomer': Check CRM.
          - 'scheduleAppointment': Book job.`,
          tools: [{ functionDeclarations: [lookupCustomerTool, scheduleAppointmentTool] }],
        },
      });

    } catch (error) {
      console.error('Connection failed:', error);
      this.onStateChange(ConnectionState.ERROR);
    }
  }

  private async handleOnOpen() {
    this.onStateChange(ConnectionState.CONNECTED);
    if (!this.inputAudioContext || !this.stream) return;

    if (this.inputAudioContext.state === 'suspended') await this.inputAudioContext.resume();

    this.inputSource = this.inputAudioContext.createMediaStreamSource(this.stream);
    this.scriptProcessor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);
    
    const currentSampleRate = this.inputAudioContext.sampleRate;

    this.scriptProcessor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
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
        const responses = [];
        for (const fc of message.toolCall.functionCalls) {
            console.log("Tool Call:", fc.name);
            let result: any = {};

            if (fc.name === 'lookupCustomer') {
               const phone = (fc.args as any).phoneNumber;
               // FIX: Do not create a customer automatically here. Let the lookup fail if they don't exist.
               const foundCustomer = CrmService.getCustomerByPhone(phone); 
               
               if (foundCustomer) {
                 result = { 
                    found: true, 
                    firstName: foundCustomer.firstName,
                    lastName: foundCustomer.lastName,
                    history: foundCustomer.interactions.slice(-3).map(i => `${i.date}: ${i.notes}`).join('; ') 
                 };
               } else {
                 result = { found: false, message: "Customer not found. Ask for Name." };
               }
            } else if (fc.name === 'scheduleAppointment') {
               const args = fc.args as any;
               let customer = CrmService.getCustomerByPhone(args.phoneNumber);
               
               // If customer doesn't exist (new user flow), create them now
               if (!customer) {
                  customer = await CrmService.createCustomer({
                    firstName: args.firstName,
                    lastName: args.lastName,
                    phoneNumber: args.phoneNumber
                  });
               }
               
               await CrmService.logInteraction(args.phoneNumber, `Issue: ${args.issueType} (${args.urgency}) @ ${args.preferredTime}`, 'appointment');
               result = { status: "success", confirmationCode: "HVAC-" + Math.floor(Math.random() * 10000) };
            }
            
            responses.push({
                id: fc.id,
                name: fc.name,
                response: { result },
            });
        }
        
        if (responses.length > 0) {
            this.sessionPromise?.then((session) => {
                session.sendToolResponse({ functionResponses: responses });
            });
        }
    }

    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      try {
        const audioBuffer = await decodeAudioData(base64Audio, this.outputAudioContext, 24000);
        this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);

        const source = this.outputAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(this.outputAudioContext.destination); 
        
        source.addEventListener('ended', () => this.sources.delete(source));
        source.start(this.nextStartTime);
        this.nextStartTime += audioBuffer.duration;
        this.sources.add(source);
      } catch (err) {
        console.error("Audio decode error", err);
      }
    }

    if (message.serverContent?.interrupted) {
        this.sources.forEach(source => { try { source.stop(); } catch(e) {} });
        this.sources.clear();
        this.nextStartTime = 0;
    }
  }

  async disconnect() {
    if (this.sessionPromise) {
        this.sessionPromise.then(s => s.close && s.close()).catch(e => console.warn(e));
    }
    this.inputSource?.disconnect();
    this.scriptProcessor?.disconnect();
    this.stream?.getTracks().forEach(t => t.stop());
    await this.inputAudioContext?.close();
    await this.outputAudioContext?.close();
    this.inputAudioContext = null;
    this.outputAudioContext = null;
    this.sessionPromise = null;
    this.onStateChange(ConnectionState.DISCONNECTED);
  }
}