import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../services/privy';
import { userService } from '../services/supabase';
import { airstackService } from '../services/airstack';
import { stripeService } from '../services/stripe';
import { walletService } from '../services/turnkey';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const { authenticated, user: privyUser, ready } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [onchainProfile, setOnchainProfile] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [stripeCustomer, setStripeCustomer] = useState(null);

  // Initialize user data when authenticated
  useEffect(() => {
    if (ready && authenticated && privyUser) {
      initializeUser();
    } else if (ready && !authenticated) {
      setUser(null);
      setOnchainProfile(null);
      setWallet(null);
      setStripeCustomer(null);
      setLoading(false);
    }
  }, [ready, authenticated, privyUser]);

  const initializeUser = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get or create user in Supabase
      let userData = null;
      const { data: existingUser } = await userService.getUserById(privyUser.id);
      
      if (existingUser) {
        userData = existingUser;
      } else {
        // Create new user
        const newUserData = {
          user_id: privyUser.id,
          username: privyUser.email?.address?.split('@')[0] || `user_${privyUser.id.slice(-6)}`,
          email: privyUser.email?.address,
          wallet_address: privyUser.wallet?.address,
          profile_picture_url: privyUser.google?.profilePictureUrl || '',
          bio: '',
          interests: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data: createdUser } = await userService.createUser(newUserData);
        userData = createdUser;
      }

      setUser(userData);

      // Load additional data in parallel
      await Promise.all([
        loadOnchainProfile(userData.wallet_address),
        loadWalletData(privyUser.id),
        loadStripeCustomer(userData.email, userData.username),
      ]);

    } catch (err) {
      console.error('Error initializing user:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadOnchainProfile = async (walletAddress) => {
    if (!walletAddress) return;

    try {
      const profile = await airstackService.getUserProfile(walletAddress);
      setOnchainProfile(profile);

      // Auto-update interests based on onchain activity
      if (profile && user) {
        const interests = await airstackService.analyzeUserInterests(walletAddress);
        if (interests.length > 0) {
          await updateUserProfile({ interests });
        }
      }
    } catch (err) {
      console.warn('Could not load onchain profile:', err);
    }
  };

  const loadWalletData = async (userId) => {
    try {
      // Create or get wallet for user
      const walletData = await walletService.createWallet(userId);
      setWallet(walletData);
    } catch (err) {
      console.warn('Could not load wallet data:', err);
    }
  };

  const loadStripeCustomer = async (email, name) => {
    if (!email) return;

    try {
      // Create Stripe customer if needed
      const customer = await stripeService.createCustomer(email, name, {
        user_id: privyUser.id,
      });
      setStripeCustomer(customer);
    } catch (err) {
      console.warn('Could not load Stripe customer:', err);
    }
  };

  const updateUserProfile = async (updates) => {
    if (!user) return;

    try {
      const { data: updatedUser } = await userService.updateUser(user.user_id, updates);
      setUser(updatedUser);
      return updatedUser;
    } catch (err) {
      console.error('Error updating user profile:', err);
      throw err;
    }
  };

  const refreshOnchainData = async () => {
    if (!user?.wallet_address) return;

    try {
      await loadOnchainProfile(user.wallet_address);
    } catch (err) {
      console.error('Error refreshing onchain data:', err);
    }
  };

  const getUserAnalytics = async () => {
    if (!user?.wallet_address) return null;

    try {
      return await airstackService.getCreatorAnalytics(user.wallet_address);
    } catch (err) {
      console.error('Error fetching user analytics:', err);
      return null;
    }
  };

  const findCommonInterests = async (otherUserAddress) => {
    if (!user?.wallet_address || !otherUserAddress) return [];

    try {
      return await airstackService.findCommonInterests(user.wallet_address, otherUserAddress);
    } catch (err) {
      console.error('Error finding common interests:', err);
      return [];
    }
  };

  const value = {
    // User data
    user,
    onchainProfile,
    wallet,
    stripeCustomer,
    
    // Loading states
    loading,
    error,
    authenticated,
    ready,
    
    // Actions
    updateUserProfile,
    refreshOnchainData,
    getUserAnalytics,
    findCommonInterests,
    
    // Computed values
    isCreator: user?.interests?.includes('Creator') || (onchainProfile?.socials?.length > 0),
    hasWallet: !!wallet,
    hasStripeCustomer: !!stripeCustomer,
    displayName: user?.username || privyUser?.email?.address?.split('@')[0] || 'User',
    profileImage: user?.profile_picture_url || onchainProfile?.socials?.[0]?.profileImage || '',
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
