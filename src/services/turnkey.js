import { TurnkeyApi } from '@turnkey/http';
import { ApiKeyStamper } from '@turnkey/api-key-stamper';

const turnkeyBaseUrl = import.meta.env.VITE_TURNKEY_API_BASE_URL;
const turnkeyOrganizationId = import.meta.env.VITE_TURNKEY_ORGANIZATION_ID;

if (!turnkeyBaseUrl || !turnkeyOrganizationId) {
  console.warn('Turnkey configuration not found. Wallet features will use mock data.');
}

// Initialize Turnkey client (in production, this would be done server-side)
let turnkeyClient = null;

if (turnkeyBaseUrl && turnkeyOrganizationId) {
  // Note: In production, API key stamper should be on the server
  const stamper = new ApiKeyStamper({
    apiPublicKey: 'your-api-public-key',
    apiPrivateKey: 'your-api-private-key',
  });

  turnkeyClient = new TurnkeyApi({
    baseUrl: turnkeyBaseUrl,
    stamper,
    organizationId: turnkeyOrganizationId,
  });
}

// Wallet service for managing user wallets
export const walletService = {
  /**
   * Create a new wallet for a user
   */
  async createWallet(userId, walletName = 'ConnectNow Wallet') {
    if (!turnkeyClient) {
      // Mock wallet creation
      return {
        walletId: `mock-wallet-${userId}`,
        address: `0x${Math.random().toString(16).substr(2, 40)}`,
        name: walletName,
        created: true,
      };
    }

    try {
      const response = await turnkeyClient.createWallet({
        type: 'ACTIVITY_TYPE_CREATE_WALLET',
        organizationId: turnkeyOrganizationId,
        parameters: {
          walletName,
          accounts: [
            {
              curve: 'CURVE_SECP256K1',
              pathFormat: 'PATH_FORMAT_BIP32',
              path: "m/44'/60'/0'/0/0", // Ethereum derivation path
              addressFormat: 'ADDRESS_FORMAT_ETHEREUM',
            },
          ],
        },
      });

      return {
        walletId: response.walletId,
        address: response.addresses[0],
        name: walletName,
        created: true,
      };
    } catch (error) {
      console.error('Error creating wallet:', error);
      throw error;
    }
  },

  /**
   * Get wallet information
   */
  async getWallet(walletId) {
    if (!turnkeyClient) {
      // Mock wallet data
      return {
        walletId,
        address: `0x${Math.random().toString(16).substr(2, 40)}`,
        name: 'ConnectNow Wallet',
        balance: '0',
        accounts: [
          {
            address: `0x${Math.random().toString(16).substr(2, 40)}`,
            curve: 'CURVE_SECP256K1',
            path: "m/44'/60'/0'/0/0",
          },
        ],
      };
    }

    try {
      const response = await turnkeyClient.getWallet({
        organizationId: turnkeyOrganizationId,
        walletId,
      });

      return response.wallet;
    } catch (error) {
      console.error('Error fetching wallet:', error);
      throw error;
    }
  },

  /**
   * Sign a transaction
   */
  async signTransaction(walletId, transactionData) {
    if (!turnkeyClient) {
      // Mock transaction signing
      return {
        signedTransaction: '0x' + Math.random().toString(16).substr(2, 128),
        transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
        success: true,
      };
    }

    try {
      const response = await turnkeyClient.signTransaction({
        type: 'ACTIVITY_TYPE_SIGN_TRANSACTION_V2',
        organizationId: turnkeyOrganizationId,
        parameters: {
          signWith: walletId,
          type: 'TRANSACTION_TYPE_ETHEREUM',
          unsignedTransaction: transactionData.unsignedTransaction,
        },
      });

      return {
        signedTransaction: response.signedTransaction,
        transactionHash: response.transactionHash,
        success: true,
      };
    } catch (error) {
      console.error('Error signing transaction:', error);
      throw error;
    }
  },

  /**
   * Sign a message
   */
  async signMessage(walletId, message) {
    if (!turnkeyClient) {
      // Mock message signing
      return {
        signature: '0x' + Math.random().toString(16).substr(2, 130),
        success: true,
      };
    }

    try {
      const response = await turnkeyClient.signRawPayload({
        type: 'ACTIVITY_TYPE_SIGN_RAW_PAYLOAD_V2',
        organizationId: turnkeyOrganizationId,
        parameters: {
          signWith: walletId,
          payload: Buffer.from(message).toString('hex'),
          encoding: 'PAYLOAD_ENCODING_HEXADECIMAL',
          hashFunction: 'HASH_FUNCTION_KECCAK256',
        },
      });

      return {
        signature: response.signature,
        success: true,
      };
    } catch (error) {
      console.error('Error signing message:', error);
      throw error;
    }
  },

  /**
   * Export wallet (for user backup)
   */
  async exportWallet(walletId, targetFormat = 'EXPORT_WALLET_FORMAT_MNEMONIC') {
    if (!turnkeyClient) {
      // Mock wallet export
      return {
        mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
        success: true,
      };
    }

    try {
      const response = await turnkeyClient.exportWallet({
        type: 'ACTIVITY_TYPE_EXPORT_WALLET',
        organizationId: turnkeyOrganizationId,
        parameters: {
          walletId,
          targetFormat,
        },
      });

      return {
        mnemonic: response.exportedWallet,
        success: true,
      };
    } catch (error) {
      console.error('Error exporting wallet:', error);
      throw error;
    }
  },
};

