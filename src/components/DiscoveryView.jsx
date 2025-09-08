import React, { useState } from 'react';
import { Search, Filter, Users, MapPin, Sparkles } from 'lucide-react';
import InterestTag from './InterestTag';
import DiscoveryFeedItem from './DiscoveryFeedItem';

const DiscoveryView = ({ onChatSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedInterests, setSelectedInterests] = useState([]);

  const filters = [
    { id: 'all', label: 'All', icon: Sparkles },
    { id: 'people', label: 'People', icon: Users },
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'nearby', label: 'Nearby', icon: MapPin },
  ];

  const interests = [
    'Technology', 'Design', 'Startups', 'AI', 'Web3', 'Gaming', 'Music', 'Art'
  ];

  const discoveryItems = [
    {
      id: '1',
      type: 'user',
      name: 'Emily Chen',
      bio: 'AI researcher passionate about ethical technology',
      avatar: '👩‍🔬',
      interests: ['AI', 'Technology', 'Startups'],
      isOnline: true,
      mutualConnections: 3
    },
    {
      id: '2',
      type: 'group',
      name: 'Web3 Builders',
      description: 'Building the decentralized future together',
      avatar: '🌐',
      memberCount: 147,
      interests: ['Web3', 'Technology', 'Startups'],
      recentActivity: '5 new posts today'
    },
    {
      id: '3',
      type: 'user',
      name: 'Marcus Johnson',
      bio: 'Designer crafting beautiful digital experiences',
      avatar: '👨‍🎨',
      interests: ['Design', 'Art', 'Technology'],
      isOnline: false,
      mutualConnections: 1
    },
    {
      id: '4',
      type: 'group',
      name: 'Music Producers',
      description: 'Share beats, get feedback, collaborate',
      avatar: '🎵',
      memberCount: 89,
      interests: ['Music', 'Art'],
      recentActivity: '12 tracks shared this week'
    }
  ];

  const filteredItems = discoveryItems.filter(item => {
    if (activeFilter !== 'all' && 
        ((activeFilter === 'people' && item.type !== 'user') ||
         (activeFilter === 'groups' && item.type !== 'group'))) {
      return false;
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!item.name.toLowerCase().includes(query) &&
          !(item.bio || item.description || '').toLowerCase().includes(query)) {
        return false;
      }
    }

    if (selectedInterests.length > 0) {
      return selectedInterests.some(interest => 
        item.interests?.includes(interest)
      );
    }

    return true;
  });

  const handleInterestToggle = (interest) => {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleConnect = (item) => {
    if (item.type === 'user') {
      // Create a chat with this user
      const chat = {
        id: item.id,
        name: item.name,
        avatar: item.avatar,
        isOnline: item.isOnline,
        lastMessage: '',
        timestamp: 'now',
        unread: 0,
      };
      onChatSelect(chat);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">Discover</h1>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search people, groups, interests..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 mb-4 overflow-x-auto">
          {filters.map((filter) => {
            const Icon = filter.icon;
            return (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  activeFilter === filter.id
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon size={16} />
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interest Filters */}
        <div className="flex flex-wrap gap-2">
          {interests.map((interest) => (
            <InterestTag
              key={interest}
              label={interest}
              isSelected={selectedInterests.includes(interest)}
              onClick={() => handleInterestToggle(interest)}
              variant="interactive"
            />
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredItems.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="text-gray-400" size={24} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-600">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <DiscoveryFeedItem
                key={item.id}
                item={item}
                variant={item.type}
                onConnect={() => handleConnect(item)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoveryView;