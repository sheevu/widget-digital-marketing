export enum SpeakerType {
  USER = 'user',
  MODEL = 'model',
}

export interface ChatMessage {
  id: string;
  role: SpeakerType;
  text: string;
  isFinal: boolean;
  timestamp: Date;
}

export interface LiveConfig {
  model: string;
  systemInstruction: string;
  voiceName: string;
}

export enum ConnectionState {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  ERROR = 'error',
}
