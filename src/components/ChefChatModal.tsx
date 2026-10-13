import React, { useState, useEffect, useRef } from 'react';
import { Send, Shield, Sparkles, CheckCheck, MessageSquare, ChefHat } from 'lucide-react';
import { Chef, Message } from '../types';
import { getMessagesForChef, saveMessage } from '../services/storage';
import { sounds } from '../services/sound';

interface ChefChatModalProps {
  chef: Chef;
  isOpen: boolean;
  onClose: () => void;
}

export const ChefChatModal: React.FC<ChefChatModalProps> = ({
  chef,
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isChefTyping, setIsChefTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMessages(getMessagesForChef(chef.id));
    }
  }, [isOpen, chef.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChefTyping]);

  if (!isOpen) return null;

  const quickQuestions = [
    'Can we adjust spice level for mild eaters?',
    'Do you bring your own charcoal jiko & cutlery?',
    'Can you cater Halal and 2 vegetarian guests?',
    'What time do you arrive before serving?',
  ];

  const handleSendMessage = (textToSend: string) => {
    if (!textToSend.trim()) return;

    sounds.playTap();
    const newMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      chefId: chef.id,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: true,
    };

    saveMessage(newMsg);
    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    // Simulate Chef Typing and Authentic Reply!
    setIsChefTyping(true);
    setTimeout(() => {
      setIsChefTyping(false);
      sounds.playMpesaPrompt();

      let reply = `Niaje! Asante for checking in. Absolutely, I customize every detail for your crowd. What is your planned venue and guest count?`;

      const lower = textToSend.toLowerCase();
      if (lower.includes('spice')) {
        reply = `Niaje! Yes, 100%! We prepare a mild aromatic coconut base for everyone, and serve our fiery house Pili Pili ya Kukaanga in separate ceramic dip bowls so guests customize their own heat!`;
      } else if (lower.includes('charcoal') || lower.includes('jiko') || lower.includes('cutlery')) {
        reply = `Sasa! Yes, I bring my own heavy-duty portable jiko, artisanal acacia charcoal, carving board, and eco-friendly craft bowls. All you need to provide is running water and a prep table!`;
      } else if (lower.includes('halal') || lower.includes('vegetarian')) {
        reply = `Habari! All our meats are strictly Halal certified from trusted Nairobi abattoirs. For the vegetarians, I prepare a rich creamed Managu & Coconut Yellow Dondo pot that meat-eaters end up stealing!`;
      } else if (lower.includes('arrive') || lower.includes('time')) {
        reply = `I always arrive 2.5 hours before your serving time to fire up the embers, marinate fresh cuts, and start the slow-steamed pilau cauldron so everything is piping hot on schedule!`;
      }

      const chefReply: Message = {
        id: 'msg-chef-' + Date.now(),
        sender: 'chef',
        chefId: chef.id,
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: true,
      };

      saveMessage(chefReply);
      setMessages((prev) => [...prev, chefReply]);
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full h-[620px] max-h-[90vh] overflow-hidden shadow-2xl border border-stone-200 flex flex-col justify-between animate-in fade-in zoom-in-95">
        
        {/* Chat Header */}
        <div className="p-4 bg-stone-900 text-white flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={chef.avatar}
                alt={chef.name}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-amber-400"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-stone-900"></span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm text-white font-display">{chef.name}</h3>
                <span title="Secure Encrypted Channel">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                Online · Typical reply within 2 minutes
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-stone-400 hover:text-white p-1 text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Security badge banner */}
        <div className="bg-stone-100 px-4 py-1.5 border-b border-stone-200 text-[10px] text-stone-600 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Shield className="w-3 h-3 text-emerald-600" />
            <span>Kibandaksi Direct Chef Verification & Escrow Protected</span>
          </span>
          <span className="text-stone-500 font-mono">ENCRYPTED</span>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50/50">
          {messages.map((m) => {
            const isMe = m.sender === 'user';

            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                    isMe
                      ? 'bg-stone-900 text-white rounded-br-xs'
                      : 'bg-white text-stone-800 border border-stone-200 rounded-bl-xs'
                  }`}
                >
                  <p>{m.text}</p>
                </div>

                <div className="flex items-center gap-1 text-[10px] text-stone-400 mt-1 px-1">
                  <span>{m.timestamp}</span>
                  {isMe && <CheckCheck className="w-3 h-3 text-emerald-600" />}
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isChefTyping && (
            <div className="flex items-center gap-2 text-xs text-stone-500 bg-white px-3 py-2 rounded-xl border border-stone-200 w-fit">
              <ChefHat className="w-4 h-4 text-amber-500 animate-bounce" />
              <span>{chef.name} is typing consultation...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Question Chips */}
        <div className="p-2.5 bg-stone-100/70 border-t border-stone-200 overflow-x-auto scrollbar-none flex items-center gap-1.5">
          {quickQuestions.map((q) => (
            <button
              key={q}
              onClick={() => handleSendMessage(q)}
              className="text-[11px] bg-white hover:bg-stone-200/80 text-stone-700 px-2.5 py-1 rounded-full border border-stone-200 whitespace-nowrap cursor-pointer transition-colors shadow-2xs"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="p-3 bg-white border-t border-stone-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Message ${chef.name} about menus, dates or headcounts...`}
            className="flex-1 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer transition-all active:scale-95 shadow-xs"
          >
            <Send className="w-4 h-4 text-amber-400" />
          </button>
        </form>
      </div>
    </div>
  );
};
