import React from 'react';
import { Users, MessageCircle, UserPlus } from 'lucide-react';
import InterestTag from './InterestTag';

const DiscoveryFeedItem = ({ item, variant = 'user', onConnect }) => {
  const isUser = variant === 'user';

  return (
    <div className="card hover:shadow-lg transition-shadow cursor-pointer">
      <div className="flex items-start space-x-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl">
            {item.avatar}
          </div>
          {isUser && item.isOnline && (
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-gray-900 truncate">{item.name}</h3>
            <button
              onClick={onConnect}
              className="btn-primary text-sm py-1 px-3 flex items-center space-x-1"
            >
              {isUser ? (
                <>
                  <UserPlus size={14} />
                  <span>Connect</span>
                </>
              ) : (
                <>
                  <Users size={14} />
                  <span>Join</span>
                </>
              )}
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-3">
            {isUser ? item.bio : item.description}
          </p>

          {/* Stats */}
          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
            {isUser ? (
              <>
                {item.mutualConnections > 0 && (
                  <span>{item.mutualConnections} mutual connections</span>
                )}
                <span>{item.isOnline ? 'Online' : 'Offline'}</span>
              </>
            ) : (
              <>
                <span>{item.memberCount} members</span>
                <span>{item.recentActivity}</span>
              </>
            )}
          </div>

          {/* Interests */}
          {item.interests && (
            <div className="flex flex-wrap gap-1">
              {item.interests.slice(0, 3).map((interest) => (
                <InterestTag key={interest} label={interest} />
              ))}
              {item.interests.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{item.interests.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscoveryFeedItem;