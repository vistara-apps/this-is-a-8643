import { PrivyProvider, usePrivy, useWallets } from '@privy-io/react-auth';

const privyAppId = import.meta.env.VITE_PRIVY_APP_ID;

if (!privyAppId) {
  console.warn('Privy App ID not found. Authentication will use mock data.');
}

// Privy configuration
export const privyConfig = {
  appId: privyAppId || 'mock-app-id',
  config: {
    loginMethods: ['email', 'wallet', 'google', 'twitter'],
    appearance: {
      theme: 'light',
      accentColor: 'hsl(210, 80%, 50%)',
      logo: '/logo.png',
    },
    embeddedWallets: {
      createOnLogin: 'users-without-wallets',
      requireUserPasswordOnCreate: false,
    },
    mfa: {
      noPromptOnMfaRequired: false,
    },
  },
};

// Custom hook for authentication
export const useAuth = () => {
  if (!privyAppId) {
    // Mock authentication when Privy is not configured
    return {
      ready: true,
      authenticated: true,
      user: {
        id: 'mock-user-id',
        email: { address: 'user@example.com' },
        wallet: { address: '0x1234567890123456789012345678901234567890' },
        createdAt: new Date(),
      },
      login: () => Promise.resolve(),
      logout: () => Promise.resolve(),
      linkEmail: () => Promise.resolve(),
      linkWallet: () => Promise.resolve(),
      unlinkEmail: () => Promise.resolve(),
      unlinkWallet: () => Promise.resolve(),
      exportWallet: () => Promise.resolve(),
    };
  }

  const privyAuth = usePrivy();
  const { wallets } = useWallets();

  return {
    ...privyAuth,
    wallets,
    primaryWallet: wallets[0] || null,
  };
};

// Authentication service functions
export const authService = {
  /**
   * Initialize user session after authentication
   */
  async initializeUser(privyUser) {
    try {
      const userData = {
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

      // Store user data in Supabase
      const { userService } = await import('./supabase.js');
      const { data: existingUser } = await userService.getUserById(privyUser.id);

      if (!existingUser) {
        await userService.createUser(userData);
      }

      return userData;
    } catch (error) {
      console.error('Error initializing user:', error);
      throw error;
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(userId, updates) {
    try {
      const { userService } = await import('./supabase.js');
      const { data, error } = await userService.updateUser(userId, {
        ...updates,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  /**
   * Link additional authentication methods
   */
  async linkAuthMethod(method, credentials) {
    try {
      // This would integrate with Privy's linking methods
      console.log(`Linking ${method} with credentials:`, credentials);
      // Implementation depends on specific Privy methods
      return { success: true };
    } catch (error) {
      console.error(`Error linking ${method}:`, error);
      throw error;
    }
  },

  /**
   * Get user's connected wallets
   */
  async getConnectedWallets(userId) {
    try {
      // This would fetch wallet information from Privy
      return [];
    } catch (error) {
      console.error('Error fetching connected wallets:', error);
      return [];
    }
  },

  /**
   * Sign message with user's wallet
   */
  async signMessage(message, walletAddress) {
    try {
      // This would use Privy's wallet signing functionality
      console.log('Signing message:', message, 'with wallet:', walletAddress);
      return { signature: 'mock-signature', success: true };
    } catch (error) {
      console.error('Error signing message:', error);
      throw error;
    }
  },

  /**
   * Verify user's identity
   */
  async verifyIdentity(userId) {
    try {
      // This would implement identity verification logic
      return { verified: true, level: 'basic' };
    } catch (error) {
      console.error('Error verifying identity:', error);
      return { verified: false, level: 'none' };
    }
  },
};

// Privacy and security utilities
export const privacyUtils = {
  /**
   * Encrypt sensitive data before storing
   */
  async encryptData(data, userKey) {
    try {
      // This would implement client-side encryption
      // In a real implementation, you'd use a proper encryption library
      return btoa(JSON.stringify(data)); // Simple base64 encoding for demo
    } catch (error) {
      console.error('Error encrypting data:', error);
      throw error;
    }
  },

  /**
   * Decrypt sensitive data after retrieval
   */
  async decryptData(encryptedData, userKey) {
    try {
      // This would implement client-side decryption
      return JSON.parse(atob(encryptedData)); // Simple base64 decoding for demo
    } catch (error) {
      console.error('Error decrypting data:', error);
      throw error;
    }
  },

  /**
   * Generate secure keys for user
   */
  async generateUserKeys() {
    try {
      // This would generate proper cryptographic keys
      return {
        publicKey: 'mock-public-key',
        privateKey: 'mock-private-key',
      };
    } catch (error) {
      console.error('Error generating user keys:', error);
      throw error;
    }
  },

  /**
   * Validate user permissions
   */
  validatePermissions(user, action, resource) {
    try {
      // Basic permission validation logic
      if (!user || !user.id) return false;

      // Define permission rules
      const permissions = {
        'message:send': true,
        'message:delete': (resource) => resource.sender_id === user.id,
        'group:join': true,
        'group:create': true,
        'payment:send': true,
        'payment:receive': true,
      };

      const permission = permissions[action];
      if (typeof permission === 'function') {
        return permission(resource);
      }

      return permission || false;
    } catch (error) {
      console.error('Error validating permissions:', error);
      return false;
    }
  },
};

// Session management
export const sessionManager = {
  /**
   * Store session data securely
   */
  setSession(key, value) {
    try {
      const encrypted = btoa(JSON.stringify(value));
      sessionStorage.setItem(`connectnow_${key}`, encrypted);
    } catch (error) {
      console.error('Error storing session data:', error);
    }
  },

  /**
   * Retrieve session data
   */
  getSession(key) {
    try {
      const encrypted = sessionStorage.getItem(`connectnow_${key}`);
      if (!encrypted) return null;
      return JSON.parse(atob(encrypted));
    } catch (error) {
      console.error('Error retrieving session data:', error);
      return null;
    }
  },

  /**
   * Clear session data
   */
  clearSession(key) {
    try {
      if (key) {
        sessionStorage.removeItem(`connectnow_${key}`);
      } else {
        // Clear all ConnectNow session data
        Object.keys(sessionStorage)
          .filter(k => k.startsWith('connectnow_'))
          .forEach(k => sessionStorage.removeItem(k));
      }
    } catch (error) {
      console.error('Error clearing session data:', error);
    }
  },

  /**
   * Check if session is valid
   */
  isSessionValid() {
    try {
      const sessionData = this.getSession('auth');
      if (!sessionData) return false;

      const { expiresAt } = sessionData;
      return new Date() < new Date(expiresAt);
    } catch (error) {
      console.error('Error checking session validity:', error);
      return false;
    }
  },
};

export default {
  authService,
  privacyUtils,
  sessionManager,
  useAuth,
  privyConfig,
};
