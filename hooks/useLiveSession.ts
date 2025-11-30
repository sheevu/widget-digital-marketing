import { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ConnectionState, ChatMessage, SpeakerType } from '../types';
import { SYSTEM_INSTRUCTION, MODEL_NAME, VOICE_NAME } from '../constants';
import { createBlob, decode, decodeAudioData } from '../utils/audioUtils';

export const useLiveSession = () => {
  const [status, setStatus] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [volume, setVolume] = useState<number>(0);
  const [isMuted, setIsMuted] = useState(false);

  // References to keep track of audio context and session without re-renders
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Buffer to hold streaming transcription text
  const currentInputTransRef = useRef<string>('');
  const currentOutputTransRef = useRef<string>('');

  const connect = useCallback(async () => {
    if (!process.env.API_KEY) {
      console.error("API Key not found");
      setStatus(ConnectionState.ERROR);
      return;
    }

    try {
      setStatus(ConnectionState.CONNECTING);
      
      // Initialize Audio Contexts
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      inputAudioContextRef.current = new AudioContextClass({ sampleRate: 16000 });
      outputAudioContextRef.current = new AudioContextClass({ sampleRate: 24000 });

      // Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      // Start the session
      sessionPromiseRef.current = ai.live.connect({
        model: MODEL_NAME,
        callbacks: {
          onopen: () => {
            setStatus(ConnectionState.CONNECTED);
            
            // Setup Input Streaming
            if (!inputAudioContextRef.current || !streamRef.current) return;
            
            const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
            const processor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
               if (isMuted) return; // Don't send data if muted

               const inputData = e.inputBuffer.getChannelData(0);
               
               // Calculate volume for visualizer
               let sum = 0;
               for(let i=0; i<inputData.length; i++) {
                   sum += inputData[i] * inputData[i];
               }
               const rms = Math.sqrt(sum / inputData.length);
               setVolume(rms);

               const pcmBlob = createBlob(inputData);
               sessionPromiseRef.current?.then(session => {
                  session.sendRealtimeInput({ media: pcmBlob });
               });
            };

            source.connect(processor);
            processor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (!outputAudioContextRef.current) return;

            // Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
               const ctx = outputAudioContextRef.current;
               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
               
               const audioBuffer = await decodeAudioData(
                 decode(base64Audio),
                 ctx,
                 24000,
                 1
               );

               const source = ctx.createBufferSource();
               source.buffer = audioBuffer;
               source.connect(ctx.destination);
               
               source.addEventListener('ended', () => {
                 sourcesRef.current.delete(source);
               });

               source.start(nextStartTimeRef.current);
               nextStartTimeRef.current += audioBuffer.duration;
               sourcesRef.current.add(source);
            }

            // Handle Interruption
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(src => {
                 try { src.stop(); } catch(e) {}
              });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              currentOutputTransRef.current = ''; // Clear partial text
            }

            // Handle Transcription (Streaming Text)
            const outTrans = message.serverContent?.outputTranscription;
            const inTrans = message.serverContent?.inputTranscription;

            if (outTrans?.text) {
                currentOutputTransRef.current += outTrans.text;
                updateOrAddMessage(SpeakerType.MODEL, currentOutputTransRef.current, false);
            }
            if (inTrans?.text) {
                currentInputTransRef.current += inTrans.text;
                updateOrAddMessage(SpeakerType.USER, currentInputTransRef.current, false);
            }

            // Handle Turn Complete (Finalize text)
            if (message.serverContent?.turnComplete) {
                if (currentInputTransRef.current) {
                    updateOrAddMessage(SpeakerType.USER, currentInputTransRef.current, true);
                    currentInputTransRef.current = '';
                }
                if (currentOutputTransRef.current) {
                    updateOrAddMessage(SpeakerType.MODEL, currentOutputTransRef.current, true);
                    currentOutputTransRef.current = '';
                }
            }
          },
          onclose: () => {
             setStatus(ConnectionState.DISCONNECTED);
          },
          onerror: (err) => {
             console.error("Session Error", err);
             setStatus(ConnectionState.ERROR);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } },
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          inputAudioTranscription: {}, 
          outputAudioTranscription: {},
          tools: [{ googleSearch: {} }] // Added Google Search for Voice
        },
      });

    } catch (error) {
      console.error("Connection failed", error);
      setStatus(ConnectionState.ERROR);
    }
  }, [isMuted]);

  const disconnect = useCallback(() => {
    // Stop all audio
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (inputAudioContextRef.current) {
        inputAudioContextRef.current.close();
    }
    if (outputAudioContextRef.current) {
        outputAudioContextRef.current.close();
    }
    
    sessionPromiseRef.current = null;
    
    setStatus(ConnectionState.DISCONNECTED);
    setVolume(0);
  }, []);

  const updateOrAddMessage = (role: SpeakerType, text: string, isFinal: boolean) => {
      setMessages(prev => {
          const lastMsg = prev[prev.length - 1];
          // If the last message is from the same role and not final, update it
          if (lastMsg && lastMsg.role === role && !lastMsg.isFinal) {
              const updated = { ...lastMsg, text, isFinal };
              return [...prev.slice(0, -1), updated];
          }
          // Otherwise add new message (if text is not empty)
          if (text.trim()) {
            return [...prev, {
                id: Date.now().toString(),
                role,
                text,
                isFinal,
                timestamp: new Date()
            }];
          }
          return prev;
      });
  };

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  return {
    status,
    messages,
    setMessages, // Exported setter
    connect,
    disconnect,
    volume,
    isMuted,
    toggleMute
  };
};