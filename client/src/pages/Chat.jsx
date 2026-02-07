import { useState, useEffect, useRef } from 'react';
import ChatMessage from '../components/ChatMessage';
import Disclaimer from '../components/Disclaimer';
import { api } from '../services/api';

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "Namaste! I'm **Prakriti**, your guide to Indian ethnobotanical knowledge. Ask me about medicinal plants, their traditional uses, bioelectric properties, or I can suggest a plant for an ailment. Type **help** to see all I can do!",
      plants: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    api.getSuggestions().then((data) => setSuggestions(data.suggestions)).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text) {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await api.sendMessage(userMsg);
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: response.text, plants: response.plants || [] },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Sorry, I encountered an error. Please try again.', plants: [] },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage();
  }

  function handleSuggestion(suggestion) {
    sendMessage(suggestion);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col" style={{ height: 'calc(100vh - 64px - 100px)' }}>
      <div className="mb-4">
        <h1 className="font-display text-2xl font-semibold">AI Plant Knowledge Assistant</h1>
        <p className="text-gray-500 text-sm">Ask about Indian medicinal plants, remedies, and bioelectric properties</p>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-gray-50 rounded-xl p-4 space-y-4 min-h-0">
        {messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} />
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-leaf-100 flex items-center justify-center text-sm flex-shrink-0">
              &#127807;
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-sm">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.slice(0, 5).map((s) => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              className="text-xs bg-white border border-leaf-200 text-leaf-700 px-3 py-1.5 rounded-full hover:bg-leaf-50 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a plant, ailment, or property..."
          className="input-field flex-1"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="btn-primary disabled:opacity-50 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          Send
        </button>
      </form>

      {/* Disclaimer */}
      <div className="mt-3">
        <Disclaimer />
      </div>
    </div>
  );
}