// Payment service for handling USDC transactions on Base
export const paymentService = {
  /**
   * Send USDC payment
   */
  async sendUSDCPayment(fromWalletId, toAddress, amount, memo = '') {
    if (!turnkeyClient) {
      // Mock payment
      return {
        transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
        status: 'pending',
        amount,
        currency: 'USDC',
        from: `0x${Math.random().toString(16).substr(2, 40)}`,
        to: toAddress,
        memo,
        timestamp: new Date().toISOString(),
      };
    }

    try {
      // USDC contract address on Base
      const USDC_CONTRACT_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
      
      // Prepare USDC transfer transaction
      const transferData = this.encodeUSDCTransfer(toAddress, amount);
      
      const transactionData = {
        to: USDC_CONTRACT_ADDRESS,
        value: '0x0', // No ETH value for ERC-20 transfer
        data: transferData,
        gasLimit: '0x5208', // 21000 gas limit
        gasPrice: '0x9184e72a000', // 10 gwei
        nonce: await this.getNonce(fromWalletId),
      };

      const signedTx = await walletService.signTransaction(fromWalletId, {
        unsignedTransaction: this.serializeTransaction(transactionData),
      });

      // In a real implementation, you would broadcast this transaction
      // For now, we'll return the signed transaction details
      return {
        transactionHash: signedTx.transactionHash,
        status: 'pending',
        amount,
        currency: 'USDC',
        from: await this.getWalletAddress(fromWalletId),
        to: toAddress,
        memo,
        timestamp: new Date().toISOString(),
        signedTransaction: signedTx.signedTransaction,
      };
    } catch (error) {
      console.error('Error sending USDC payment:', error);
      throw error;
    }
  },

  /**
   * Get USDC balance
   */
  async getUSDCBalance(walletAddress) {
    if (!turnkeyClient) {
      // Mock balance
      return {
        balance: (Math.random() * 1000).toFixed(2),
        currency: 'USDC',
        address: walletAddress,
      };
    }

    try {
      // In a real implementation, you would query the USDC contract
      // This would typically be done through a Web3 provider
      return {
        balance: '0.00',
        currency: 'USDC',
        address: walletAddress,
      };
    } catch (error) {
      console.error('Error fetching USDC balance:', error);
      throw error;
    }
  },

  /**
   * Create a gasless transaction (sponsored by the app)
   */
  async createGaslessTransaction(walletId, transactionData) {
    if (!turnkeyClient) {
      // Mock gasless transaction
      return {
        transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
        sponsored: true,
        status: 'pending',
      };
    }

    try {
      // This would integrate with a gasless transaction service
      // like Biconomy or a custom relayer
      const gaslessTransaction = {
        ...transactionData,
        gasPrice: '0x0', // No gas cost for user
        sponsored: true,
      };

      const signedTx = await walletService.signTransaction(walletId, {
        unsignedTransaction: this.serializeTransaction(gaslessTransaction),
      });

      return {
        transactionHash: signedTx.transactionHash,
        sponsored: true,
        status: 'pending',
        signedTransaction: signedTx.signedTransaction,
      };
    } catch (error) {
      console.error('Error creating gasless transaction:', error);
      throw error;
    }
  },

  // Helper methods
  encodeUSDCTransfer(toAddress, amount) {
    // This would encode the ERC-20 transfer function call
    // transfer(address to, uint256 amount)
    const functionSelector = '0xa9059cbb'; // transfer function selector
    const paddedAddress = toAddress.slice(2).padStart(64, '0');
    const paddedAmount = amount.toString(16).padStart(64, '0');
    
    return functionSelector + paddedAddress + paddedAmount;
  },

  serializeTransaction(txData) {
    // This would properly serialize the transaction for signing
    // For now, return a mock serialized transaction
    return JSON.stringify(txData);
  },

  async getNonce(walletId) {
    // This would fetch the current nonce for the wallet
    return Math.floor(Math.random() * 1000);
  },

  async getWalletAddress(walletId) {
    const wallet = await walletService.getWallet(walletId);
    return wallet.address;
  },
};

