import React from 'react';
import { ChatMessage, SpeakerType } from '../types';
import { User, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  message: ChatMessage;
}

const ChatMessageBubble: React.FC<Props> = ({ message }) => {
  const isUser = message.role === SpeakerType.USER;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'} animate-[fadeIn_0.3s_ease-out]`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border shadow-lg
            ${isUser 
                ? 'bg-slate-800 border-slate-700 text-slate-300' 
                : 'bg-gradient-to-br from-emerald-600 to-teal-700 border-emerald-500/30 text-white shadow-emerald-500/20'
            }`}>
          {isUser ? <User size={14} /> : <Sparkles size={14} />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0`}>
          <div className={`px-5 py-3.5 text-sm md:text-base leading-relaxed backdrop-blur-md border shadow-sm
            ${isUser 
              ? 'bg-[#1e293b]/90 border-slate-700 text-slate-100 rounded-2xl rounded-tr-sm' 
              : 'bg-[#0f172a]/80 border-slate-800 text-slate-200 rounded-2xl rounded-tl-sm'
            }`}>
             <div className="prose prose-invert prose-sm max-w-none break-words">
                 <ReactMarkdown
                   components={{
                     // Custom renderer for links to create "Buttons"
                     a: ({node, ...props}) => {
                        const text = String(props.children);
                        const isButton = /^(Buy|Pay|Order|Get|Start)/i.test(text);
                        
                        if (isButton) {
                            return (
                                <a 
                                  {...props} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="inline-flex items-center gap-2 px-5 py-2.5 my-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold shadow-lg shadow-emerald-900/40 hover:scale-105 hover:shadow-emerald-500/30 transition-all no-underline"
                                >
                                   {props.children}
                                   <ArrowRight size={16} />
                                </a>
                            );
                        }
                        return (
                           <a {...props} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4 decoration-emerald-500/30">
                              {props.children}
                           </a>
                        );
                     }
                   }}
                 >
                    {message.text}
                 </ReactMarkdown>
             </div>
          </div>
          {/* Status Indicator */}
          {!message.isFinal && (
             <span className="text-xs text-emerald-400/70 mt-1.5 flex items-center gap-1 ml-2">
                <span className="w-1 h-1 bg-current rounded-full animate-bounce"></span>
                <span className="w-1 h-1 bg-current rounded-full animate-bounce [animation-delay:0.1s]"></span>
                <span className="w-1 h-1 bg-current rounded-full animate-bounce [animation-delay:0.2s]"></span>
             </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessageBubble;