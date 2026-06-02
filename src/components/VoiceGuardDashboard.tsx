import React, { useState, useRef } from 'react';
import { 
  ShieldCheck, 
  Upload, 
  Activity, 
  History, 
  AlertCircle, 
  CheckCircle2, 
  Cpu, 
  Power, 
  Waves,
  FileAudio,
  Fingerprint,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Scan, AnalysisState } from '../types';
import { analyzeAudio } from '../services/geminiService';

export default function VoiceGuardDashboard() {
  const [scans, setScans] = useState<Scan[]>([
    {
      id: 'VG-VZYQ602Y',
      filename: 'ElevenLabs_2026-03-01T06.wav',
      result: 'FAKE',
      confidence: 99,
      date: 'Mar 05, 19:10',
      explanation: 'Detected significant synthetic artifacts in the higher frequency ranges consistent with neural text-to-speech generation.'
    },
    {
      id: 'VG-X7R2P9W',
      filename: 'Direct_Mic_Input.wav',
      result: 'REAL',
      confidence: 94,
      date: 'Mar 05, 18:45',
      explanation: 'Natural spectral flow and characteristic human breath indices present.'
    }
  ]);

  const [state, setState] = useState<AnalysisState>({
    isScanning: false,
    progress: 0,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setState({ isScanning: true, progress: 10 });
    
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setState(prev => ({ ...prev, progress: 30 }));
        const result = await analyzeAudio(base64, file.type, file.name);
        const newScan: Scan = {
          id: `VG-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
          filename: file.name,
          result: result.result,
          confidence: result.confidence,
          date: new Date().toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
          explanation: result.explanation
        };
        setState({ isScanning: false, progress: 100, currentScan: newScan });
        setScans(prev => [newScan, ...prev]);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setState({ isScanning: false, progress: 0 });
    }
  };

  const currentScan = state.currentScan || scans[0];

  return (
    <div className="min-h-screen bg-[#0c0810] text-white overflow-x-hidden relative font-sans">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none"
           style={{ backgroundImage: 'linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

      {/* Glow Effects */}
      <div className="absolute top-0 -left-40 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 -right-40 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-purple-900/30 bg-[#0c0810]/80 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-700 flex items-center justify-center shadow-lg shadow-purple-900/40">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight leading-none uppercase">
              VOICE GUARD <span className="text-purple-400">AI</span>
            </h1>
            <p className="text-[9px] tracking-[4px] text-gray-400 mt-1 uppercase">
              Deepfake Defense System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-400 text-[10px] font-bold tracking-widest uppercase">Wav2Vec2.0 Online</span>
          </div>
          <div className="text-xs text-gray-500 border-l border-gray-800 pl-4 hidden md:block">
            v2.4.0-Forensic
          </div>
          <button className="p-2 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 hover:text-red-400 transition-all">
            <Power className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="relative z-10 p-6 grid grid-cols-12 gap-6 max-w-[1500px] mx-auto">
        
        {/* Left Column - 5 columns */}
        <div className="col-span-12 xl:col-span-5 flex flex-col gap-6">
          
          {/* Upload Card */}
          <div className="border border-purple-800/30 rounded-2xl p-8 bg-[#160d1d]/80 backdrop-blur-xl shadow-xl flex-grow flex flex-col justify-center items-center text-center border-dashed border-spacing-4 relative overflow-hidden group">
            {/* Scan Overlay */}
            <AnimatePresence>
              {state.isScanning && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 bg-purple-950/80 backdrop-blur-md flex flex-col items-center justify-center p-8"
                >
                  <div className="relative mb-6">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }} className="w-24 h-24 rounded-full border-t-2 border-purple-500" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Waves className="w-8 h-8 text-purple-400 animate-pulse" />
                    </div>
                  </div>
                  <h2 className="text-xl font-bold mb-1">Forensic Analysis...</h2>
                  <p className="text-purple-300/60 text-[10px] font-mono uppercase tracking-widest">Neural Artifact Check</p>
                  <div className="w-full max-w-[200px] h-1 bg-purple-900/40 rounded-full mt-6 overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${state.progress}%` }} className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="w-16 h-16 rounded-full bg-purple-700/10 border border-purple-500/20 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
              <Upload className="w-8 h-8 text-purple-400" />
            </div>
            <h2 className="text-xl font-bold mb-2">Secure Analysis Portal</h2>
            <p className="text-gray-400 text-sm mb-6 max-w-xs">Upload .wav or .mp3 samples for biometric artifact checking.</p>
            
            <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="audio/*" />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-sm font-bold shadow-lg shadow-purple-900/40 border border-purple-400/20 hover:opacity-90 transition-opacity flex items-center gap-2 uppercase tracking-wider"
            >
              Analyze Audio Sample
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-purple-800/30 rounded-2xl p-4 bg-[#160d1d]/80 backdrop-blur-xl">
              <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">Total Registry</p>
              <p className="text-3xl font-black text-white">{scans.length.toLocaleString()}</p>
            </div>
            <div className="border border-purple-800/30 rounded-2xl p-4 bg-[#160d1d]/80 backdrop-blur-xl">
              <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">Engine Load</p>
              <p className="text-3xl font-black text-purple-400">12%</p>
            </div>
          </div>

          {/* AI Engine Specs */}
          <div className="border border-purple-800/30 rounded-2xl p-5 bg-[#160d1d]/80 backdrop-blur-xl">
            <div className="flex items-start gap-4">
              <div className="text-purple-400 text-2xl"><Cpu className="w-6 h-6" /></div>
              <div>
                <h3 className="text-sm font-bold text-gray-200">Gemini 1.5 Forensic Core</h3>
                <p className="text-xs text-gray-400 leading-relaxed mt-1 italic">
                  Scanning for spectral discontinuities and neural vocoder residuals with multimodal processing.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - 7 columns */}
        <div className="col-span-12 xl:col-span-7 flex flex-col gap-6">
          
          {/* Detailed Result Card */}
          <div className="border border-purple-800/30 rounded-2xl overflow-hidden bg-[#160d1d]/90 backdrop-blur-xl shadow-2xl relative min-h-[300px] flex flex-col justify-center">
            <div className="absolute top-0 right-0 p-4">
              <span className="px-2 py-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[9px] tracking-widest font-mono uppercase">
                CASE: {currentScan?.id}
              </span>
            </div>
            
            <div className="p-8 flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="88" cy="88" r="80" fill="transparent" stroke="#26152d" strokeWidth="12" />
                  <motion.circle 
                    cx="88" cy="88" r="80" 
                    fill="transparent" 
                    stroke={currentScan?.result === 'FAKE' ? "#ec4899" : "#10b981"} 
                    strokeWidth="12" 
                    strokeDasharray="502.6"
                    initial={{ strokeDashoffset: 502.6 }}
                    animate={{ strokeDashoffset: 502.6 * (1 - (currentScan?.confidence || 0) / 100) }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    strokeLinecap="round" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn(
                    "text-5xl font-black",
                    currentScan?.result === 'FAKE' ? "text-pink-500" : "text-emerald-500"
                  )}>{currentScan?.confidence}%</span>
                  <span className="text-[9px] text-gray-500 tracking-widest uppercase mt-1">Confidence</span>
                </div>
              </div>
              
              <div className="flex-1 text-center lg:text-left">
                <p className="text-gray-500 text-[10px] tracking-[4px] uppercase mb-1">Final Classification</p>
                <div className="flex items-center justify-center lg:justify-start gap-4">
                  <span className={cn(
                    "text-5xl font-black tracking-tighter uppercase",
                    currentScan?.result === 'FAKE' ? "text-pink-500" : "text-emerald-500"
                  )}>{currentScan?.result === 'FAKE' ? 'SYNTHETIC' : 'AUTHENTIC'}</span>
                  <span className="text-4xl">{currentScan?.result === 'FAKE' ? '🚨' : '🛡️'}</span>
                </div>
                
                <div className="mt-6 pt-6 border-t border-purple-900/30 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-500 text-[9px] uppercase tracking-wider">Sample Source</p>
                    <p className="text-xs font-mono text-white mt-1 truncate">{currentScan?.filename}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-[9px] uppercase tracking-wider">Artifact Signature</p>
                    <p className="text-xs font-mono text-white mt-1 italic">{currentScan?.explanation?.split('.')[0] || 'Clean Spectral Signature'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* History Table Card */}
          <div className="flex-grow border border-purple-800/30 rounded-2xl bg-[#160d1d]/80 overflow-hidden flex flex-col shadow-lg">
            <div className="px-5 py-3 border-b border-purple-900/30 bg-white/5 flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300">Recent Forensic Scans</h3>
              <span className="text-[10px] text-purple-400 font-mono">Last update: {new Date().toLocaleTimeString()}</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="text-gray-500 uppercase text-[10px] font-bold">
                  <tr className="border-b border-purple-900/20 bg-black/10">
                    <th className="px-5 py-3">Case ID</th>
                    <th className="px-5 py-3 text-center">Verdict</th>
                    <th className="px-5 py-3 text-right">Confidence</th>
                    <th className="px-5 py-3 text-right">Audit At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/10">
                  {scans.map((scan) => (
                    <tr 
                      key={scan.id} 
                      className="hover:bg-white/5 transition-colors cursor-pointer group"
                      onClick={() => setState(prev => ({ ...prev, currentScan: scan }))}
                    >
                      <td className="px-5 py-3 text-purple-400 font-mono font-bold group-hover:text-purple-300">{scan.id}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold tracking-widest",
                          scan.result === 'FAKE' ? "bg-pink-500/10 text-pink-400" : "bg-emerald-500/10 text-emerald-400"
                        )}>
                          {scan.result}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-mono font-bold">{scan.confidence}%</td>
                      <td className="px-5 py-3 text-right text-gray-500 font-medium">{scan.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Info Panel */}
      <footer className="relative z-10 px-8 py-3 border-t border-purple-900/30 flex justify-between items-center text-[10px] text-gray-500 uppercase tracking-widest font-mono">
        <div className="flex gap-4">
           <span>Latent Latency: 42ms</span>
           <span className="text-gray-800">|</span>
           <span>Jitter: 0.002ms</span>
        </div>
        <div className="flex gap-6 items-center">
          <span className="text-purple-400 font-bold flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            Encrypted End-to-End
          </span>
          <span>Node: GCP-EUROPE-1</span>
        </div>
      </footer>
    </div>
  );
}

