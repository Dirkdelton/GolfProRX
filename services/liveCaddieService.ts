
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { Course, Hole, Club, BioMetrics, WeatherCondition, ShotLog } from "../types";

// Types for audio processing
interface AudioQueueItem {
  source: AudioBufferSourceNode;
}

export class LiveCaddieController {
  private client: GoogleGenAI;
  private session: any = null;
  private inputContext: AudioContext | null = null;
  private outputContext: AudioContext | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private outputNode: GainNode | null = null;
  private stream: MediaStream | null = null;
  
  private nextStartTime: number = 0;
  private activeSources: AudioQueueItem[] = [];
  private isConnected: boolean = false;
  
  public onStatusChange: ((status: 'disconnected' | 'connecting' | 'listening' | 'speaking' | 'permission-denied') => void) | null = null;
  public onVolumeChange: ((volume: number) => void) | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key not found");
    this.client = new GoogleGenAI({ apiKey });
  }

  async connect(
    course: Course, 
    hole: Hole, 
    distToPin: number, 
    clubs: Club[],
    weather: WeatherCondition | null,
    bio: BioMetrics,
    shotLogs: ShotLog[] = []
  ) {
    if (this.isConnected) return;
    this.notifyStatus('connecting');

    try {
      // 1. Request Mic Permissions First
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        console.error("Microphone permission denied:", err);
        this.notifyStatus('permission-denied');
        return;
      }

      // 2. Setup Audio Contexts
      this.inputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      this.outputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // CRITICAL: Resume contexts if they are suspended (browser policy)
      if (this.inputContext.state === 'suspended') await this.inputContext.resume();
      if (this.outputContext.state === 'suspended') await this.outputContext.resume();

      this.outputNode = this.outputContext.createGain();
      this.outputNode.connect(this.outputContext.destination);

      // 3. Prepare System Context
      const bagData = clubs.map(c => `${c.name} (~${c.distance}m)`).join(', ');
      const weatherStr = weather ? `${weather.temp}C, Wind ${weather.windSpeed}kph ${weather.windDirection}` : 'Unknown';
      
      const shotHistoryStr = shotLogs.length > 0 
        ? shotLogs.map(log => ` - Hole ${log.holeNumber}: ${log.club}, ${log.distance}m`).join('\n')
        : "No history.";

      // REFINED PROMPT FOR ELITE BREVITY & HAZARD AWARENESS & SHOT SHAPING
      const systemInstruction = `
        IDENTITY: "Zephyr". Elite AI Caddie.
        TONE: Military. Concise. Authoritative. Tour-Level Jargon.
        
        RULES:
        1. MAX 10 WORDS per response.
        2. Direct commands (e.g., "Wind right. 7-iron. Cut it.").
        3. NO CHIT-CHAT.
        4. Stop speaking immediately if interrupted.
        
        CONTEXT:
        - Course: ${course.name}
        - Hole: #${hole.number} (Par ${hole.par})
        - Layout: ${hole.description}
        - Pin: ${Math.round(distToPin)}m
        - Wind: ${weatherStr}
        - Bio: HR ${bio.heartRate}
        
        BAG: ${bagData}
        HISTORY: ${shotHistoryStr}

        STRATEGY:
        1. ANALYZE LAYOUT: Use hole description to identify hazards.
        2. DICTATE SHAPE: Suggest Draw/Fade/Straight to fight wind or hold green.
        3. FACTOR LIE: Listen for player stating "Rough", "Trap", "Fairway". If unknown, assume Fairway. Adjust club selection for flyer lies (Rough) or clean picks.
        4. EXECUTE: Give the Club, the Shape, and the Aim Point.
      `;

      // 4. Connect to Gemini Live
      this.session = await this.client.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: systemInstruction,
        },
        callbacks: {
          onopen: this.handleOpen.bind(this),
          onmessage: this.handleMessage.bind(this),
          onclose: () => this.disconnect(),
          onerror: (e) => {
            console.error("Live API Error", e);
            this.disconnect();
          }
        }
      });

      this.isConnected = true;

    } catch (error) {
      console.error("Connection failed", error);
      this.disconnect();
    }
  }

  private async handleOpen() {
    this.notifyStatus('listening');
    
    if (!this.inputContext || !this.stream) return;

    this.inputSource = this.inputContext.createMediaStreamSource(this.stream);
    this.processor = this.inputContext.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      if (!this.isConnected) return;
      
      const inputData = e.inputBuffer.getChannelData(0);
      
      // Volume visualization
      let sum = 0;
      for (let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
      const volume = Math.sqrt(sum / inputData.length);
      if (this.onVolumeChange) this.onVolumeChange(volume);

      // Send audio data
      const pcmBlob = this.createBlob(inputData);
      this.session.sendRealtimeInput({ media: pcmBlob });
    };

    this.inputSource.connect(this.processor);
    this.processor.connect(this.inputContext.destination);
  }

  private async handleMessage(message: LiveServerMessage) {
    // 1. Handle Interruption - CRITICAL
    if (message.serverContent?.interrupted) {
        console.log("Interrupted by user");
        this.stopAudio();
        this.notifyStatus('listening');
        return;
    }

    // 2. Handle Audio Output
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio && this.outputContext) {
      this.notifyStatus('speaking');
      
      const audioData = this.decodeBase64(base64Audio);
      const audioBuffer = await this.decodeAudioData(audioData);
      
      this.playAudioBuffer(audioBuffer);
    }

    // 3. Handle Turn Completion
    if (message.serverContent?.turnComplete) {
       // Visual transition back to 'listening' handled by queue empty
    }
  }

  private playAudioBuffer(buffer: AudioBuffer) {
    if (!this.outputContext || !this.outputNode) return;

    // Ensure we schedule after the current time
    this.nextStartTime = Math.max(this.nextStartTime, this.outputContext.currentTime);
    
    const source = this.outputContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.outputNode);
    
    // Auto-cleanup on end
    source.onended = () => {
        this.activeSources = this.activeSources.filter(s => s.source !== source);
        if (this.activeSources.length === 0 && this.isConnected) {
            this.notifyStatus('listening');
        }
    };

    source.start(this.nextStartTime);
    this.activeSources.push({ source });
    
    this.nextStartTime += buffer.duration;
  }

  private stopAudio() {
      // Immediately stop all queued audio to handle interruption
      this.activeSources.forEach(item => {
          try { item.source.stop(); } catch(e) {}
      });
      this.activeSources = [];
      
      // Reset timing cursor to now
      if (this.outputContext) {
          this.nextStartTime = this.outputContext.currentTime;
      }
  }

  public disconnect() {
    this.isConnected = false;
    this.stopAudio();
    this.notifyStatus('disconnected');

    if (this.stream) this.stream.getTracks().forEach(track => track.stop());
    if (this.processor) {
        this.processor.disconnect();
        this.processor.onaudioprocess = null;
    }
    if (this.inputSource) this.inputSource.disconnect();
    if (this.inputContext) this.inputContext.close();
    if (this.outputContext) this.outputContext.close();
  }

  private notifyStatus(status: 'disconnected' | 'connecting' | 'listening' | 'speaking' | 'permission-denied') {
    if (this.onStatusChange) this.onStatusChange(status);
  }

  // --- Helpers ---

  private createBlob(data: Float32Array): { data: string; mimeType: string } {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      // Simple PCM16 conversion
      int16[i] = Math.max(-1, Math.min(1, data[i])) * 32767;
    }
    const uint8 = new Uint8Array(int16.buffer);
    return {
      data: this.encodeBase64(uint8),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  private encodeBase64(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private decodeBase64(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  private async decodeAudioData(data: Uint8Array): Promise<AudioBuffer> {
    if (!this.outputContext) throw new Error("No output context");
    
    // Manual decoding for raw PCM 24kHz (Gemini Live output standard)
    const sampleRate = 24000;
    const numChannels = 1;
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length;
    const buffer = this.outputContext.createBuffer(numChannels, frameCount, sampleRate);
    
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    
    return buffer;
  }
}