// Transaction monitoring service
export const transactionMonitor = {
  /**
   * Monitor transaction status
   */
  async monitorTransaction(transactionHash, callback) {
    if (!turnkeyClient) {
      // Mock transaction monitoring
      setTimeout(() => {
        callback({
          hash: transactionHash,
          status: 'confirmed',
          blockNumber: Math.floor(Math.random() * 1000000),
          confirmations: 12,
        });
      }, 5000);
      return;
    }

    try {
      // This would implement real transaction monitoring
      // using Web3 providers or blockchain APIs
      const checkStatus = async () => {
        // Mock status check
        const statuses = ['pending', 'confirmed', 'failed'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        
        callback({
          hash: transactionHash,
          status: randomStatus,
          blockNumber: Math.floor(Math.random() * 1000000),
          confirmations: randomStatus === 'confirmed' ? 12 : 0,
        });

        if (randomStatus === 'pending') {
          setTimeout(checkStatus, 10000); // Check again in 10 seconds
        }
      };

      checkStatus();
    } catch (error) {
      console.error('Error monitoring transaction:', error);
      callback({
        hash: transactionHash,
        status: 'error',
        error: error.message,
      });
    }
  },

  /**
   * Get transaction history
   */
  async getTransactionHistory(walletAddress, limit = 50) {
    if (!turnkeyClient) {
      // Mock transaction history
      return Array.from({ length: Math.min(limit, 10) }, (_, i) => ({
        hash: '0x' + Math.random().toString(16).substr(2, 64),
        from: walletAddress,
        to: `0x${Math.random().toString(16).substr(2, 40)}`,
        value: (Math.random() * 100).toFixed(2),
        currency: 'USDC',
        status: 'confirmed',
        timestamp: new Date(Date.now() - i * 3600000).toISOString(),
        type: Math.random() > 0.5 ? 'sent' : 'received',
      }));
    }

    try {
      // This would fetch real transaction history from blockchain APIs
      return [];
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      return [];
    }
  },
};

export default {
  walletService,
  paymentService,
  transactionMonitor,
};
