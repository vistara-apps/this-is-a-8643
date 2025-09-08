import axios from 'axios';

const pinataApiKey = import.meta.env.VITE_PINATA_API_KEY;
const pinataSecretApiKey = import.meta.env.VITE_PINATA_SECRET_API_KEY;
const pinataJWT = import.meta.env.VITE_PINATA_JWT;

if (!pinataApiKey || !pinataSecretApiKey) {
  console.warn('Pinata API credentials not found. Media storage will use mock data.');
}

// Create Pinata client
const pinataClient = axios.create({
  baseURL: 'https://api.pinata.cloud',
  headers: {
    'Content-Type': 'application/json',
    ...(pinataJWT && { 'Authorization': `Bearer ${pinataJWT}` }),
    ...(pinataApiKey && pinataSecretApiKey && {
      'pinata_api_key': pinataApiKey,
      'pinata_secret_api_key': pinataSecretApiKey,
    }),
  },
});

// Pinata service for IPFS storage
export const pinataService = {
  /**
   * Upload file to IPFS via Pinata
   */
  async uploadFile(file, metadata = {}) {
    if (!pinataApiKey || !pinataSecretApiKey) {
      // Mock file upload
      return {
        IpfsHash: `Qm${Math.random().toString(36).substr(2, 44)}`,
        PinSize: file.size || 1024,
        Timestamp: new Date().toISOString(),
        isDuplicate: false,
        url: `https://gateway.pinata.cloud/ipfs/Qm${Math.random().toString(36).substr(2, 44)}`,
      };
    }

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Add metadata if provided
      if (Object.keys(metadata).length > 0) {
        formData.append('pinataMetadata', JSON.stringify({
          name: metadata.name || file.name,
          keyvalues: metadata.keyvalues || {},
        }));
      }

      // Add pinning options
      formData.append('pinataOptions', JSON.stringify({
        cidVersion: 1,
        wrapWithDirectory: false,
      }));

      const response = await pinataClient.post('/pinning/pinFileToIPFS', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        ...response.data,
        url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
      };
    } catch (error) {
      console.error('Error uploading file to Pinata:', error);
      throw error;
    }
  },

  /**
   * Upload JSON data to IPFS
   */
  async uploadJSON(jsonData, metadata = {}) {
    if (!pinataApiKey || !pinataSecretApiKey) {
      // Mock JSON upload
      return {
        IpfsHash: `Qm${Math.random().toString(36).substr(2, 44)}`,
        PinSize: JSON.stringify(jsonData).length,
        Timestamp: new Date().toISOString(),
        isDuplicate: false,
        url: `https://gateway.pinata.cloud/ipfs/Qm${Math.random().toString(36).substr(2, 44)}`,
      };
    }

    try {
      const requestBody = {
        pinataContent: jsonData,
        pinataMetadata: {
          name: metadata.name || 'ConnectNow JSON Data',
          keyvalues: metadata.keyvalues || {},
        },
        pinataOptions: {
          cidVersion: 1,
        },
      };

      const response = await pinataClient.post('/pinning/pinJSONToIPFS', requestBody);

      return {
        ...response.data,
        url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
      };
    } catch (error) {
      console.error('Error uploading JSON to Pinata:', error);
      throw error;
    }
  },

  /**
   * Upload multiple files at once
   */
  async uploadMultipleFiles(files, metadata = {}) {
    if (!pinataApiKey || !pinataSecretApiKey) {
      // Mock multiple file upload
      return files.map((file, index) => ({
        IpfsHash: `Qm${Math.random().toString(36).substr(2, 44)}`,
        PinSize: file.size || 1024,
        Timestamp: new Date().toISOString(),
        isDuplicate: false,
        url: `https://gateway.pinata.cloud/ipfs/Qm${Math.random().toString(36).substr(2, 44)}`,
        originalName: file.name,
        index,
      }));
    }

    try {
      const uploadPromises = files.map((file, index) => 
        this.uploadFile(file, {
          ...metadata,
          name: `${metadata.name || 'ConnectNow Media'} - ${index + 1}`,
          keyvalues: {
            ...metadata.keyvalues,
            batch: metadata.batchId || Date.now().toString(),
            index: index.toString(),
          },
        })
      );

      const results = await Promise.all(uploadPromises);
      return results.map((result, index) => ({
        ...result,
        originalName: files[index].name,
        index,
      }));
    } catch (error) {
      console.error('Error uploading multiple files to Pinata:', error);
      throw error;
    }
  },

  /**
   * Get file from IPFS
   */
  async getFile(ipfsHash) {
    try {
      const response = await axios.get(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching file from IPFS:', error);
      throw error;
    }
  },

  /**
   * List pinned files
   */
  async listPinnedFiles(filters = {}) {
    if (!pinataApiKey || !pinataSecretApiKey) {
      // Mock pinned files list
      return {
        count: 5,
        rows: Array.from({ length: 5 }, (_, i) => ({
          id: `pin_${i + 1}`,
          ipfs_pin_hash: `Qm${Math.random().toString(36).substr(2, 44)}`,
          size: Math.floor(Math.random() * 1000000),
          user_id: 'mock-user-id',
          date_pinned: new Date(Date.now() - i * 86400000).toISOString(),
          date_unpinned: null,
          metadata: {
            name: `File ${i + 1}`,
            keyvalues: {
              type: ['image', 'video', 'audio', 'document'][Math.floor(Math.random() * 4)],
            },
          },
          regions: [
            {
              regionId: 'FRA1',
              currentReplicationCount: 1,
              desiredReplicationCount: 1,
            },
          ],
        })),
      };
    }

    try {
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.pageLimit) params.append('pageLimit', filters.pageLimit.toString());
      if (filters.pageOffset) params.append('pageOffset', filters.pageOffset.toString());
      if (filters.metadata) {
        Object.entries(filters.metadata).forEach(([key, value]) => {
          params.append(`metadata[keyvalues][${key}]`, value);
        });
      }

      const response = await pinataClient.get(`/data/pinList?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error listing pinned files:', error);
      throw error;
    }
  },

  /**
   * Unpin file from IPFS
   */
  async unpinFile(ipfsHash) {
    if (!pinataApiKey || !pinataSecretApiKey) {
      // Mock unpin operation
      return { success: true, message: 'File unpinned successfully (mock)' };
    }

    try {
      await pinataClient.delete(`/pinning/unpin/${ipfsHash}`);
      return { success: true, message: 'File unpinned successfully' };
    } catch (error) {
      console.error('Error unpinning file:', error);
      throw error;
    }
  },

  /**
   * Update file metadata
   */
  async updateMetadata(ipfsHash, metadata) {
    if (!pinataApiKey || !pinataSecretApiKey) {
      // Mock metadata update
      return { success: true, message: 'Metadata updated successfully (mock)' };
    }

    try {
      const requestBody = {
        ipfsPinHash: ipfsHash,
        name: metadata.name,
        keyvalues: metadata.keyvalues || {},
      };

      await pinataClient.put('/pinning/hashMetadata', requestBody);
      return { success: true, message: 'Metadata updated successfully' };
    } catch (error) {
      console.error('Error updating metadata:', error);
      throw error;
    }
  },

  /**
   * Get pinning analytics
   */
  async getPinningAnalytics() {
    if (!pinataApiKey || !pinataSecretApiKey) {
      // Mock analytics
      return {
        totalPins: Math.floor(Math.random() * 1000),
        totalSize: Math.floor(Math.random() * 10000000000), // bytes
        pinsByType: {
          image: Math.floor(Math.random() * 500),
          video: Math.floor(Math.random() * 200),
          audio: Math.floor(Math.random() * 100),
          document: Math.floor(Math.random() * 200),
        },
        storageUsed: (Math.random() * 100).toFixed(2), // percentage
        monthlyUploads: Math.floor(Math.random() * 100),
      };
    }

    try {
      // Get total pin count and size
      const pinList = await this.listPinnedFiles({ pageLimit: 1000 });
      
      const analytics = {
        totalPins: pinList.count,
        totalSize: pinList.rows.reduce((sum, pin) => sum + pin.size, 0),
        pinsByType: {},
        storageUsed: 0,
        monthlyUploads: 0,
      };

      // Analyze pins by type
      pinList.rows.forEach(pin => {
        const type = pin.metadata?.keyvalues?.type || 'unknown';
        analytics.pinsByType[type] = (analytics.pinsByType[type] || 0) + 1;
      });

      // Calculate monthly uploads (last 30 days)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      analytics.monthlyUploads = pinList.rows.filter(pin => 
        new Date(pin.date_pinned) > thirtyDaysAgo
      ).length;

      return analytics;
    } catch (error) {
      console.error('Error fetching pinning analytics:', error);
      return {
        totalPins: 0,
        totalSize: 0,
        pinsByType: {},
        storageUsed: 0,
        monthlyUploads: 0,
      };
    }
  },
};

// Media processing utilities
export const mediaUtils = {
  /**
   * Validate file type and size
   */
  validateFile(file, options = {}) {
    const {
      maxSize = 10 * 1024 * 1024, // 10MB default
      allowedTypes = ['image/*', 'video/*', 'audio/*', 'application/pdf'],
    } = options;

    const errors = [];

    // Check file size
    if (file.size > maxSize) {
      errors.push(`File size exceeds ${(maxSize / 1024 / 1024).toFixed(1)}MB limit`);
    }

    // Check file type
    const isAllowed = allowedTypes.some(type => {
      if (type.endsWith('/*')) {
        return file.type.startsWith(type.slice(0, -1));
      }
      return file.type === type;
    });

    if (!isAllowed) {
      errors.push(`File type ${file.type} is not allowed`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Generate thumbnail for images
   */
  async generateThumbnail(file, options = {}) {
    const {
      width = 300,
      height = 300,
      quality = 0.8,
    } = options;

    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error('File is not an image'));
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate dimensions maintaining aspect ratio
        const aspectRatio = img.width / img.height;
        let newWidth = width;
        let newHeight = height;

        if (aspectRatio > 1) {
          newHeight = width / aspectRatio;
        } else {
          newWidth = height * aspectRatio;
        }

        canvas.width = newWidth;
        canvas.height = newHeight;

        // Draw and compress
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
        
        canvas.toBlob(resolve, 'image/jpeg', quality);
      };

      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  },

  /**
   * Extract metadata from media files
   */
  async extractMetadata(file) {
    const metadata = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: new Date(file.lastModified).toISOString(),
    };

    if (file.type.startsWith('image/')) {
      try {
        const dimensions = await this.getImageDimensions(file);
        metadata.width = dimensions.width;
        metadata.height = dimensions.height;
      } catch (error) {
        console.warn('Could not extract image dimensions:', error);
      }
    }

    if (file.type.startsWith('video/')) {
      try {
        const videoMetadata = await this.getVideoMetadata(file);
        metadata.duration = videoMetadata.duration;
        metadata.width = videoMetadata.width;
        metadata.height = videoMetadata.height;
      } catch (error) {
        console.warn('Could not extract video metadata:', error);
      }
    }

    return metadata;
  },

  /**
   * Get image dimensions
   */
  getImageDimensions(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  },

  /**
   * Get video metadata
   */
  getVideoMetadata(file) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.onloadedmetadata = () => {
        resolve({
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
        });
      };
      video.onerror = reject;
      video.src = URL.createObjectURL(file);
    });
  },

  /**
   * Create optimized versions of media files
   */
  async createOptimizedVersions(file) {
    const versions = {
      original: file,
    };

    if (file.type.startsWith('image/')) {
      try {
        versions.thumbnail = await this.generateThumbnail(file, { width: 150, height: 150 });
        versions.medium = await this.generateThumbnail(file, { width: 600, height: 600 });
      } catch (error) {
        console.warn('Could not create optimized image versions:', error);
      }
    }

    return versions;
  },
};

export default {
  pinataService,
  mediaUtils,
};
