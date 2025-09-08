import React from 'react';
import { Clock, Check, CheckCheck } from 'lucide-react';

const ChatMessage = ({ message, variant = 'received', isEphemeral = false }) => {
  const isSent = variant === 'sent';
  
  return (
    <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md ${isSent ? 'order-2' : 'order-1'}`}>
        <div
          className={`px-4 py-2 rounded-lg ${
            isSent
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-900'
          } ${isEphemeral ? 'border-2 border-dashed border-orange-300' : ''}`}
        >
          <p className="text-sm">{message.content}</p>
          
          {/* Media placeholder for future implementation */}
          {message.type === 'image' && (
            <div className="mt-2 w-48 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
              <span className="text-gray-500 text-sm">Image</span>
            </div>
          )}
        </div>
        
        <div className={`flex items-center mt-1 space-x-1 ${isSent ? 'justify-end' : 'justify-start'}`}>
          {isEphemeral && (
            <Clock size={12} className="text-orange-500" />
          )}
          <span className="text-xs text-gray-500">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {isSent && (
            <CheckCheck size={12} className="text-primary" />
          )}
        </div>
      </div>
      
      {!isSent && (
        <div className="order-0 mr-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-sm">
            {message.senderAvatar || '👤'}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatMessage;