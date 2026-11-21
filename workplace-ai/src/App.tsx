/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Maximize, 
  Settings, 
  Layers, 
  Info, 
  MessageCircle, 
  X,
  Play,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  Terminal,
  Grid,
  Zap,
  BookOpen,
  MessageSquare,
  ExternalLink
} from 'lucide-react';
import { slides, SlideData } from './data/slides';
import { GoogleGenAI } from "@google/genai";

// AI Assistant Component
const AIAssistant = ({ currentSlide, isOpen, onClose }: { currentSlide: SlideData; isOpen: boolean; onClose: () => void }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: `You are a helpful AI expert helping managers and staff use AI at work.
          The user is currently looking at a slide titled "${currentSlide.title}" about ${currentSlide.category}.
          Technical Info available: ${currentSlide.details.technical}.
          Content: ${currentSlide.content}.
          Answer in Farsi. Be practical, professional and friendly. Keep answers concise.`
        }
      });

      setMessages(prev => [...prev, { role: 'ai', text: response.text || 'متأسفم، مشکلی در پردازش پیش آمد.' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: 'خطا در برقراری ارتباط با پلتفرم هوش مصنوعی.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, x: 20 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.9, x: 20 }}
      className="fixed bottom-24 right-8 w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-neutral-200 z-50 flex flex-col overflow-hidden"
    >
      <div className="p-4 border-bottom bg-neutral-900 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-400" />
          <span className="font-bold text-sm">دستیار هوشمند ارائه</span>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-neutral-800 rounded-lg transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-neutral-400 mt-10">
            <Info className="w-12 h-12 mx-auto mb-2 opacity-20" />
            <p className="text-sm">سوالی در مورد این اسلاید دارید؟ بپرسید!</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
              m.role === 'user' ? 'bg-neutral-100 text-neutral-800 rounded-tr-none' : 'bg-blue-600 text-white rounded-tl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && <div className="flex justify-end"><div className="bg-blue-600/20 text-blue-600 p-2 rounded-lg text-xs animate-pulse">در حال تحلیل...</div></div>}
      </div>

      <div className="p-4 border-t bg-neutral-50 flex gap-2">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="سوالی دارید؟"
          className="flex-1 bg-white border border-neutral-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button 
          onClick={handleSend}
          className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
        >
          <Play className="w-5 h-5 fill-current" />
        </button>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [index, setIndex] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [hoveredThumb, setHoveredThumb] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

  useEffect(() => {
    // Reset timer when slide changes, but only if not on slide 0
    if (index === 0) {
      setTimeLeft(600);
      return;
    }

    setTimeLeft(600);
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [index]);

  const progress = index === 0 ? 0 : ((600 - timeLeft) / 600) * 100;

  const currentSlide = slides[index];

  const next = () => {
    if (index < slides.length - 1) {
      setIndex(index + 1);
      setShowDetails(false);
    }
  };

  const prev = () => {
    if (index > 0) {
      setIndex(index - 1);
      setShowDetails(false);
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') index < slides.length - 1 ? next() : null;
      if (e.key === 'ArrowRight') index > 0 ? prev() : null; // RTL logic
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index]);

  return (
    <div className="relative min-h-screen bg-neutral-900 text-white overflow-hidden selection:bg-blue-500/30">
      {/* Slide Timer Progress Bar */}
      {index !== 0 && (
        <div className="fixed top-0 left-0 w-full h-[2px] z-[60] bg-white/5 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ 
              width: `${progress}%`,
            }}
            transition={{ duration: 1, ease: "linear" }}
            className="h-full relative"
            style={{ 
              backgroundColor: timeLeft > 300 ? '#22c55e' : timeLeft > 120 ? '#eab308' : '#ef4444',
              opacity: timeLeft <= 0 ? 0.3 : 1,
              boxShadow: timeLeft > 0 ? '0 0 10px currentColor' : 'none'
            }}
          />
        </div>
      )}
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[100px] rounded-full" />
      </div>

      {/* Header / Progress */}
      <header className="fixed top-0 inset-x-0 h-16 border-b border-white/5 bg-neutral-900/80 backdrop-blur-xl z-40 flex items-center justify-between px-8">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">کارگاه هوش مصنوعی در محیط کار و سازمان</h1>
            <p className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase">Workplace AI Presentation</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
             <div className="flex gap-1 mb-1">
               {slides.map((_, i) => (
                 <div 
                   key={i} 
                   className={`h-1 rounded-full transition-all duration-500 ${i === index ? 'w-4 bg-blue-500' : 'w-1 bg-white/10'}`} 
                 />
               ))}
             </div>
             <span className="text-[10px] text-neutral-500 font-mono">
                {index === 0 ? 'START' : `SLIDE 0${index}`} / {slides.length - 1 < 10 ? `0${slides.length - 1}` : slides.length - 1}
              </span>
          </div>
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <Settings className="w-5 h-5 text-neutral-400" />
          </button>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <nav className="fixed right-0 top-16 bottom-20 w-20 border-l border-white/5 bg-neutral-900/40 backdrop-blur-md z-30 flex flex-col items-center py-8 gap-8">
        {['مقدمه', 'امنیت و اخلاق', 'Google AI Studio', 'Creative Hub', 'قدرت ChatGPT', 'پایان'].map((cat, i) => {
          const isActive = currentSlide.category === cat;
          return (
            <button 
              key={cat}
              onClick={() => {
                const firstIdx = slides.findIndex(s => s.category === cat);
                setIndex(firstIdx);
              }}
              className={`group relative flex items-center justify-center w-12 h-12 rounded-2xl transition-all duration-300 ${
                isActive ? 'bg-blue-600 shadow-lg shadow-blue-600/20' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {cat === 'مقدمه' && <Layers className="w-5 h-5" />}
              {cat === 'امنیت و اخلاق' && <ShieldAlert className="w-5 h-5" />}
              {cat === 'Google AI Studio' && <Terminal className="w-5 h-5" />}
              {cat === 'Creative Hub' && <Grid className="w-5 h-5" />}
              {cat === 'قدرت ChatGPT' && <Cpu className="w-5 h-5" />}
              {cat === 'پایان' && <CheckCircle2 className="w-5 h-5" />}
              
              <div className="absolute right-full mr-4 px-3 py-1 bg-neutral-800 text-white text-[11px] rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                {cat}
              </div>
            </button>
          )
        })}
      </nav>

      {/* Main Slide Stage */}
      <main className="pl-0 pr-20 pt-16 pb-24 h-screen flex relative">
        <AnimatePresence mode="wait">
          <motion.section
            key={index}
            initial={{ opacity: 0, x: -20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 1.02 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col justify-center items-center px-12 md:px-24"
          >
            <div className="max-w-4xl w-full text-center">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 text-xs font-bold mb-8"
              >
                <currentSlide.icon className="w-4 h-4" />
                {currentSlide.category}
              </motion.div>

              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-5xl md:text-[4rem] font-black mb-6 leading-tight tracking-tight text-white drop-shadow-2xl"
              >
                {currentSlide.title.split(/(شهید)/).map((part, i) => 
                  part === 'شهید' ? <span key={i} className="text-red-500">{part}</span> : part
                )}
              </motion.h2>

              <motion.h3 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl md:text-2xl text-neutral-400 font-light mb-12"
              >
                {currentSlide.subtitle}
              </motion.h3>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-lg md:text-xl leading-relaxed text-neutral-300 max-w-2xl mx-auto border-r-2 border-blue-500 pr-6 py-2 bg-gradient-to-l from-white/5 to-transparent text-right mb-8"
              >
                {currentSlide.content}
              </motion.p>

              {currentSlide.videoUrl && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 }}
                  className="w-full max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10 bg-black aspect-video mb-12"
                >
                  {currentSlide.videoUrl.endsWith('.mp4') ? (
                    <video 
                      className="w-full h-full object-cover"
                      src={currentSlide.videoUrl}
                      controls
                      autoPlay
                      muted
                      playsInline
                    />
                  ) : (
                    <iframe 
                      width="100%" 
                      height="100%" 
                      src={currentSlide.videoUrl} 
                      title="Video player" 
                      frameBorder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                      allowFullScreen
                    ></iframe>
                  )}
                </motion.div>
              )}

                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="mt-4 w-full"
                >
                  {currentSlide.id === 'intro' ? (
                    <div className="flex flex-wrap justify-center gap-8 items-center">
                      {[
                        { name: 'Google AI Studio', sub: 'Gemini 3.1 Pro/Flash/Lite', icon: Cpu, color: 'text-blue-400' },
                        { name: 'ChatGPT', sub: 'GPT-5.5 Series & Tools', icon: MessageSquare, color: 'text-emerald-400' },
                        { name: 'Creative Hub', sub: 'Gamma / Canva / Tools', icon: Grid, color: 'text-purple-400' }
                      ].map((tool, i) => (
                        <motion.div 
                          key={i}
                          whileHover={{ y: -5 }}
                          className="flex flex-col items-center gap-3 p-6 rounded-[32px] bg-white/5 border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-sm min-w-[180px]"
                        >
                          <div className={`p-4 rounded-2xl bg-neutral-900 shadow-inner ${tool.color}`}>
                            <tool.icon className="w-8 h-8" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-white">{tool.name}</p>
                            <p className="text-[10px] text-neutral-500 font-mono mt-1 uppercase tracking-tight">{tool.sub}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex justify-center gap-4">
                      {currentSlide.sourceUrl ? (
                        <a 
                          href={currentSlide.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 hover:scale-105 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                        >
                          <ExternalLink className="w-5 h-5" />
                          لینک منبع
                        </a>
                      ) : (
                        <button 
                          onClick={() => setShowDetails(true)}
                          className="flex items-center gap-2 px-8 py-4 bg-white text-neutral-900 rounded-full font-bold hover:bg-blue-50 hover:scale-105 transition-all shadow-xl shadow-white/5 active:scale-95"
                        >
                          <Layers className="w-5 h-5" />
                          مشاهده جزئیات فنی
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
            </div>
          </motion.section>
        </AnimatePresence>

        {/* Navigation Overlays */}
        <div className="absolute inset-y-0 left-0 flex items-center pr-10">
          <button 
            disabled={index === slides.length - 1}
            onClick={next}
            className="p-4 bg-white/5 hover:bg-blue-600 rounded-full border border-white/10 transition-all group disabled:opacity-20 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-8 h-8 group-hover:scale-110 transition-transform" />
          </button>
        </div>
        <div className="absolute inset-y-0 right-0 flex items-center pl-10">
          <button 
            disabled={index === 0}
            onClick={prev}
            className="p-4 bg-white/5 hover:bg-blue-600 rounded-full border border-white/10 transition-all group disabled:opacity-20 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-8 h-8 group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </main>

      {/* Layer 2: Detail Panel (Overlay) */}
      <AnimatePresence>
        {showDetails && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-950/90 backdrop-blur-2xl z-[60] flex items-center justify-center p-8 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="max-w-6xl w-full bg-neutral-900 rounded-[40px] border border-white/10 p-12 relative overflow-hidden shadow-2xl"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowDetails(false)}
                className="absolute top-8 left-8 p-3 bg-white/5 hover:bg-red-500/20 rounded-2xl transition-colors group"
              >
                <X className="w-6 h-6 group-hover:scale-110 transition-all" />
              </button>

              <div className="grid md:grid-cols-2 gap-16">
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-blue-600 rounded-2xl">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <h4 className="text-2xl font-bold">پنل عمیق آموزشی</h4>
                  </div>
                  <div className="mb-8 border-r-4 border-blue-600 pr-6 space-y-4">
                    {Array.isArray(currentSlide.details.educational) ? (
                      currentSlide.details.educational.map((ed, idx) => (
                        <p key={idx} className="text-xl text-neutral-300 leading-relaxed flex gap-3 items-start">
                          <span className="text-blue-500 mt-1 shrink-0">•</span>
                          <span>{ed}</span>
                        </p>
                      ))
                    ) : (
                      <p className="text-xl text-neutral-300 leading-relaxed">
                        {currentSlide.details.educational}
                      </p>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <h5 className="text-sm font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                       <CheckCircle2 className="w-4 h-4" /> 
                       گام‌های اجرایی در محیط کار
                    </h5>
                    {currentSlide.details.steps.map((step, idx) => (
                      <div key={idx} className="flex gap-4 items-start p-4 bg-white/5 rounded-2xl border border-white/5">
                        <span className="text-blue-500 font-mono font-bold">0{idx + 1}</span>
                        <p className="text-neutral-200">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-neutral-950 rounded-[32px] p-8 border border-white/5 flex flex-col">
                  <div className="flex items-center gap-3 mb-6">
                    <Terminal className="w-6 h-6 text-emerald-400" />
                    <h4 className="text-lg font-bold text-neutral-400">اطلاعات فنی و سیستمی</h4>
                  </div>
                  <div className="flex-1 bg-black/50 rounded-2xl p-6 font-mono text-sm text-emerald-500/80 leading-relaxed overflow-y-auto">
                    <div className="flex gap-2 mb-4 text-emerald-300 bg-emerald-500/10 p-2 rounded">
                       <Play className="w-4 h-4" />
                       <span>System Debug Mode: ACTIVE</span>
                    </div>
                    {Array.isArray(currentSlide.details.technical) ? (
                      <ul className="space-y-4">
                        {currentSlide.details.technical.map((tech, idx) => (
                          <li key={idx} className="flex gap-3 items-start">
                            <span className="text-emerald-500 mt-1 shrink-0">{'>>'}</span>
                            <span>{tech}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="leading-relaxed">{currentSlide.details.technical}</div>
                    )}
                  </div>
                  <div className="mt-8 flex justify-between items-center text-[10px] text-neutral-600 uppercase tracking-widest">
                    <span>Build: v4.22-alpha</span>
                    <span>Status: Verified by AI Studio</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Thumbnail Navigation (Footer) */}
      <footer className="fixed bottom-0 inset-x-0 h-20 bg-neutral-950/80 backdrop-blur-3xl border-t border-white/5 z-40 px-20 flex items-center gap-1 group/footer">
        {slides.map((s, i) => (
          <div 
            key={s.id} 
            className="flex-1 h-1 relative"
            onMouseEnter={() => setHoveredThumb(i)}
            onMouseLeave={() => setHoveredThumb(null)}
          >
            <button 
              onClick={() => setIndex(i)}
              className={`absolute inset-x-0 top-[-10px] bottom-[-10px] z-10 transition-all ${
                i === index ? 'bg-blue-600' : 'bg-white/10 hover:bg-white/30'
              }`}
            />
            
            {/* Popover Thumbnail */}
            <AnimatePresence>
              {hoveredThumb === i && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: -90, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.9 }}
                  className="absolute bottom-full left-1/2 -translate-x-1/2 w-48 p-3 bg-neutral-800 rounded-xl border border-white/10 shadow-2xl z-50 pointer-events-none mb-1 text-right"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <s.icon className={`w-3 h-3 ${i === index ? 'text-blue-400' : 'text-neutral-500'}`} />
                    <span className="text-[9px] text-neutral-500 uppercase font-bold">
                      {i === 0 ? 'Intro Video' : s.category}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-white truncate">{s.title}</p>
                  <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-neutral-800" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </footer >

      {/* Grid View Overlay */}
      <AnimatePresence>
        {showGrid && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 bg-neutral-950/95 backdrop-blur-3xl z-[55] pt-24 pb-32 px-12 overflow-y-auto"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex justify-between items-center mb-12 border-b border-white/10 pb-6">
                <button 
                  onClick={() => setShowGrid(false)}
                  className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="flex flex-col items-end">
                  <h2 className="text-3xl font-bold flex items-center gap-3">
                    نمای کلی اسلایدها
                    <Grid className="w-8 h-8 text-blue-500" />
                  </h2>
                  <p className="text-neutral-500 mt-2">پرش سریع به مطالب</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {slides.map((s, i) => (
                  <motion.button
                    key={s.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => {
                      setIndex(i);
                      setShowGrid(false);
                    }}
                    className={`text-right p-6 rounded-3xl border transition-all flex flex-col gap-4 ${
                      index === i 
                        ? 'border-blue-500 bg-blue-500/10' 
                        : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-mono font-bold text-neutral-500">0{i + 1}</span>
                      <div className={`p-3 rounded-2xl ${index === i ? 'bg-blue-500 text-white' : 'bg-neutral-800 text-neutral-400'}`}>
                        <s.icon className="w-6 h-6" />
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] text-blue-400 font-bold mb-1">{s.category}</p>
                      <h4 className="text-lg font-bold text-white mb-2 line-clamp-1">{s.title}</h4>
                      <p className="text-xs text-neutral-400 line-clamp-2">{s.subtitle}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Assistant Toggle/Panel */}
      <AIAssistant 
        currentSlide={currentSlide} 
        isOpen={isAssistantOpen} 
        onClose={() => setIsAssistantOpen(false)} 
      />

      {/* Control Overlay */}
      <div className="fixed bottom-24 left-8 flex gap-4 z-40">
         <button 
           onClick={() => document.documentElement.requestFullscreen?.()}
           className="p-4 bg-neutral-800/80 backdrop-blur-md rounded-2xl border border-white/5 hover:bg-neutral-700 transition-all text-neutral-400"
         >
           <Maximize className="w-5 h-5" />
         </button>
         <button 
           onClick={() => setShowGrid(!showGrid)}
           className={`flex items-center gap-3 px-6 py-4 bg-neutral-800/80 backdrop-blur-md rounded-2xl border transition-all group ${showGrid ? 'border-blue-500/50 hover:bg-neutral-800' : 'border-white/5 hover:bg-neutral-700'}`}>
           <Grid className={`w-5 h-5 transition-colors ${showGrid ? 'text-blue-400' : 'text-neutral-400 group-hover:text-blue-400'}`} />
           <span className={`text-xs font-bold transition-colors ${showGrid ? 'text-blue-300' : 'text-neutral-300'}`}>نمای شبکه‌ای</span>
         </button>
      </div>
    </div>
  );
}

