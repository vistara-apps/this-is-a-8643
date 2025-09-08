import { useState, useEffect } from 'react';

export function useUser() {
  const [user, setUser] = useState({
    id: '1',
    username: 'johndoe',
    profilePictureUrl: '',
    bio: 'Building the future, one line of code at a time 🚀',
    interests: ['Technology', 'Design', 'Startups', 'AI'],
    createdAt: new Date().toISOString(),
  });

  const [isOnboarded, setIsOnboarded] = useState(() => {
    return localStorage.getItem('connectnow_onboarded') === 'true';
  });

  const completeOnboarding = (userData) => {
    setUser({ ...user, ...userData });
    setIsOnboarded(true);
    localStorage.setItem('connectnow_onboarded', 'true');
  };

  return {
    user,
    isOnboarded,
    completeOnboarding,
    setUser,
  };
}