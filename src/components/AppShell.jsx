import React from 'react';
import { MessageCircle, Compass, User, Settings } from 'lucide-react';

const AppShell = ({ children, activeView, onViewChange, user }) => {
  const navItems = [
    { id: 'chats', icon: MessageCircle, label: 'Chats' },
    { id: 'discovery', icon: Compass, label: 'Discover' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="bg-surface border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 hidden sm:block">ConnectNow</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            Connect Wallet
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Hidden on mobile when chat is selected */}
        <nav className="w-full sm:w-80 bg-surface border-r border-gray-200 flex flex-col">
          {children}
        </nav>
      </div>

      {/* Bottom Navigation - Mobile Only */}
      <nav className="sm:hidden bg-surface border-t border-gray-200 px-4 py-2">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                  isActive 
                    ? 'text-primary bg-primary/10' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon size={20} />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <nav className="hidden sm:flex sm:w-20 bg-surface border-r border-gray-200 flex-col items-center py-4 space-y-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`p-3 rounded-lg transition-colors ${
                isActive 
                  ? 'text-primary bg-primary/10' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title={item.label}
            >
              <Icon size={20} />
            </button>
          );
        })}
        
        <div className="flex-1"></div>
        
        <button className="p-3 rounded-lg text-gray-500 hover:text-gray-700 transition-colors">
          <Settings size={20} />
        </button>
      </nav>
    </div>
  );
};

export default AppShell;
