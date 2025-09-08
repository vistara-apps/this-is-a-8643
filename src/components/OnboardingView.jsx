import React, { useState } from 'react';
import { ArrowRight, Sparkles, Shield, Users, Zap } from 'lucide-react';
import { useUser } from '../hooks/useUser';
import InterestTag from './InterestTag';

const OnboardingView = () => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    username: '',
    bio: '',
    interests: [],
  });
  const { completeOnboarding } = useUser();

  const interests = [
    'Technology', 'Design', 'Startups', 'AI', 'Web3', 'Gaming',
    'Music', 'Art', 'Photography', 'Travel', 'Fitness', 'Cooking',
    'Books', 'Movies', 'Sports', 'Fashion', 'Science', 'Education'
  ];

  const features = [
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'End-to-end encrypted messaging with ephemeral options'
    },
    {
      icon: Users,
      title: 'Smart Discovery',
      description: 'Find communities and people who share your interests'
    },
    {
      icon: Zap,
      title: 'Creator Tools',
      description: 'Monetize your content and engage with your audience'
    }
  ];

  const handleInterestToggle = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleComplete = () => {
    completeOnboarding(formData);
  };

  if (step === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center animate-fade-in">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Sparkles className="text-white" size={32} />
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to<br />ConnectNow
          </h1>
          
          <p className="text-lg text-gray-600 mb-8">
            Your privately encrypted, discovery-driven social hub
          </p>

          <div className="space-y-4 mb-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex items-center p-3 bg-surface rounded-lg shadow-sm">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mr-3">
                    <Icon className="text-primary" size={20} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-medium text-gray-900">{feature.title}</h3>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setStep(1)}
            className="btn-primary w-full flex items-center justify-center space-x-2"
          >
            <span>Get Started</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-4">
        <div className="max-w-md w-full animate-slide-up">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Create Your Profile
            </h2>
            <p className="text-gray-600">
              Tell us a bit about yourself
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                className="input-field"
                placeholder="johndoe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio (optional)
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                className="input-field resize-none"
                rows="3"
                placeholder="Tell the world about yourself..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setStep(0)}
                className="btn-secondary flex-1"
              >
                Back
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={!formData.username.trim()}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-slide-up">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Choose Your Interests
          </h2>
          <p className="text-gray-600">
            Help us personalize your discovery experience
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {interests.map((interest) => (
              <InterestTag
                key={interest}
                label={interest}
                isSelected={formData.interests.includes(interest)}
                onClick={() => handleInterestToggle(interest)}
                variant="interactive"
              />
            ))}
          </div>

          <div className="text-sm text-gray-500 text-center">
            Selected: {formData.interests.length} interests
          </div>

          <div className="flex space-x-3">
            <button
              onClick={() => setStep(1)}
              className="btn-secondary flex-1"
            >
              Back
            </button>
            <button
              onClick={handleComplete}
              disabled={formData.interests.length === 0}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Complete Setup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingView;