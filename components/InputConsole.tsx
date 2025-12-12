
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Mic, Send, X, Video, Image as ImageIcon, ScanLine, Utensils, MicOff, Radio, PieChart, Book, ChefHat, Leaf, Brain, Sparkles, AlertTriangle } from 'lucide-react';
import { AgentThought } from '../types';

interface InputConsoleProps {
  onInputReady: (
    media: { type: 'image' | 'video' | 'audio'; dataUrl: string; mimeType: string }[],
    text: string,
    isNutritionMode: boolean
  ) => void;
  isProcessing: boolean;
  onOpenLive: () => void;
  onOpenStats: () => void;
  onOpenSaved: () => void;
  currentThought?: AgentThought | null;
}

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

const InputConsole: React.FC<InputConsoleProps> = ({ onInputReady, isProcessing, onOpenLive, onOpenStats, onOpenSaved, currentThought }) => {
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isNutritionMode, setIsNutritionMode] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<{ type: 'image' | 'video'; dataUrl: string; mimeType: string; preview: string }[]>([]);
  
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isRecordingRef = useRef(false);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-IN'; 

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        }
        if (finalTranscript) {
             setTextInput(prev => prev + (prev.length > 0 && !prev.endsWith(' ') ? ' ' : '') + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
             setIsRecording(false);
             isRecordingRef.current = false;
        }
      };
      
      recognitionRef.current.onend = () => {
         if (isRecordingRef.current) {
             try { recognitionRef.current.start(); } catch (e) {
                 setIsRecording(false);
                 isRecordingRef.current = false;
             }
         } else {
             setIsRecording(false);
         }
      };
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Voice input not supported in this browser.");
      return;
    }
    if (isRecording) {
      isRecordingRef.current = false;
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      isRecordingRef.current = true;
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const processFile = async (file: File): Promise<{ dataUrl: string; mimeType: string; preview: string }> => {
      return new Promise((resolve, reject) => {
          if (file.type.startsWith('video/')) {
              const reader = new FileReader();
              reader.onload = (e) => resolve({ 
                  dataUrl: e.target?.result as string, 
                  mimeType: file.type,
                  preview: URL.createObjectURL(file)
              });
              reader.onerror = reject;
              reader.readAsDataURL(file);
          } else {
              const img = new Image();
              const reader = new FileReader();
              reader.onload = (e) => { img.src = e.target?.result as string; };
              img.onload = () => {
                  const canvas = document.createElement('canvas');
                  const MAX_SIZE = 800; 
                  let width = img.width;
                  let height = img.height;
                  if (width > height) {
                      if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; }
                  } else {
                      if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; }
                  }
                  canvas.width = width;
                  canvas.height = height;
                  const ctx = canvas.getContext('2d');
                  ctx?.drawImage(img, 0, 0, width, height);
                  const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                  resolve({ dataUrl, mimeType: 'image/jpeg', preview: dataUrl });
              };
              reader.readAsDataURL(file);
          }
      });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files: File[] = Array.from(e.target.files);
      const newMediaItems = [];
      for (const file of files) {
        if (file.size > 50 * 1024 * 1024) continue;
        const isVideo = file.type.startsWith('video/');
        const isImage = file.type.startsWith('image/');
        if (!isVideo && !isImage) continue;
        try {
          const processed = await processFile(file);
          newMediaItems.push({
            type: isVideo ? 'video' : 'image',
            mimeType: processed.mimeType,
            dataUrl: processed.dataUrl,
            preview: processed.preview
          });
        } catch (err) { console.error(err); }
      }
      setMediaFiles(prev => [...prev, ...newMediaItems]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = () => {
    if (!textInput && mediaFiles.length === 0) return;
    if (isRecording) {
        isRecordingRef.current = false;
        recognitionRef.current?.stop();
        setIsRecording(false);
    }
    const finalMedia = mediaFiles.map(m => ({ type: m.type as any, dataUrl: m.dataUrl, mimeType: m.mimeType }));
    onInputReady(finalMedia, textInput, isNutritionMode);
    setTextInput('');
    mediaFiles.forEach(m => { if (m.type === 'video') URL.revokeObjectURL(m.preview); });
    setMediaFiles([]);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 pb-6 z-50 flex flex-col items-center justify-end pointer-events-none">
      
      {/* Thought Stream Visualization (The Brain) */}
      {currentThought && (
          <div className="mb-20 animate-slide-up pointer-events-auto">
              <div className={`
                  bg-black/80 backdrop-blur-xl border px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-3
                  ${currentThought.type === 'expiry' ? 'border-red-500/50 text-red-100' : 
                    currentThought.type === 'hunger' ? 'border-yellow-500/50 text-yellow-100' : 
                    'border-chef-accent/50 text-white'}
              `}>
                  <div className={`p-1.5 rounded-full ${currentThought.type === 'expiry' ? 'bg-red-500/20' : 'bg-chef-accent/20'} animate-pulse`}>
                      {currentThought.type === 'expiry' ? <AlertTriangle size={14} className="text-red-400"/> : 
                       currentThought.type === 'suggestion' ? <Sparkles size={14} className="text-chef-accent"/> :
                       <Brain size={14} className="text-chef-accent"/>}
                  </div>
                  <div>
                      <p className="text-[9px] font-bold uppercase tracking-widest opacity-70">MealOS Active Thought</p>
                      <p className="text-xs font-medium max-w-[200px] truncate">{currentThought.text}</p>
                  </div>
              </div>
          </div>
      )}

      {/* Floating Previews */}
      {mediaFiles.length > 0 && (
        <div className="mb-20 flex gap-3 overflow-x-auto max-w-full p-2 bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 pointer-events-auto shadow-2xl animate-slide-up">
          {mediaFiles.map((media, idx) => (
            <div key={idx} className="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden group border border-white/20">
              {media.type === 'video' ? <div className="w-full h-full bg-gray-800 flex items-center justify-center"><Video size={20} className="text-white"/></div> : <img src={media.preview} className="w-full h-full object-cover" />}
              <button onClick={() => setMediaFiles(p => p.filter((_, i) => i !== idx))} className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-bl-lg"> <X size={10} /> </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Bar */}
      <div className="w-full max-w-2xl pointer-events-auto relative group">
          
          {/* Quick Action Chips (Context Bar) */}
          <div className="absolute -top-12 left-0 w-full flex items-center justify-between px-1 overflow-x-auto no-scrollbar">
             <div className="flex gap-2 shrink-0">
                 <button 
                   onClick={onOpenLive}
                   className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-bold hover:bg-chef-primary hover:border-chef-primary transition-all shadow-lg"
                 >
                    <Radio size={12} className={isProcessing ? "animate-pulse" : ""} />
                    LIVE
                 </button>
                 <button 
                   onClick={onOpenStats}
                   className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-bold hover:bg-white hover:text-black transition-all shadow-lg"
                 >
                    <PieChart size={12} />
                    MEAL.OS
                 </button>
                 <button 
                   onClick={onOpenSaved}
                   className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-bold hover:bg-white hover:text-black transition-all shadow-lg"
                 >
                    <Book size={12} />
                    SAVED
                 </button>
             </div>
             
             {/* Mode Switcher */}
             <div className="flex bg-black/60 backdrop-blur-md rounded-full p-0.5 border border-white/10 shadow-lg shrink-0 ml-2">
                <button 
                    onClick={() => setIsNutritionMode(false)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold transition-all ${!isNutritionMode ? 'bg-chef-primary text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                >
                    <ChefHat size={12} />
                    COOK
                </button>
                <button 
                    onClick={() => setIsNutritionMode(true)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold transition-all ${isNutritionMode ? 'bg-chef-success text-black shadow-sm' : 'text-gray-400 hover:text-white'}`}
                >
                    <Leaf size={12} />
                    SCAN
                </button>
             </div>
          </div>

          <div className="flex items-center gap-2 p-2 rounded-[2rem] glass shadow-2xl shadow-black/50 transition-all focus-within:ring-2 ring-chef-primary/50 bg-[#121214]/90 border border-white/10">
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-3 rounded-full bg-chef-800 hover:bg-chef-700 text-gray-300 hover:text-white transition-colors border border-white/5 shrink-0"
              >
                  <Camera size={20} />
                  <input type="file" multiple accept="image/*,video/*" className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
              </button>

              <div className="flex-1 relative min-w-0">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={isNutritionMode ? "Scan food for macros..." : "Ask MealOS..."}
                    className="w-full bg-transparent border-none focus:ring-0 text-white placeholder:text-gray-500 text-sm font-medium h-10 px-2"
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  />
                  {/* Recording Indicator */}
                  {isRecording && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2 text-chef-alert pr-2">
                          <span className="w-2 h-2 rounded-full bg-chef-alert animate-pulse"></span>
                          <span className="text-xs font-bold">REC</span>
                      </div>
                  )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={toggleRecording}
                    className={`p-3 rounded-full transition-all ${isRecording ? 'bg-chef-alert/20 text-chef-alert' : 'hover:bg-chef-800 text-gray-400 hover:text-white'}`}
                  >
                      {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>
                  
                  <button 
                    onClick={handleSubmit}
                    disabled={!textInput && mediaFiles.length === 0}
                    className={`p-3 rounded-full font-bold transition-all shadow-lg ${
                        (!textInput && mediaFiles.length === 0) 
                        ? 'bg-chef-800 text-gray-600' 
                        : isNutritionMode 
                            ? 'bg-chef-success text-black hover:scale-105' 
                            : 'bg-chef-primary text-white hover:scale-105'
                    }`}
                  >
                      {isNutritionMode ? <ScanLine size={20} /> : <Send size={20} />}
                  </button>
              </div>
          </div>
      </div>
      
      {/* Made in India Label - Hidden on very small screens or active inputs to prevent overlap */}
      <div className="absolute bottom-2 left-6 text-[10px] font-mono font-bold text-white/30 uppercase tracking-[0.2em] pointer-events-none hidden sm:block">
          Made in India
      </div>
    </div>
  );
};

export default InputConsole;
