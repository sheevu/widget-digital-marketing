import React, { useEffect, useRef, useState } from 'react';
import { useLiveSession } from './hooks/useLiveSession';
import ChatMessageBubble from './components/ChatMessageBubble';
import Visualizer from './components/Visualizer';
import { 
  Mic, MicOff, PhoneOff, Settings, Sparkles, Send, 
  ArrowUp, Image as ImageIcon, BookOpen, Music, 
  PenTool, TrendingUp, Store, MessageCircle, X,
  Zap, Rocket, Users, Smartphone, CheckCircle2,
  BarChart3, Globe, ShieldCheck, ExternalLink, ArrowRight, Lightbulb, Paperclip
} from 'lucide-react';
import { ConnectionState, SpeakerType, ChatMessage } from './types';
import { GoogleGenAI } from '@google/genai';
import { MODEL_NAME, SYSTEM_INSTRUCTION } from './constants';

// --- Neon Service Card Component (Futuristic Style) ---
const ServiceSlider = ({ onSelect }: { onSelect: (text: string) => void }) => {
  const services = [
    { 
      title: "Digital Marketing Bundle", 
      subtitle: "Complete Mastery",
      price: "₹7,000",
      originalPrice: "₹21,000",
      discount: "66% OFF",
      features: ["Live Classes & Recordings", "Job Assistance", "Google & FB Ads Mastery", "Certifications Included"],
      icon: <Globe size={28} />, 
      prompt: "I want to buy the Digital Marketing Bundle. Please give me the purchase link.",
      color: "from-emerald-400 to-cyan-500",
      bgImage: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.2), transparent 70%)"
    },
    { 
      title: "Social Media & CRM", 
      subtitle: "Hindi Automation Tool",
      price: "₹1,999",
      originalPrice: "₹5,000",
      discount: "HOT DEAL",
      features: ["WhatsApp Auto-Reply", "Lead Management (Hindi)", "Instagram Viral Templates", "24/7 AI Support Bot"],
      icon: <Smartphone size={28} />, 
      prompt: "I am interested in the Hindi CRM tool. How do I pay?",
      color: "from-violet-500 to-fuchsia-500",
      bgImage: "radial-gradient(circle at top right, rgba(168, 85, 247, 0.2), transparent 70%)"
    },
    { 
      title: "E-Commerce Launchpad", 
      subtitle: "Start Selling Online",
      price: "₹89",
      originalPrice: "₹999",
      discount: "LIMITED",
      features: ["Instant Store Setup", "Payment Gateway", "Delivery Integration", "Zero Tech Needed"],
      icon: <Store size={28} />, 
      prompt: "I want to launch my online store for ₹89. Send me the payment link.",
      color: "from-amber-400 to-orange-500",
      bgImage: "radial-gradient(circle at top right, rgba(245, 158, 11, 0.2), transparent 70%)"
    }
  ];
  
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % services.length);
    }, 6000); 
    return () => clearInterval(timer);
  }, []);

  const current = services[index];

  return (
    <div className="w-full flex justify-center perspective-1000">
      <div 
        onClick={() => onSelect(current.prompt)}
        className="relative cursor-pointer group w-full max-w-[340px] md:max-w-sm transition-all duration-500 transform hover:-translate-y-2"
      >
        {/* Animated Glow Border */}
        <div className={`absolute -inset-0.5 bg-gradient-to-r ${current.color} rounded-[2rem] opacity-70 blur-md group-hover:opacity-100 transition duration-500 animate-pulse`}></div>
        
        {/* Card Body */}
        <div className="relative h-[420px] bg-[#0f172a] rounded-[1.9rem] overflow-hidden flex flex-col border border-white/10 shadow-2xl">
            
            {/* Dynamic Background */}
            <div className="absolute inset-0" style={{ background: current.bgImage }}></div>
            
            {/* Header Section */}
            <div className="relative p-6 pb-4">
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-2xl bg-gradient-to-br ${current.color} text-white shadow-lg`}>
                        {current.icon}
                    </div>
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase bg-white/10 border border-white/10 backdrop-blur-md text-white">
                        {current.discount}
                    </span>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-1 leading-tight">{current.title}</h3>
                <p className="text-slate-400 text-sm font-medium">{current.subtitle}</p>
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-1"></div>

            {/* Features List */}
            <div className="p-6 pt-4 flex-1 space-y-3">
                {current.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm text-slate-300">
                        <CheckCircle2 size={16} className={`text-emerald-400 shrink-0`} />
                        <span>{feat}</span>
                    </div>
                ))}
            </div>

            {/* Footer / Price / CTA */}
            <div className="p-6 pt-0 mt-auto">
                <div className="flex items-end gap-2 mb-4">
                    <span className="text-3xl font-bold text-white">{current.price}</span>
                    <span className="text-sm text-slate-500 line-through mb-1.5 font-medium">{current.originalPrice}</span>
                </div>
                
                <button className={`w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r ${current.color} hover:shadow-lg hover:shadow-white/20 transition-all flex items-center justify-center gap-2 group-hover:scale-[1.02]`}>
                    <span>Explore Now</span>
                    <ArrowUp size={18} className="rotate-45" />
                </button>
            </div>

            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 h-1 w-full bg-slate-800">
                 <div key={index} className={`h-full bg-gradient-to-r ${current.color}`} style={{ width: '100%', animation: 'shrink 6s linear' }}></div>
            </div>
        </div>
      </div>
    </div>
  )
}

// --- Dynamic Suggestions Logic ---
const DEFAULT_SUGGESTIONS = [
  "How to increase sales online?",
  "Setup WhatsApp Business automation",
  "Create a Facebook Ad for Diwali",
  "Digital Marketing course details",
  "Launch online store @ ₹89",
  "GST registration guide",
  "Instagram viral content ideas",
  "Hindi CRM for small business",
];

type ContextMap = { [key: string]: string[] };

const CONTEXT_MAPPINGS: ContextMap = {
  // Topics
  whatsapp: ["Best WhatsApp auto-reply templates", "WhatsApp API pricing in India", "How to broadcast offers on WhatsApp", "Get Green Tick verification"],
  instagram: ["Trending Reel audio ideas", "How to collaborate with influencers", "Best time to post on Instagram", "Instagram Shop setup guide"],
  facebook: ["Facebook Ad budget for beginners", "Targeting local customers on FB", "Create a carousel ad", "Lead generation strategy"],
  marketing: ["Low budget marketing ideas", "Email marketing basics", "Google My Business setup", "Print vs Digital ads"],
  website: ["SEO tips for new websites", "Payment gateway integration", "Landing page design tips", "Domain name ideas"],
  crm: ["Lead management features", "Customer follow-up scripts", "Automated reminders", "Hindi language support"],
  
  // Business Types
  shop: ["Inventory management apps", "Customer loyalty program ideas", "Local SEO for retail store", "Printing QR codes for payments"],
  kirana: ["Digital khata book", "Home delivery setup", "WhatsApp ordering for customers", "Festival discounts ideas"],
  restaurant: ["Online food ordering setup", "Menu design tips", "Zomato/Swiggy registration", "Social media for food business"],
  salon: ["Appointment booking system", "Customer retention offers", "Instagram for beauty parlours", "Membership packages"],
  fashion: ["Fashion photography tips", "Influencer marketing for clothing", "Meesho vs Amazon selling", "Seasonal collection launch ideas"]
};

const getContextAwareSuggestions = (messages: ChatMessage[]): string[] => {
  if (messages.length === 0) return DEFAULT_SUGGESTIONS;

  const recentHistory = messages.slice(-3).map(m => m.text.toLowerCase()).join(' ');
  let suggestions: string[] = [];

  if (recentHistory.includes('kirana') || recentHistory.includes('grocery')) suggestions.push(...CONTEXT_MAPPINGS.kirana);
  if (recentHistory.includes('restaurant') || recentHistory.includes('food') || recentHistory.includes('cafe')) suggestions.push(...CONTEXT_MAPPINGS.restaurant);
  if (recentHistory.includes('salon') || recentHistory.includes('beauty') || recentHistory.includes('spa')) suggestions.push(...CONTEXT_MAPPINGS.salon);
  if (recentHistory.includes('fashion') || recentHistory.includes('clothing') || recentHistory.includes('apparel')) suggestions.push(...CONTEXT_MAPPINGS.fashion);
  if (recentHistory.includes('shop') || recentHistory.includes('retail') || recentHistory.includes('store')) suggestions.push(...CONTEXT_MAPPINGS.shop);

  if (recentHistory.includes('whatsapp')) suggestions.push(...CONTEXT_MAPPINGS.whatsapp);
  if (recentHistory.includes('instagram') || recentHistory.includes('reel') || recentHistory.includes('story')) suggestions.push(...CONTEXT_MAPPINGS.instagram);
  if (recentHistory.includes('facebook') || recentHistory.includes('fb ad')) suggestions.push(...CONTEXT_MAPPINGS.facebook);
  if (recentHistory.includes('website') || recentHistory.includes('online store')) suggestions.push(...CONTEXT_MAPPINGS.website);
  if (recentHistory.includes('crm') || recentHistory.includes('lead')) suggestions.push(...CONTEXT_MAPPINGS.crm);

  if (suggestions.length === 0) return DEFAULT_SUGGESTIONS;
  
  return Array.from(new Set(suggestions)).slice(0, 6);
};


const App: React.FC = () => {
  const { 
    status, 
    messages, 
    setMessages,
    connect, 
    disconnect, 
    volume, 
    isMuted, 
    toggleMute 
  } = useLiveSession();

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentSuggestions, setCurrentSuggestions] = useState<string[]>(DEFAULT_SUGGESTIONS);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const smartSuggestions = getContextAwareSuggestions(messages);
    setCurrentSuggestions(smartSuggestions);
  }, [messages]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, status, isTyping]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputText]);

  const handleStartCall = () => {
      connect();
  };

  const handleEndCall = () => {
      disconnect();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      if (val.length <= 400) {
          setInputText(val);
          if (val.trim()) {
              const contextMatches = currentSuggestions.filter(s => s.toLowerCase().includes(val.toLowerCase()));
              const generalMatches = DEFAULT_SUGGESTIONS.filter(s => s.toLowerCase().includes(val.toLowerCase()) && !currentSuggestions.includes(s));
              const allMatches = [...contextMatches, ...generalMatches].slice(0, 4);
              
              setFilteredSuggestions(allMatches);
              setShowSuggestions(allMatches.length > 0);
          } else {
              setShowSuggestions(false);
          }
      }
  };

  const handleInputFocus = () => {
      if (!inputText.trim()) {
          setFilteredSuggestions(currentSuggestions.slice(0, 4));
          setShowSuggestions(true);
      }
  };

  const handleInputBlur = () => {
      setTimeout(() => setShowSuggestions(false), 200);
  };

  const selectSuggestion = (text: string) => {
      setInputText(text);
      setShowSuggestions(false);
  };

  const handleSendText = async (text: string = inputText) => {
     if (!text.trim()) return;
     
     const userMsg = {
        id: Date.now().toString(),
        role: SpeakerType.USER,
        text: text,
        isFinal: true,
        timestamp: new Date()
     };
     setMessages(prev => [...prev, userMsg]);
     setInputText('');
     setShowSuggestions(false);
     setIsTyping(true);

     // Reset height
     if (textareaRef.current) textareaRef.current.style.height = 'auto';

     try {
         const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
         const result = await ai.models.generateContent({ 
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: text }] }],
            config: { 
                systemInstruction: SYSTEM_INSTRUCTION,
                // Add Google Search Tool for grounding/scanning
                tools: [{ googleSearch: {} }] 
            }
         });
         
         const responseText = result.text;
         
         // Extract grounding chunks if any (optional, for debugging or advanced UI)
         // const grounding = result.candidates?.[0]?.groundingMetadata;

         setMessages(prev => [...prev, {
            id: (Date.now() + 1).toString(),
            role: SpeakerType.MODEL,
            text: responseText || "I couldn't generate a response.",
            isFinal: true,
            timestamp: new Date()
         }]);
     } catch (error) {
         console.error("Text Gen Error:", error);
         setMessages(prev => [...prev, {
            id: (Date.now() + 1).toString(),
            role: SpeakerType.MODEL,
            text: "Sorry, I'm having trouble connecting right now. Please try again.",
            isFinal: true,
            timestamp: new Date()
         }]);
     } finally {
         setIsTyping(false);
     }
  };

  const isConnected = status === ConnectionState.CONNECTED;
  const isConnecting = status === ConnectionState.CONNECTING;

  const quickActions = [
    { label: 'Create Ad', icon: <ImageIcon size={16} />, prompt: "Create a catchy Facebook ad for my Diwali sale with emojis.", color: "from-pink-500 to-rose-500" },
    { label: 'Success Stories', icon: <BookOpen size={16} />, prompt: "Tell me a success story of an Indian small business growing online.", color: "from-amber-400 to-orange-500" },
    { label: 'Brand Logo', icon: <PenTool size={16} />, prompt: "Give me creative ideas for a logo for a modern Kirana store.", color: "from-purple-500 to-indigo-500" },
    { label: 'Sales Guide', icon: <TrendingUp size={16} />, prompt: "How can I increase my shop's daily sales without spending much on ads?", color: "from-emerald-400 to-teal-500" },
  ];

  const popularTopics = [
    { title: "Digital Marketing", subtitle: "SEO & Social Media Basics", icon: <Rocket className="text-blue-400" />, prompt: "Teach me the basics of digital marketing for a local shop." },
    { title: "WhatsApp Automation", subtitle: "24/7 Customer Support", icon: <MessageCircle className="text-green-400" />, prompt: "How do I set up WhatsApp Business automation?" },
    { title: "Market Trends", subtitle: "Top Products 2025", icon: <TrendingUp className="text-rose-400" />, prompt: "What are the top retail trends in India for 2025?" },
    { title: "Social Media & CRM", subtitle: "Grow Audience & Leads", icon: <Users className="text-amber-400" />, prompt: "Explain how to use Social Media and CRM for a Hindi speaking customer base." },
  ];

  return (
    <div className="flex flex-col h-[100dvh] bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e1b4b] animate-gradient bg-[length:400%_400%] relative font-sans overflow-hidden text-slate-100 selection:bg-emerald-500/30">
      
      {/* Background Ambience */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen"></div>

      {/* Header */}
      <header className="flex-none h-14 md:h-16 flex items-center justify-between px-4 md:px-6 z-30 border-b border-white/5 bg-[#020617]/50 backdrop-blur-md sticky top-0">
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/20">
               <Sparkles size={16} className="text-white" />
           </div>
           <div>
               <h1 className="font-semibold text-white text-sm md:text-lg tracking-tight leading-none">Sudarshan AI</h1>
               <div className="flex items-center gap-1.5 mt-0.5">
                   <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
                   <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                       {isConnected ? 'Voice Active' : 'Online'}
                   </p>
               </div>
           </div>
        </div>
        <button className="w-8 h-8 md:w-9 md:h-9 rounded-full hover:bg-white/5 flex items-center justify-center text-slate-400 transition-colors">
            <Settings size={18} />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative flex flex-col z-10 overflow-hidden">
        
        {/* Dashboard / Empty State */}
        {messages.length === 0 && (
          <div className="absolute inset-0 overflow-y-auto scrollbar-hide pb-32">
             <div className="max-w-6xl w-full mx-auto px-4 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                
                {/* Left Column */}
                <div className="lg:col-span-7 flex flex-col space-y-8 order-2 lg:order-1">
                    <div className="text-center lg:text-left space-y-4 mt-2 lg:mt-0">
                        <h2 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-white via-slate-100 to-slate-400 tracking-tight leading-tight">
                           Namastey 🙏,<br/> I'm Sudarshan.
                        </h2>
                        <p className="text-slate-400 text-sm md:text-base max-w-md mx-auto lg:mx-0 leading-relaxed">
                           Your intelligent assistant for sales growth. How can I help you?
                        </p>
                        <div className="flex justify-center lg:justify-start pt-2">
                           <a 
                             href="https://forms.gle/NEf67bFV3diA5pe86" 
                             target="_blank" 
                             rel="noopener noreferrer"
                             className="group flex items-center gap-3 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-95 transition-all"
                           >
                              <span>Partner with Our Team</span>
                              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                                  <ArrowRight size={14} />
                              </div>
                           </a>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="w-full">
                       <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-1 lg:text-left text-center">Quick Actions</h3>
                       <div className="flex overflow-x-auto pb-4 gap-3 scrollbar-hide snap-x snap-mandatory px-1 lg:justify-start justify-start">
                          {quickActions.map((action, i) => (
                            <button 
                               key={i}
                               onClick={() => handleSendText(action.prompt)}
                               className="snap-start flex-shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-emerald-500/30 hover:bg-slate-800 transition-all active:scale-95"
                            >
                                <span className={`flex items-center justify-center w-5 h-5 rounded-md bg-gradient-to-br ${action.color} text-white shadow-sm text-[10px]`}>
                                   {action.icon}
                                </span>
                                <span className="text-xs md:text-sm font-medium text-slate-300 whitespace-nowrap">{action.label}</span>
                            </button>
                          ))}
                       </div>
                    </div>

                    {/* Popular Topics */}
                    <div className="w-full">
                        <div className="flex items-center justify-between mb-3 px-1">
                            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Explore Topics</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {popularTopics.map((topic, i) => (
                               <button 
                                 key={i} 
                                 onClick={() => handleSendText(topic.prompt)}
                                 className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#0f172a]/40 border border-slate-800/60 hover:border-emerald-500/20 hover:bg-slate-800/60 hover:shadow-lg hover:shadow-emerald-900/5 transition-all text-left group active:scale-[0.98]"
                               >
                                  <div className="w-9 h-9 rounded-lg bg-slate-900/80 flex items-center justify-center border border-slate-800 group-hover:border-slate-700 text-slate-400 group-hover:text-emerald-400 transition-colors">
                                      {topic.icon}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                      <h4 className="text-slate-200 text-sm font-medium truncate group-hover:text-emerald-300 transition-colors">{topic.title}</h4>
                                      <p className="text-slate-500 text-xs truncate mt-0.5">{topic.subtitle}</p>
                                  </div>
                               </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-5 w-full flex justify-center lg:justify-end order-1 lg:order-2 mt-4 lg:mt-0">
                    <ServiceSlider onSelect={handleSendText} />
                </div>
             </div>
          </div>
        )}

        {/* Chat List */}
        <div 
            ref={chatContainerRef}
            className={`absolute inset-0 overflow-y-auto px-4 md:px-8 py-4 scrollbar-hide transition-all duration-500 pb-36
                ${messages.length > 0 ? 'opacity-100 z-20 bg-[#020617]/50' : 'opacity-0 -z-10'}`}
        >
            <div className="max-w-3xl mx-auto space-y-6 pt-4">
                {messages.map((msg) => (
                    <ChatMessageBubble key={msg.id} message={msg} />
                ))}
                {isTyping && (
                   <div className="flex items-center gap-2 text-slate-500 text-sm ml-4 animate-pulse">
                       <Sparkles size={14} />
                       <span>Thinking...</span>
                   </div>
                )}
            </div>
        </div>

        {/* Voice Overlay */}
        <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#020617]/95 backdrop-blur-3xl transition-all duration-500
            ${isConnected || isConnecting ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
             
             <button 
                onClick={handleEndCall}
                className="absolute top-6 right-6 p-3 rounded-full bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
             >
                <X size={24} />
             </button>

             <div className="relative w-full max-w-md flex flex-col items-center justify-center">
                <Visualizer volume={volume} isActive={isConnected && !isMuted} />
                <div className="mt-12 text-center pointer-events-none">
                     <p className="text-emerald-400 font-medium tracking-widest text-xs uppercase animate-pulse">
                        {isConnecting ? 'Connecting...' : (isMuted ? 'Microphone Paused' : 'Listening...')}
                     </p>
                </div>
             </div>

             <div className="mt-16 flex items-center gap-8">
                 <button 
                     onClick={toggleMute}
                     className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300
                         ${isMuted 
                             ? 'bg-slate-800 text-white ring-1 ring-slate-700' 
                             : 'bg-white text-slate-900 ring-4 ring-white/10 hover:scale-110'}`}
                 >
                     {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                 </button>
                 
                 <button 
                     onClick={handleEndCall}
                     className="w-14 h-14 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-500/30 hover:bg-red-600 hover:scale-110 transition-all ring-4 ring-red-500/20"
                 >
                     <PhoneOff size={24} />
                 </button>
             </div>
        </div>

        {/* Bottom Input Area */}
        <div className="absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-[#020617] via-[#020617] via-80% to-transparent pt-12 pb-6 px-4 md:px-6">
            <div className="max-w-3xl mx-auto relative">
                
                {/* Auto-suggestions Popup */}
                {showSuggestions && filteredSuggestions.length > 0 && (
                   <div className="absolute bottom-full mb-3 left-0 right-0 bg-[#0f172a]/95 backdrop-blur-xl border border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-[fadeIn_0.2s_ease-out]">
                       <div className="px-3 py-2 bg-slate-900/50 border-b border-slate-800 flex items-center gap-2">
                          <Lightbulb size={12} className="text-amber-400" />
                          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Suggested for you</span>
                       </div>
                       <div className="py-1">
                          {filteredSuggestions.map((suggestion, idx) => (
                             <button
                                key={idx}
                                onClick={() => selectSuggestion(suggestion)}
                                className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center gap-2 group"
                             >
                                <div className="w-1 h-1 rounded-full bg-slate-600 group-hover:bg-emerald-500"></div>
                                {suggestion}
                             </button>
                          ))}
                       </div>
                   </div>
                )}

                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-[28px] blur opacity-0 group-focus-within:opacity-100 transition duration-500"></div>
                    <div className="relative flex items-end gap-2 p-2 pl-4 rounded-[26px] bg-[#0f172a]/90 backdrop-blur-xl border border-white/10 shadow-2xl transition-all">
                        
                        <button className="p-2 mb-1 rounded-full text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors">
                            <Paperclip size={20} />
                        </button>

                        <div className="flex-1 py-3">
                            <textarea 
                                ref={textareaRef}
                                value={inputText}
                                onChange={handleInputChange}
                                onFocus={handleInputFocus}
                                onBlur={handleInputBlur}
                                onKeyDown={(e) => {
                                    if(e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendText();
                                    }
                                }}
                                placeholder={isConnected ? "Speaking..." : "Ask Sudarshan..."}
                                disabled={isConnected}
                                rows={1}
                                className="w-full bg-transparent border-none outline-none text-slate-100 placeholder-slate-500 text-base resize-none overflow-hidden max-h-[150px] leading-relaxed"
                            />
                        </div>
                        
                        <div className="flex items-end mb-1 gap-2">
                            {/* Char Counter */}
                            <span className="hidden sm:block text-[10px] font-medium text-slate-600 mb-2.5 mr-2">
                                {inputText.length}/400
                            </span>

                            {inputText.trim() ? (
                                <button 
                                    onClick={() => handleSendText()}
                                    className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center hover:scale-105 transition-all shadow-lg shadow-emerald-500/20 z-10"
                                >
                                    <ArrowUp size={20} strokeWidth={2.5} />
                                </button>
                            ) : (
                                <button 
                                    onClick={handleStartCall}
                                    disabled={isConnecting}
                                    className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 z-10
                                        ${isConnecting 
                                            ? 'bg-slate-800 animate-pulse' 
                                            : 'bg-slate-800 text-emerald-400 hover:bg-emerald-500 hover:text-white'}`}
                                >
                                    <Mic size={20} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>

      </main>
    </div>
  );
};

export default App;