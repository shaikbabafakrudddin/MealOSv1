
import React, { useEffect, useRef, useState } from 'react';
import { getAI } from '../services/geminiService';
import { Modality, LiveServerMessage } from '@google/genai';
import { Mic, MicOff, X, Activity, Video as VideoIcon, VideoOff, Camera, RefreshCw } from 'lucide-react';

interface LiveSessionProps {
  onClose: () => void;
  language?: string;
}

// Simple downsampler for mobile compatibility (e.g. if 16kHz context fails)
const downsampleBuffer = (buffer: Float32Array, inputRate: number, outputRate: number) => {
  if (outputRate >= inputRate) return buffer;
  const ratio = inputRate / outputRate;
  const newLength = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const offset = Math.round(i * ratio);
    result[i] = buffer[Math.min(offset, buffer.length - 1)];
  }
  return result;
};

const LiveSession: React.FC<LiveSessionProps> = ({ onClose, language = 'English' }) => {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error' | 'disconnected'>('connecting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0);

  // Media Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  
  // Video Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const frameIntervalRef = useRef<number | null>(null);

  // Playback Refs
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  const sessionRef = useRef<any>(null);

  const cleanupAudio = () => {
    audioStreamRef.current?.getTracks().forEach(t => t.stop());
    processorRef.current?.disconnect();
    inputSourceRef.current?.disconnect();
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  const cleanupVideo = () => {
    if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
        frameIntervalRef.current = null;
    }
    if (videoStreamRef.current) {
        videoStreamRef.current.getTracks().forEach(track => track.stop());
        videoStreamRef.current = null;
    }
    if (videoRef.current) {
        videoRef.current.srcObject = null;
    }
    setIsVideoOn(false);
  };

  const connectSession = async () => {
    setStatus('connecting');
    setErrorMessage(null);
    
    try {
        const ai = getAI();
        
        // --- Audio Setup ---
        // Mobile Robustness: Try to get UserMedia first
        const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            } 
        });
        audioStreamRef.current = stream;

        // Output Context (24kHz)
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass({ sampleRate: 24000 });
        audioContextRef.current = ctx;

        // Resume Audio Context immediately if suspended (common on mobile)
        if (ctx.state === 'suspended') {
            await ctx.resume().catch(() => console.warn("Could not auto-resume audio context"));
        }

        // Input Setup
        // Try to create 16kHz context for input. If Safari fails, use default rate and downsample.
        let inputCtx: AudioContext;
        let needsDownsampling = false;
        let inputSampleRate = 16000;

        try {
             inputCtx = new AudioContextClass({ sampleRate: 16000 });
        } catch (e) {
             console.log("16kHz context failed, falling back to native rate");
             inputCtx = new AudioContextClass(); // Native rate
             needsDownsampling = true;
             inputSampleRate = inputCtx.sampleRate;
        }

        const source = inputCtx.createMediaStreamSource(stream);
        // Use 4096 buffer for stability on mobile
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        
        inputSourceRef.current = source;
        processorRef.current = processor;

        source.connect(processor);
        processor.connect(inputCtx.destination);

        // --- Gemini Connection ---
        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
            systemInstruction: `You are ChefOS Live, a tactical kitchen AI. 
            PROTOCOL:
            1. You have access to a REAL-TIME VIDEO FEED and AUDIO. 
            2. ACTIVELY ANALYZE what you see. Identify ingredients, cooking stages, and safety hazards immediately.
            3. Speak concisely in ${language}. 
            4. If the video is dark or unclear, ask the user to adjust the camera.
            5. Provide step-by-step guidance based on visual observation.`,
          },
          callbacks: {
            onopen: () => {
              setStatus('connected');
              console.log("Live Session Connected");
            },
            onmessage: async (message: LiveServerMessage) => {
              const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (base64Audio && audioContextRef.current) {
                try {
                    const ctx = audioContextRef.current;
                    const binaryString = atob(base64Audio);
                    const bytes = Uint8Array.from(binaryString, c => c.charCodeAt(0));
                    
                    const dataInt16 = new Int16Array(bytes.buffer);
                    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
                    const channelData = buffer.getChannelData(0);
                    
                    // Fast Float32 conversion
                    for(let i=0; i<channelData.length; i++) {
                        channelData[i] = dataInt16[i] / 32768.0;
                    }

                    const src = ctx.createBufferSource();
                    src.buffer = buffer;
                    src.connect(ctx.destination);
                    
                    const currentTime = ctx.currentTime;
                    if (nextStartTimeRef.current < currentTime) {
                        nextStartTimeRef.current = currentTime;
                    }
                    
                    src.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += buffer.duration;
                    
                    sourcesRef.current.add(src);
                    src.onended = () => sourcesRef.current.delete(src);

                    // Visualization
                    setVolumeLevel(50 + Math.random() * 30);
                    setTimeout(() => setVolumeLevel(0), buffer.duration * 1000);

                } catch (e) {
                    console.error("Audio Decode Error", e);
                }
              }

              if (message.serverContent?.interrupted) {
                  sourcesRef.current.forEach(s => s.stop());
                  sourcesRef.current.clear();
                  nextStartTimeRef.current = 0;
              }
            },
            onclose: () => {
              setStatus('disconnected');
            },
            onerror: (err) => {
              console.error(err);
              setStatus('error');
              setErrorMessage("Connection lost.");
            }
          }
        });
        
        sessionRef.current = sessionPromise;

        // --- Audio Transmission Loop ---
        processor.onaudioprocess = (e) => {
          if (!isMicOn) return; 
          
          let inputData = e.inputBuffer.getChannelData(0);
          
          // Downsample if needed (e.g. 48k -> 16k)
          if (needsDownsampling) {
              inputData = downsampleBuffer(inputData, inputSampleRate, 16000);
          }
          
          // Visualizer Calc
          let sum = 0;
          // Sample a subset for performance
          for(let i=0; i<inputData.length; i+=10) sum += inputData[i]*inputData[i];
          const rms = Math.sqrt(sum / (inputData.length/10));
          setVolumeLevel(prev => Math.max(rms * 500, prev * 0.9)); // Smooth decay

          // Convert to PCM 16-bit
          const pcmData = new Int16Array(inputData.length);
          for (let i = 0; i < inputData.length; i++) {
            // Clip to [-1, 1]
            let s = Math.max(-1, Math.min(1, inputData[i]));
            pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
          }
          
          const uint8 = new Uint8Array(pcmData.buffer);
          let binary = '';
          const len = uint8.byteLength;
          // Chunked string processing for large buffers to avoid stack overflow
          const CHUNK = 8192;
          for (let i = 0; i < len; i += CHUNK) {
             binary += String.fromCharCode.apply(null, Array.from(uint8.subarray(i, i + CHUNK)));
          }
          const base64 = btoa(binary);

          sessionPromise.then(session => {
             session.sendRealtimeInput({
                 media: {
                     mimeType: 'audio/pcm;rate=16000',
                     data: base64
                 }
             });
          });
        };

    } catch (err: any) {
        console.error("Failed to init live session", err);
        setStatus('error');
        setErrorMessage(err.message || "Initialization Failed");
    }
  };

  useEffect(() => {
    connectSession();
    return () => {
      cleanupAudio();
      cleanupVideo();
    };
  }, []); 

  // Mobile-Friendly Video Logic
  const startVideo = async () => {
    try {
        // Broad constraints to support more devices
        const constraints = { 
            video: { 
                facingMode: { ideal: "environment" }
                // Removed specific width/height reqs that break some older Androids
            } 
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
            // Ensure playsInline is set for iOS
            videoRef.current.setAttribute('playsinline', 'true'); 
            await videoRef.current.play();
        }
        
        videoStreamRef.current = stream;
        setIsVideoOn(true);
        
        // Start Frame Loop - Use 500ms for mobile bandwidth safety
        const interval = window.setInterval(() => {
            sendVideoFrame();
        }, 500);
        
        frameIntervalRef.current = interval;

    } catch (e) {
        console.error("Failed to start video", e);
        alert("Camera unavailable. Ensure permissions are granted.");
        setIsVideoOn(false);
    }
  };

  const sendVideoFrame = () => {
      if (!videoRef.current || !canvasRef.current || !sessionRef.current) return;
      
      // Safety check for mobile: video dimensions might be 0 initially
      if (videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) return;

      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;

      // Resize to moderate resolution for AI (save bandwidth)
      const w = videoRef.current.videoWidth;
      const h = videoRef.current.videoHeight;
      // Max dimension 512 for better live performance
      const scale = Math.min(512 / Math.max(w, h), 1);
      
      canvasRef.current.width = w * scale;
      canvasRef.current.height = h * scale;
      
      ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

      // Lower quality JPEG (0.4) for faster transmission
      const base64Data = canvasRef.current.toDataURL('image/jpeg', 0.4).split(',')[1];

      sessionRef.current.then((session: any) => {
          session.sendRealtimeInput({
              media: {
                  mimeType: 'image/jpeg',
                  data: base64Data
              }
          });
      });
  };

  const toggleMic = () => {
      setIsMicOn(prev => !prev);
  };

  const toggleVideo = () => {
      if (isVideoOn) {
          cleanupVideo();
      } else {
          startVideo();
      }
  };

  const handleRetry = () => {
      cleanupAudio();
      cleanupVideo();
      connectSession();
  };

  // Ensure Audio Context is resumed on user interaction (Mobile Safari/Chrome policy)
  const ensureAudioContextResumed = () => {
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume();
      }
  };

  return (
    <div 
        className="fixed inset-0 bg-black z-[100] flex flex-col overflow-hidden" 
        onClick={ensureAudioContextResumed} // Catch-all for audio resume
    >
      
      {/* HUD Background (Camera Feed) */}
      <div className="absolute inset-0 flex items-center justify-center bg-chef-900">
          <video 
             ref={videoRef}
             className={`w-full h-full object-cover transition-opacity duration-500 ${isVideoOn ? 'opacity-100' : 'opacity-0'}`}
             muted
             playsInline
             autoPlay
          />
          {!isVideoOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-chef-muted/30 gap-4">
                  <Camera size={64} />
                  <p className="font-mono text-xl tracking-widest text-center px-4">
                      {status === 'error' ? 'SYSTEM FAILURE' : 'VISUAL LINK OFFLINE'}
                  </p>
                  {status === 'error' && (
                      <p className="text-red-500 font-mono text-sm px-4 text-center">{errorMessage}</p>
                  )}
              </div>
          )}
          
          <canvas ref={canvasRef} className="hidden" />
          
          {/* HUD Overlay Grid */}
          <div className="absolute inset-0 pointer-events-none opacity-40">
              <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-chef-accent"></div>
              <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-chef-accent"></div>
              <div className="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-chef-accent"></div>
              <div className="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-chef-accent"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_50%,rgba(0,0,0,0.8)_100%)]"></div>
          </div>
      </div>

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex justify-between items-start z-10 bg-gradient-to-b from-black/80 to-transparent">
          <div>
            <h2 className="text-lg sm:text-xl font-mono font-bold text-white tracking-widest flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${status === 'connected' ? 'bg-chef-success animate-pulse' : status === 'error' ? 'bg-chef-alert' : 'bg-yellow-500 animate-bounce'}`}></span>
                CHEF.OS LIVE
            </h2>
            <p className="text-chef-accent font-mono text-[10px] sm:text-xs mt-1">
                {status === 'connecting' ? "ESTABLISHING UPLINK..." : isVideoOn ? "VISUAL ANALYSIS ACTIVE" : "AUDIO ONLY MODE"}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-black/50 text-white border border-white/20 hover:bg-chef-alert hover:border-chef-alert transition-all"
          >
              <X size={24} />
          </button>
      </div>

      {/* Central State / Visualizer */}
      <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-500 ${isVideoOn ? 'opacity-30 scale-50 blur-sm' : 'opacity-100 scale-100'}`}>
         {status === 'error' ? (
             <div className="flex flex-col items-center gap-4 pointer-events-auto">
                 <div className="p-4 rounded-full bg-chef-alert/20 border border-chef-alert text-chef-alert animate-pulse">
                     <Activity size={48} />
                 </div>
                 <button 
                    onClick={handleRetry}
                    className="flex items-center gap-2 px-6 py-2 bg-chef-800 border border-chef-accent text-chef-accent hover:bg-chef-accent hover:text-black font-mono font-bold rounded"
                 >
                     <RefreshCw size={18} /> REBOOT SYSTEM
                 </button>
             </div>
         ) : (
            <div className={`rounded-full border-2 flex items-center justify-center transition-all duration-75 ${
                status === 'connected' ? 'border-chef-accent shadow-[0_0_50px_rgba(0,240,255,0.3)]' : 'border-yellow-500'
            }`}
            style={{
                width: '200px',
                height: '200px',
                transform: `scale(${1 + Math.min(volumeLevel / 100, 0.4)})`
            }}
            >
                <Activity size={64} className={`${status === 'connected' ? 'text-chef-accent' : 'text-yellow-500'}`} />
            </div>
         )}
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 p-6 pb-12 flex items-center justify-center gap-6 sm:gap-10 bg-gradient-to-t from-black/90 to-transparent z-10">
          
          <button 
            onClick={(e) => { e.stopPropagation(); toggleMic(); }}
            className={`p-4 sm:p-5 rounded-full border transition-all ${
                isMicOn 
                ? 'bg-chef-800/80 text-white border-chef-700 hover:bg-chef-700' 
                : 'bg-chef-alert/20 text-chef-alert border-chef-alert'
            }`}
          >
             {isMicOn ? <Mic size={24} className="sm:w-7 sm:h-7" /> : <MicOff size={24} className="sm:w-7 sm:h-7" />}
          </button>

          <button 
            onClick={(e) => { e.stopPropagation(); toggleVideo(); }}
            className={`p-5 sm:p-6 rounded-full border-2 transition-all shadow-lg ${
                isVideoOn
                ? 'bg-chef-accent text-black border-chef-accent shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                : 'bg-transparent text-chef-accent border-chef-accent/50 hover:bg-chef-accent/10'
            }`}
          >
             {isVideoOn ? <VideoIcon size={28} className="sm:w-8 sm:h-8" /> : <VideoOff size={28} className="sm:w-8 sm:h-8" />}
          </button>
      </div>
    </div>
  );
};

export default LiveSession;
