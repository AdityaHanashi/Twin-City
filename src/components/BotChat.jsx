import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { motion } from 'framer-motion';

const BotChat = ({ introMessage, suggestions, messages, onSendMessage, onSuggestionClick }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-black/40 border border-white/10 rounded-2xl overflow-hidden relative shadow-[0_0_20px_rgba(255,255,255,0.02)]">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 custom-scrollbar">
        {/* Intro */}
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-brand-accent/20 flex items-center justify-center border border-brand-accent/50 shrink-0">
            <Bot className="text-brand-accent" size={20} />
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-gray-200">
            {introMessage}
          </div>
        </div>

        {/* Suggestion Chips */}
        {suggestions && suggestions.length > 0 && messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pl-14">
            {suggestions.map((sug, i) => (
              <button 
                key={i} 
                onClick={() => onSuggestionClick(sug)}
                className="px-3 py-1.5 bg-white/5 hover:bg-brand-accent/20 border border-white/10 hover:border-brand-accent/50 rounded-full text-xs font-medium transition-all text-gray-300 hover:text-white"
              >
                {sug}
              </button>
            ))}
          </div>
        )}

        {/* Chat History */}
        {messages.map((msg, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-start gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center border shrink-0 ${msg.sender === 'user' ? 'bg-brand-blue/20 border-brand-blue/50' : 'bg-brand-accent/20 border-brand-accent/50'}`}>
              {msg.sender === 'user' ? <User className="text-brand-blue" size={20} /> : <Bot className="text-brand-accent" size={20} />}
            </div>
            <div className={`px-4 py-3 text-sm rounded-2xl max-w-[85%] ${msg.sender === 'user' ? 'bg-brand-blue/20 border border-brand-blue/30 rounded-tr-none text-white' : 'bg-white/5 border border-white/10 rounded-tl-none text-gray-200'}`}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/10 bg-black/60 backdrop-blur-md">
         <form onSubmit={handleSubmit} className="flex items-center gap-3 relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query the system network..." 
              className="flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-brand-accent transition-colors"
            />
            <button 
              type="submit"
              disabled={!input.trim()}
              className="w-12 h-12 bg-white text-black hover:bg-gray-200 disabled:bg-white/20 disabled:text-gray-500 rounded-xl flex items-center justify-center transition-colors absolute right-1"
            >
              <Send size={18} className="translate-x-[-1px] translate-y-[1px]" />
            </button>
         </form>
      </div>
    </div>
  );
};

export default BotChat;
