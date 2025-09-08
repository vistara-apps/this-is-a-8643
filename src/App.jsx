import React, { useState, useEffect } from 'react';
import { PrivyProvider } from '@privy-io/react-auth';
import { Toaster } from 'react-hot-toast';
import { privyConfig } from './services/privy';
import { UserProvider } from './contexts/UserContext';
import { MessagingProvider } from './contexts/MessagingContext';
import AppShell from './components/AppShell';
import ChatView from './components/ChatView';
import DiscoveryView from './components/DiscoveryView';
import ProfileView from './components/ProfileView';
import OnboardingView from './components/OnboardingView';
import { useUser } from './contexts/UserContext';

// Main App Component with Providers
function App() {
  return (
    <PrivyProvider
      appId={privyConfig.appId}
      config={privyConfig.config}
    >
      <UserProvider>
        <MessagingProvider>
          <AppContent />
          
          {/* Toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'hsl(0, 0%, 100%)',
                color: 'hsl(220, 15%, 20%)',
                border: '1px solid hsl(220, 15%, 90%)',
                borderRadius: '10px',
                boxShadow: '0 8px 24px hsla(0, 0%, 0%, 0.12)',
              },
            }}
          />
        </MessagingProvider>
      </UserProvider>
    </PrivyProvider>
  );
}

// App Content Component (uses contexts)
function AppContent() {
  const [activeView, setActiveView] = useState('chats');
  const [selectedChat, setSelectedChat] = useState(null);
  const { user, authenticated, loading } = useUser();

  // Show loading while initializing
  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ConnectNow...</p>
        </div>
      </div>
    );
  }

  // Show onboarding if user isn't authenticated
  if (!authenticated) {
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
    <div className="min-h-screen bg-bg">
      <AppShell 
        activeView={activeView}
        onViewChange={setActiveView}
        user={user}
      >
        {renderMainContent()}
      </AppShell>
    </div>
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
