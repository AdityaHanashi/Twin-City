import React, { useState } from 'react';
import BotChat from '../BotChat';

const AIAssistant = () => {
  const [messages, setMessages] = useState([]);

  const suggestions = [
    "Report issue",
    "Track issue",
    "Transport queries",
    "Public utilities",
    "Women safety"
  ];

  const processBotResponse = (query) => {
    let response = "I am processing your query across the grid network. Currently, my capabilities are in demo mode.";

    const q = query.toLowerCase();
    if (q.includes("report")) response = "To report an issue, navigate to the Public Utilities tab or specify the transit mode if it's transport related.";
    if (q.includes("track")) response = "Please provide your Ticket ID (#SYS-XXXX) to retrieve live tracking telemetry.";
    if (q.includes("transport")) response = "The transport grid operates at 94% efficiency today. Any specific route you need?";
    if (q.includes("safety")) response = "Your safety is paramount. The Safety Protocol module provides SOS and automated safe-route calculations.";

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'bot', content: response }]);
    }, 800);
  };

  const handleSendMessage = (text) => {
    setMessages(prev => [...prev, { sender: 'user', content: text }]);
    processBotResponse(text);
  };

  const handleSuggestion = (sug) => {
    handleSendMessage(sug);
  };

  return (
    <div className="h-full flex flex-col pt-4">
      <div className="mb-4">
        <h1 className="text-4xl font-extrabold mb-1 flex items-center gap-2">
          Central <span className="text-brand-blue">AI</span> Core
        </h1>
        <p className="text-gray-400 font-light text-sm">Unified NLP interface for platform interaction.</p>
      </div>

      <div className="flex-1">
        <BotChat 
          introMessage="I am the central AI matrix for the Twin City grid. How can I assist you with city navigation or telemetry today?"
          suggestions={suggestions}
          messages={messages}
          onSendMessage={handleSendMessage}
          onSuggestionClick={handleSuggestion}
        />
      </div>
    </div>
  );
};

export default AIAssistant;
