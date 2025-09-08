import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, Paperclip, Smile, Clock, DollarSign, MoreVertical } from 'lucide-react';
import ChatMessage from './ChatMessage';
import PaymentButton from './PaymentButton';

const ChatView = ({ chat, onBack }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      senderId: chat.id,
      content: "Hey! Just saw your latest project 🔥",
      timestamp: new Date(Date.now() - 120000),
      type: 'text'
    },
    {
      id: '2',
      senderId: 'current-user',
      content: "Thanks! It was quite challenging but worth it",
      timestamp: new Date(Date.now() - 60000),
      type: 'text'
    },
    {
      id: '3',
      senderId: chat.id,
      content: "Would love to collaborate on something similar",
      timestamp: new Date(Date.now() - 30000),
      type: 'text'
    }
  ]);
  const [isEphemeral, setIsEphemeral] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!message.trim()) return;

    const newMessage = {
      id: Date.now().toString(),
      senderId: 'current-user',
      content: message.trim(),
      timestamp: new Date(),
      type: 'text',
      isEphemeral: isEphemeral
    };

    setMessages(prev => [...prev, newMessage]);
    setMessage('');
    setIsEphemeral(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <div className="bg-surface border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="sm:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-lg">
              {chat.avatar}
            </div>
            {chat.isOnline && !chat.isGroup && (
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            )}
          </div>
          
          <div>
            <h3 className="font-medium text-gray-900">{chat.name}</h3>
            <p className="text-sm text-gray-500">
              {chat.isGroup ? `${Math.floor(Math.random() * 50) + 10} members` : 
               chat.isOnline ? 'Online' : 'Last seen 2h ago'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <PaymentButton
            variant="tip"
            onClick={() => setShowPayment(true)}
          />
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            variant={msg.senderId === 'current-user' ? 'sent' : 'received'}
            isEphemeral={msg.isEphemeral}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-surface border-t border-gray-200 p-4">
        {isEphemeral && (
          <div className="mb-2 flex items-center space-x-2 text-sm text-orange-600">
            <Clock size={16} />
            <span>Ephemeral message - will disappear in 24h</span>
            <button
              onClick={() => setIsEphemeral(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
          </div>
        )}
        
        <div className="flex items-end space-x-3">
          <div className="flex space-x-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Paperclip size={20} className="text-gray-500" />
            </button>
            <button
              onClick={() => setIsEphemeral(!isEphemeral)}
              className={`p-2 rounded-lg transition-colors ${
                isEphemeral ? 'bg-orange-100 text-orange-600' : 'hover:bg-gray-100 text-gray-500'
              }`}
            >
              <Clock size={20} />
            </button>
          </div>
          
          <div className="flex-1 relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              rows="1"
              style={{ minHeight: '44px', maxHeight: '120px' }}
            />
          </div>
          
          <button
            onClick={handleSendMessage}
            disabled={!message.trim()}
            className="p-3 bg-primary text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal
          recipient={chat.name}
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  );
};

// Payment Modal Component
function PaymentModal({ recipient, onClose }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      onClose();
      // Show success message
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-surface rounded-lg p-6 w-full max-w-sm animate-slide-up">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Send Payment to {recipient}
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (USDC)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field"
              placeholder="0.00"
              step="0.01"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Note (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="input-field"
              placeholder="What's this for?"
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={isProcessing}
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={!amount || isProcessing}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatView;