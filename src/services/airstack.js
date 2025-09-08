import axios from 'axios';

const airstackApiKey = import.meta.env.VITE_AIRSTACK_API_KEY;
const airstackApiUrl = import.meta.env.VITE_AIRSTACK_API_URL || 'https://api.airstack.xyz/gql';

if (!airstackApiKey) {
  console.warn('Airstack API key not found. Onchain data features will use mock data.');
}

// Create Airstack client
const airstackClient = axios.create({
  baseURL: airstackApiUrl,
  headers: {
    'Content-Type': 'application/json',
    ...(airstackApiKey && { 'Authorization': `Bearer ${airstackApiKey}` }),
  },
});

// GraphQL queries for various onchain data
const QUERIES = {
  USER_PROFILE: `
    query GetUserProfile($address: Address!) {
      Wallet(input: {identity: $address, blockchain: ethereum}) {
        identity
        addresses
        domains {
          name
          isPrimary
        }
        socials {
          dappName
          profileName
          profileDisplayName
          profileImage
          profileBio
          followerCount
          followingCount
        }
        tokenBalances {
          tokenAddress
          amount
          formattedAmount
          token {
            name
            symbol
            decimals
          }
        }
      }
    }
  `,

  USER_NFTS: `
    query GetUserNFTs($address: Address!, $limit: Int!) {
      TokenBalances(
        input: {
          filter: {
            owner: {_eq: $address},
            tokenType: {_in: [ERC721, ERC1155]}
          },
          blockchain: ethereum,
          limit: $limit
        }
      ) {
        TokenBalance {
          tokenAddress
          tokenId
          amount
          token {
            name
            symbol
            tokenURI
            contentValue {
              image {
                medium
              }
            }
          }
        }
      }
    }
  `,

  COMMON_INTERESTS: `
    query GetCommonInterests($address1: Address!, $address2: Address!) {
      TokenBalances(
        input: {
          filter: {
            owner: {_in: [$address1, $address2]},
            tokenType: {_in: [ERC721, ERC1155]}
          },
          blockchain: ethereum
        }
      ) {
        TokenBalance {
          owner {
            addresses
          }
          token {
            name
            symbol
            tokenAddress
          }
        }
      }
    }
  `,

  TRENDING_TOKENS: `
    query GetTrendingTokens($limit: Int!) {
      TokenTransfers(
        input: {
          filter: {
            blockTimestamp: {_gte: "2024-01-01T00:00:00Z"}
          },
          blockchain: ethereum,
          limit: $limit
        }
      ) {
        TokenTransfer {
          token {
            name
            symbol
            tokenAddress
            totalSupply
          }
          transactionHash
          blockTimestamp
        }
      }
    }
  `,

  SOCIAL_CONNECTIONS: `
    query GetSocialConnections($address: Address!) {
      SocialFollowings(
        input: {
          filter: {
            followerAddress: {_eq: $address}
          },
          blockchain: ALL,
          limit: 200
        }
      ) {
        Following {
          followingAddress {
            addresses
            domains {
              name
            }
            socials {
              profileName
              profileDisplayName
              profileImage
              dappName
            }
          }
        }
      }
    }
  `,
};

