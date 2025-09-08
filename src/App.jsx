import React, { useState, useEffect } from 'react';
import AppShell from './components/AppShell';
import ChatView from './components/ChatView';
import DiscoveryView from './components/DiscoveryView';
import ProfileView from './components/ProfileView';
import OnboardingView from './components/OnboardingView';
import { useUser } from './hooks/useUser';

function App() {
  const [activeView, setActiveView] = useState('chats');
  const [selectedChat, setSelectedChat] = useState(null);
  const { user, isOnboarded } = useUser();

  // Show onboarding if user hasn't completed it
  if (!isOnboarded) {
    return <OnboardingView />;
  }

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    setActiveView('chat');
  };

  const handleBackToChats = () => {
    setSelectedChat(null);
    setActiveView('chats');
  };

  const renderMainContent = () => {
    if (selectedChat) {
      return (
        <ChatView 
          chat={selectedChat} 
          onBack={handleBackToChats}
        />
      );
    }

    switch (activeView) {
      case 'discovery':
        return <DiscoveryView onChatSelect={handleChatSelect} />;
      case 'profile':
        return <ProfileView />;
      default:
        return (
          <div className="flex-1 flex flex-col">
            <ChatList onChatSelect={handleChatSelect} />
          </div>
        );
    }
  };

  return (
    <AppShell 
      activeView={activeView}
      onViewChange={setActiveView}
      user={user}
    >
      {renderMainContent()}
    </AppShell>
  );
}

// Chat List Component
function ChatList({ onChatSelect }) {
  const [chats] = useState([
    {
      id: '1',
      name: 'Sarah Chen',
      lastMessage: 'Hey! Just saw your latest project 🔥',
      timestamp: '2m ago',
      unread: 2,
      avatar: '👩‍💻',
      isOnline: true,
    },
    {
      id: '2',
      name: 'Design Collective',
      lastMessage: 'Anyone up for a design challenge?',
      timestamp: '15m ago',
      unread: 0,
      avatar: '🎨',
      isGroup: true,
    },
    {
      id: '3',
      name: 'Alex Rodriguez',
      lastMessage: 'Thanks for the tip! Really appreciate it 💙',
      timestamp: '1h ago',
      unread: 0,
      avatar: '👨‍🚀',
      isOnline: false,
    },
    {
      id: '4',
      name: 'Tech Innovators',
      lastMessage: 'New startup idea discussion happening now',
      timestamp: '2h ago',
      unread: 5,
      avatar: '🚀',
      isGroup: true,
    },
  ]);

  return (
    <div className="flex-1 overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-2xl font-semibold text-gray-900">Messages</h1>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {chats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => onChatSelect(chat)}
            className="flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 transition-colors"
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl">
                {chat.avatar}
              </div>
              {chat.isOnline && !chat.isGroup && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            
            <div className="ml-3 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-900 truncate">
                  {chat.name}
                </h3>
                <span className="text-xs text-gray-500">{chat.timestamp}</span>
              </div>
              <p className="text-sm text-gray-600 truncate mt-1">
                {chat.lastMessage}
              </p>
            </div>
            
            {chat.unread > 0 && (
              <div className="ml-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {chat.unread}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;