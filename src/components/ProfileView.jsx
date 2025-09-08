import React, { useState } from 'react';
import { Edit, Settings, Star, Users, MessageCircle, DollarSign } from 'lucide-react';
import { useUser } from '../hooks/useUser';
import InterestTag from './InterestTag';
import PaymentButton from './PaymentButton';

const ProfileView = () => {
  const { user, setUser } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    bio: user.bio,
    interests: [...user.interests]
  });

  const stats = [
    { label: 'Connections', value: '247', icon: Users },
    { label: 'Messages', value: '1.2k', icon: MessageCircle },
    { label: 'Tips Received', value: '$156', icon: DollarSign },
  ];

  const allInterests = [
    'Technology', 'Design', 'Startups', 'AI', 'Web3', 'Gaming',
    'Music', 'Art', 'Photography', 'Travel', 'Fitness', 'Cooking',
    'Books', 'Movies', 'Sports', 'Fashion', 'Science', 'Education'
  ];

  const handleSave = () => {
    setUser({ ...user, ...editData });
    setIsEditing(false);
  };

  const handleInterestToggle = (interest) => {
    setEditData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings size={20} className="text-gray-500" />
          </button>
        </div>
      </div>

      {/* Profile Content */}
      <div className="p-4 space-y-6">
        {/* Profile Header */}
        <div className="text-center">
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              👤
            </div>
            <button className="absolute bottom-4 right-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center">
              <Edit size={14} />
            </button>
          </div>
          
          <h2 className="text-xl font-semibold text-gray-900 mb-2">@{user.username}</h2>
          
          {isEditing ? (
            <div className="space-y-3">
              <textarea
                value={editData.bio}
                onChange={(e) => setEditData(prev => ({ ...prev, bio: e.target.value }))}
                className="input-field resize-none text-center"
                rows="2"
                placeholder="Tell the world about yourself..."
              />
              <div className="flex space-x-2 justify-center">
                <button onClick={handleSave} className="btn-primary text-sm">
                  Save
                </button>
                <button 
                  onClick={() => setIsEditing(false)} 
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-gray-600 mb-3">{user.bio}</p>
              <button
                onClick={() => setIsEditing(true)}
                className="text-primary text-sm hover:text-blue-600 transition-colors"
              >
                Edit Profile
              </button>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="card text-center">
                <Icon className="text-primary mx-auto mb-2" size={20} />
                <div className="text-lg font-semibold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Creator Tools */}
        <div className="card">
          <h3 className="font-medium text-gray-900 mb-3 flex items-center">
            <Star className="text-accent mr-2" size={18} />
            Creator Tools
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Enable tips</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Exclusive content</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <PaymentButton variant="tip" onClick={() => {}} />
          </div>
        </div>

        {/* Interests */}
        <div className="card">
          <h3 className="font-medium text-gray-900 mb-3">Interests</h3>
          {isEditing ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {allInterests.map((interest) => (
                  <InterestTag
                    key={interest}
                    label={interest}
                    isSelected={editData.interests.includes(interest)}
                    onClick={() => handleInterestToggle(interest)}
                    variant="interactive"
                  />
                ))}
              </div>
              <div className="text-sm text-gray-500">
                Selected: {editData.interests.length} interests
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {user.interests.map((interest) => (
                <InterestTag key={interest} label={interest} />
              ))}
            </div>
          )}
        </div>

        {/* Privacy Settings */}
        <div className="card">
          <h3 className="font-medium text-gray-900 mb-3">Privacy</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Show online status</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Location-based discovery</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">End-to-end encryption</span>
              <span className="text-sm text-green-600 font-medium">Always On</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;