// Airstack service for onchain data
export const airstackService = {
  /**
   * Execute GraphQL query
   */
  async executeQuery(query, variables = {}) {
    if (!airstackApiKey) {
      // Return mock data when API key is not available
      return { data: null, error: 'API key not configured' };
    }

    try {
      const response = await airstackClient.post('', {
        query,
        variables,
      });

      return {
        data: response.data.data,
        error: response.data.errors?.[0]?.message || null,
      };
    } catch (error) {
      console.error('Airstack API error:', error);
      return {
        data: null,
        error: error.message,
      };
    }
  },

  /**
   * Get user profile data from onchain sources
   */
  async getUserProfile(address) {
    if (!airstackApiKey) {
      // Mock user profile
      return {
        address,
        domains: [{ name: 'user.eth', isPrimary: true }],
        socials: [
          {
            dappName: 'farcaster',
            profileName: 'user123',
            profileDisplayName: 'User',
            profileImage: '',
            profileBio: 'Building the future',
            followerCount: 150,
            followingCount: 89,
          },
        ],
        tokenBalances: [
          {
            tokenAddress: '0xa0b86a33e6776e681c6c8b4e1b5b8b5b5b5b5b5b',
            amount: '1000000000000000000',
            formattedAmount: '1.0',
            token: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
          },
        ],
      };
    }

    const { data, error } = await this.executeQuery(QUERIES.USER_PROFILE, { address });
    
    if (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }

    return data?.Wallet;
  },

  /**
   * Get user's NFT collection
   */
  async getUserNFTs(address, limit = 50) {
    if (!airstackApiKey) {
      // Mock NFT data
      return Array.from({ length: Math.min(limit, 5) }, (_, i) => ({
        tokenAddress: `0x${Math.random().toString(16).substr(2, 40)}`,
        tokenId: i.toString(),
        amount: '1',
        token: {
          name: `Cool NFT #${i + 1}`,
          symbol: 'COOL',
          tokenURI: `https://example.com/nft/${i + 1}`,
          contentValue: {
            image: {
              medium: `https://picsum.photos/300/300?random=${i}`,
            },
          },
        },
      }));
    }

    const { data, error } = await this.executeQuery(QUERIES.USER_NFTS, { address, limit });
    
    if (error) {
      console.error('Error fetching user NFTs:', error);
      return [];
    }

    return data?.TokenBalances?.TokenBalance || [];
  },

  /**
   * Find common interests between two users based on onchain activity
   */
  async findCommonInterests(address1, address2) {
    if (!airstackApiKey) {
      // Mock common interests
      return [
        {
          type: 'nft_collection',
          name: 'Bored Ape Yacht Club',
          symbol: 'BAYC',
          commonality: 'both_own',
        },
        {
          type: 'token',
          name: 'Uniswap',
          symbol: 'UNI',
          commonality: 'both_hold',
        },
      ];
    }

    const { data, error } = await this.executeQuery(QUERIES.COMMON_INTERESTS, { address1, address2 });
    
    if (error) {
      console.error('Error finding common interests:', error);
      return [];
    }

    // Process the data to find actual commonalities
    const tokenBalances = data?.TokenBalances?.TokenBalance || [];
    const commonTokens = {};

    tokenBalances.forEach(balance => {
      const tokenKey = balance.token.tokenAddress;
      if (!commonTokens[tokenKey]) {
        commonTokens[tokenKey] = {
          token: balance.token,
          owners: new Set(),
        };
      }
      balance.owner.addresses.forEach(addr => {
        commonTokens[tokenKey].owners.add(addr.toLowerCase());
      });
    });

    // Filter for tokens owned by both users
    const commonInterests = Object.values(commonTokens)
      .filter(item => 
        item.owners.has(address1.toLowerCase()) && 
        item.owners.has(address2.toLowerCase())
      )
      .map(item => ({
        type: 'nft_collection',
        name: item.token.name,
        symbol: item.token.symbol,
        tokenAddress: item.token.tokenAddress,
        commonality: 'both_own',
      }));

    return commonInterests;
  },

  /**
   * Get trending tokens and NFTs
   */
  async getTrendingTokens(limit = 20) {
    if (!airstackApiKey) {
      // Mock trending tokens
      return Array.from({ length: Math.min(limit, 10) }, (_, i) => ({
        name: `Token ${i + 1}`,
        symbol: `TK${i + 1}`,
        tokenAddress: `0x${Math.random().toString(16).substr(2, 40)}`,
        totalSupply: (Math.random() * 1000000).toFixed(0),
        volume24h: (Math.random() * 100000).toFixed(2),
        priceChange24h: (Math.random() * 20 - 10).toFixed(2),
      }));
    }

    const { data, error } = await this.executeQuery(QUERIES.TRENDING_TOKENS, { limit });
    
    if (error) {
      console.error('Error fetching trending tokens:', error);
      return [];
    }

    // Process and aggregate the data
    const tokenMap = {};
    const transfers = data?.TokenTransfers?.TokenTransfer || [];

    transfers.forEach(transfer => {
      const tokenAddress = transfer.token.tokenAddress;
      if (!tokenMap[tokenAddress]) {
        tokenMap[tokenAddress] = {
          ...transfer.token,
          transferCount: 0,
          lastActivity: transfer.blockTimestamp,
        };
      }
      tokenMap[tokenAddress].transferCount++;
    });

    return Object.values(tokenMap)
      .sort((a, b) => b.transferCount - a.transferCount)
      .slice(0, limit);
  },

  /**
   * Get user's social connections from onchain data
   */
  async getSocialConnections(address) {
    if (!airstackApiKey) {
      // Mock social connections
      return Array.from({ length: 5 }, (_, i) => ({
        address: `0x${Math.random().toString(16).substr(2, 40)}`,
        domains: [{ name: `user${i + 1}.eth` }],
        socials: [
          {
            profileName: `user${i + 1}`,
            profileDisplayName: `User ${i + 1}`,
            profileImage: `https://picsum.photos/100/100?random=${i}`,
            dappName: 'farcaster',
          },
        ],
      }));
    }

    const { data, error } = await this.executeQuery(QUERIES.SOCIAL_CONNECTIONS, { address });
    
    if (error) {
      console.error('Error fetching social connections:', error);
      return [];
    }

    return data?.SocialFollowings?.Following?.map(f => f.followingAddress) || [];
  },

  /**
   * Analyze user interests based on onchain activity
   */
  async analyzeUserInterests(address) {
    try {
      const [profile, nfts, connections] = await Promise.all([
        this.getUserProfile(address),
        this.getUserNFTs(address, 20),
        this.getSocialConnections(address),
      ]);

      const interests = new Set();

      // Analyze NFT collections for interests
      nfts.forEach(nft => {
        const name = nft.token.name.toLowerCase();
        if (name.includes('art')) interests.add('Digital Art');
        if (name.includes('game') || name.includes('gaming')) interests.add('Gaming');
        if (name.includes('music')) interests.add('Music');
        if (name.includes('sport')) interests.add('Sports');
        if (name.includes('defi')) interests.add('DeFi');
      });

      // Analyze token holdings for interests
      profile?.tokenBalances?.forEach(balance => {
        const symbol = balance.token.symbol.toLowerCase();
        if (['uni', 'sushi', 'aave', 'comp'].includes(symbol)) interests.add('DeFi');
        if (['axs', 'sand', 'mana'].includes(symbol)) interests.add('Gaming');
        if (['ens'].includes(symbol)) interests.add('Web3 Identity');
      });

      // Analyze social connections for interests
      const socialPlatforms = new Set();
      connections.forEach(connection => {
        connection.socials?.forEach(social => {
          socialPlatforms.add(social.dappName);
        });
      });

      if (socialPlatforms.has('farcaster')) interests.add('Social Media');
      if (socialPlatforms.has('lens')) interests.add('Decentralized Social');

      return Array.from(interests);
    } catch (error) {
      console.error('Error analyzing user interests:', error);
      return ['Technology', 'Web3', 'Crypto']; // Default interests
    }
  },

  /**
   * Get creator analytics for monetization insights
   */
  async getCreatorAnalytics(address) {
    if (!airstackApiKey) {
      // Mock creator analytics
      return {
        totalFollowers: Math.floor(Math.random() * 10000),
        totalFollowing: Math.floor(Math.random() * 1000),
        nftCollections: Math.floor(Math.random() * 50),
        tokenHoldings: Math.floor(Math.random() * 20),
        socialPlatforms: ['farcaster', 'lens'],
        engagementScore: (Math.random() * 100).toFixed(1),
        monetizationPotential: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)],
      };
    }

    try {
      const [profile, nfts, connections] = await Promise.all([
        this.getUserProfile(address),
        this.getUserNFTs(address, 100),
        this.getSocialConnections(address),
      ]);

      const analytics = {
        totalFollowers: 0,
        totalFollowing: 0,
        nftCollections: nfts.length,
        tokenHoldings: profile?.tokenBalances?.length || 0,
        socialPlatforms: [],
        engagementScore: 0,
        monetizationPotential: 'medium',
      };

      // Aggregate social data
      profile?.socials?.forEach(social => {
        analytics.totalFollowers += social.followerCount || 0;
        analytics.totalFollowing += social.followingCount || 0;
        analytics.socialPlatforms.push(social.dappName);
      });

      // Calculate engagement score
      const followerRatio = analytics.totalFollowing > 0 
        ? analytics.totalFollowers / analytics.totalFollowing 
        : 0;
      
      analytics.engagementScore = Math.min(
        (followerRatio * 10 + analytics.nftCollections * 2 + analytics.tokenHoldings * 5),
        100
      ).toFixed(1);

      // Determine monetization potential
      if (analytics.totalFollowers > 1000 && analytics.nftCollections > 10) {
        analytics.monetizationPotential = 'high';
      } else if (analytics.totalFollowers > 100 || analytics.nftCollections > 5) {
        analytics.monetizationPotential = 'medium';
      } else {
        analytics.monetizationPotential = 'low';
      }

      return analytics;
    } catch (error) {
      console.error('Error fetching creator analytics:', error);
      return {
        totalFollowers: 0,
        totalFollowing: 0,
        nftCollections: 0,
        tokenHoldings: 0,
        socialPlatforms: [],
        engagementScore: '0.0',
        monetizationPotential: 'low',
      };
    }
  },
};

export default airstackService;
