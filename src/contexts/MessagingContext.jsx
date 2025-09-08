import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useUser } from './UserContext';
import { 
  messageService, 
  conversationService, 
  subscribeToMessages, 
  subscribeToConversations 
} from '../services/supabase';
import { summarizeConversation, moderateContent, generateSmartReplies } from '../services/openai';
import { pinataService } from '../services/pinata';
import toast from 'react-hot-toast';

const MessagingContext = createContext();

export const useMessaging = () => {
  const context = useContext(MessagingContext);
  if (!context) {
    throw new Error('useMessaging must be used within a MessagingProvider');
  }
  return context;
};

export const MessagingProvider = ({ children }) => {
  const { user, authenticated } = useUser();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [smartReplies, setSmartReplies] = useState([]);

  // Load user conversations on mount
  useEffect(() => {
    if (authenticated && user) {
      loadConversations();
    }
  }, [authenticated, user]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!authenticated || !user) return;

    // Subscribe to conversation updates
    const unsubscribeConversations = subscribeToConversations(
      user.user_id,
      handleConversationUpdate
    );

    return () => {
      unsubscribeConversations();
    };
  }, [authenticated, user]);

  // Subscribe to messages for active conversation
  useEffect(() => {
    if (!activeConversation) return;

    const unsubscribeMessages = subscribeToMessages(
      activeConversation.conversation_id,
      handleMessageUpdate
    );

    return () => {
      unsubscribeMessages();
    };
  }, [activeConversation]);

  // Generate smart replies when messages change
  useEffect(() => {
    if (messages.length > 0 && activeConversation) {
      generateSmartRepliesForConversation();
    }
  }, [messages, activeConversation]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const { data, error } = await conversationService.getUserConversations(user.user_id);
      
      if (error) throw error;
      
      setConversations(data || []);
    } catch (err) {
      console.error('Error loading conversations:', err);
      setError(err.message);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      setLoading(true);
      const { data, error } = await messageService.getConversationMessages(conversationId);
      
      if (error) throw error;
      
      setMessages(data || []);
    } catch (err) {
      console.error('Error loading messages:', err);
      setError(err.message);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (content, options = {}) => {
    if (!activeConversation || !user) return;

    const {
      isEphemeral = false,
      mediaFiles = [],
      replyToMessageId = null,
    } = options;

    try {
      // Moderate content before sending
      const moderation = await moderateContent(content);
      if (!moderation.safe) {
        toast.error('Message contains inappropriate content');
        return;
      }

      // Upload media files if any
      let mediaUrls = [];
      if (mediaFiles.length > 0) {
        const uploadResults = await pinataService.uploadMultipleFiles(mediaFiles, {
          name: 'ConnectNow Message Media',
          keyvalues: {
            type: 'message_media',
            conversation_id: activeConversation.conversation_id,
            sender_id: user.user_id,
          },
        });
        mediaUrls = uploadResults.map(result => result.url);
      }

      const messageData = {
        conversation_id: activeConversation.conversation_id,
        sender_id: user.user_id,
        content,
        timestamp: new Date().toISOString(),
        is_ephemeral: isEphemeral,
        media_url: mediaUrls.length > 0 ? mediaUrls[0] : null,
        media_urls: mediaUrls,
        reply_to_message_id: replyToMessageId,
      };

      const { data, error } = await messageService.sendMessage(messageData);
      
      if (error) throw error;

      // Optimistically add message to local state
      setMessages(prev => [...prev, data]);
      
      toast.success('Message sent!');
      return data;
    } catch (err) {
      console.error('Error sending message:', err);
      toast.error('Failed to send message');
      throw err;
    }
  };

  const createConversation = async (participantIds) => {
    if (!user) return;

    try {
      const participants = [user.user_id, ...participantIds];
      const { data, error } = await conversationService.createConversation(participants);
      
      if (error) throw error;

      setConversations(prev => [data, ...prev]);
      setActiveConversation(data);
      
      return data;
    } catch (err) {
      console.error('Error creating conversation:', err);
      toast.error('Failed to create conversation');
      throw err;
    }
  };

  const selectConversation = async (conversation) => {
    setActiveConversation(conversation);
    await loadMessages(conversation.conversation_id);
  };

  const summarizeActiveConversation = async (options = {}) => {
    if (!activeConversation || messages.length === 0) return null;

    try {
      const summary = await summarizeConversation(messages, options);
      toast.success('Conversation summarized!');
      return summary;
    } catch (err) {
      console.error('Error summarizing conversation:', err);
      toast.error('Failed to summarize conversation');
      return null;
    }
  };

  const generateSmartRepliesForConversation = async () => {
    if (!activeConversation || messages.length === 0) return;

    try {
      const replies = await generateSmartReplies(messages, { user });
      setSmartReplies(replies);
    } catch (err) {
      console.warn('Could not generate smart replies:', err);
      setSmartReplies([]);
    }
  };

  const handleConversationUpdate = useCallback((payload) => {
    const { eventType, new: newData, old: oldData } = payload;
    
    switch (eventType) {
      case 'INSERT':
        setConversations(prev => [newData, ...prev]);
        break;
      case 'UPDATE':
        setConversations(prev => 
          prev.map(conv => 
            conv.conversation_id === newData.conversation_id ? newData : conv
          )
        );
        break;
      case 'DELETE':
        setConversations(prev => 
          prev.filter(conv => conv.conversation_id !== oldData.conversation_id)
        );
        break;
    }
  }, []);

  const handleMessageUpdate = useCallback((payload) => {
    const { eventType, new: newData, old: oldData } = payload;
    
    switch (eventType) {
      case 'INSERT':
        // Only add if it's not from the current user (to avoid duplicates)
        if (newData.sender_id !== user?.user_id) {
          setMessages(prev => [...prev, newData]);
          
          // Show notification for new messages
          toast.success(`New message from ${newData.sender?.username || 'User'}`);
        }
        break;
      case 'UPDATE':
        setMessages(prev => 
          prev.map(msg => 
            msg.message_id === newData.message_id ? newData : msg
          )
        );
        break;
      case 'DELETE':
        setMessages(prev => 
          prev.filter(msg => msg.message_id !== oldData.message_id)
        );
        break;
    }
  }, [user]);

  const markAsTyping = useCallback((conversationId, isTyping) => {
    // This would typically send a typing indicator to other participants
    // For now, we'll just manage local state
    if (isTyping) {
      setTypingUsers(prev => new Set([...prev, user?.user_id]));
    } else {
      setTypingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(user?.user_id);
        return newSet;
      });
    }
  }, [user]);

  const searchMessages = useCallback((query) => {
    if (!query.trim()) return messages;
    
    return messages.filter(message => 
      message.content.toLowerCase().includes(query.toLowerCase()) ||
      message.sender?.username?.toLowerCase().includes(query.toLowerCase())
    );
  }, [messages]);

  const getConversationPreview = useCallback((conversation) => {
    const lastMessage = conversation.messages?.[0];
    if (!lastMessage) return 'No messages yet';
    
    return lastMessage.content.length > 50 
      ? `${lastMessage.content.substring(0, 50)}...`
      : lastMessage.content;
  }, []);

  const value = {
    // State
    conversations,
    activeConversation,
    messages,
    loading,
    error,
    typingUsers,
    smartReplies,
    
    // Actions
    sendMessage,
    createConversation,
    selectConversation,
    loadConversations,
    loadMessages,
    summarizeActiveConversation,
    markAsTyping,
    searchMessages,
    
    // Utilities
    getConversationPreview,
    
    // Computed values
    hasActiveConversation: !!activeConversation,
    messageCount: messages.length,
    conversationCount: conversations.length,
  };

  return (
    <MessagingContext.Provider value={value}>
      {children}
    </MessagingContext.Provider>
  );
};
