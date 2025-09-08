import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables not found. Using mock data.');
}

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Database schema setup functions
export const createTables = async () => {
  if (!supabase) return;

  try {
    // Users table
    await supabase.rpc('create_users_table');
    
    // Conversations table
    await supabase.rpc('create_conversations_table');
    
    // Messages table
    await supabase.rpc('create_messages_table');
    
    // Groups table
    await supabase.rpc('create_groups_table');
    
    // Payment transactions table
    await supabase.rpc('create_payment_transactions_table');
    
    console.log('Database tables created successfully');
  } catch (error) {
    console.error('Error creating tables:', error);
  }
};

// User operations
export const userService = {
  async createUser(userData) {
    if (!supabase) return { data: userData, error: null };
    
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();
    
    return { data, error };
  },

  async getUserById(userId) {
    if (!supabase) return { data: null, error: null };
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    return { data, error };
  },

  async updateUser(userId, updates) {
    if (!supabase) return { data: updates, error: null };
    
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
    
    return { data, error };
  },

  async getUsersByInterests(interests) {
    if (!supabase) return { data: [], error: null };
    
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .overlaps('interests', interests);
    
    return { data, error };
  }
};

// Message operations
export const messageService = {
  async sendMessage(messageData) {
    if (!supabase) return { data: messageData, error: null };
    
    const { data, error } = await supabase
      .from('messages')
      .insert([messageData])
      .select()
      .single();
    
    return { data, error };
  },

  async getConversationMessages(conversationId) {
    if (!supabase) return { data: [], error: null };
    
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:users(user_id, username, profile_picture_url)
      `)
      .eq('conversation_id', conversationId)
      .order('timestamp', { ascending: true });
    
    return { data, error };
  },

  async deleteEphemeralMessages() {
    if (!supabase) return;
    
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('is_ephemeral', true)
      .lt('timestamp', twentyFourHoursAgo);
    
    if (error) console.error('Error deleting ephemeral messages:', error);
  }
};

// Conversation operations
export const conversationService = {
  async createConversation(participants) {
    if (!supabase) return { data: { conversation_id: Date.now().toString(), participants }, error: null };
    
    const { data, error } = await supabase
      .from('conversations')
      .insert([{ participants }])
      .select()
      .single();
    
    return { data, error };
  },

  async getUserConversations(userId) {
    if (!supabase) return { data: [], error: null };
    
    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        messages(
          content,
          timestamp,
          sender:users(username)
        )
      `)
      .contains('participants', [userId])
      .order('created_at', { ascending: false });
    
    return { data, error };
  }
};

// Group operations
export const groupService = {
  async createGroup(groupData) {
    if (!supabase) return { data: groupData, error: null };
    
    const { data, error } = await supabase
      .from('groups')
      .insert([groupData])
      .select()
      .single();
    
    return { data, error };
  },

  async getGroupsByInterests(interests) {
    if (!supabase) return { data: [], error: null };
    
    const { data, error } = await supabase
      .from('groups')
      .select('*')
      .overlaps('interest_tags', interests);
    
    return { data, error };
  },

  async joinGroup(groupId, userId) {
    if (!supabase) return { data: null, error: null };
    
    const { data, error } = await supabase
      .from('groups')
      .select('member_ids')
      .eq('group_id', groupId)
      .single();
    
    if (error) return { data: null, error };
    
    const updatedMembers = [...(data.member_ids || []), userId];
    
    const { data: updatedGroup, error: updateError } = await supabase
      .from('groups')
      .update({ member_ids: updatedMembers })
      .eq('group_id', groupId)
      .select()
      .single();
    
    return { data: updatedGroup, error: updateError };
  }
};

// Payment operations
export const paymentService = {
  async createPaymentTransaction(transactionData) {
    if (!supabase) return { data: transactionData, error: null };
    
    const { data, error } = await supabase
      .from('payment_transactions')
      .insert([transactionData])
      .select()
      .single();
    
    return { data, error };
  },

  async getUserTransactions(userId) {
    if (!supabase) return { data: [], error: null };
    
    const { data, error } = await supabase
      .from('payment_transactions')
      .select(`
        *,
        sender:users!sender_id(username, profile_picture_url),
        receiver:users!receiver_id(username, profile_picture_url)
      `)
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('timestamp', { ascending: false });
    
    return { data, error };
  }
};

// Real-time subscriptions
export const subscribeToMessages = (conversationId, callback) => {
  if (!supabase) return () => {};
  
  const subscription = supabase
    .channel(`messages:${conversationId}`)
    .on('postgres_changes', 
      { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      }, 
      callback
    )
    .subscribe();
  
  return () => subscription.unsubscribe();
};

export const subscribeToConversations = (userId, callback) => {
  if (!supabase) return () => {};
  
  const subscription = supabase
    .channel(`conversations:${userId}`)
    .on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: 'conversations',
        filter: `participants.cs.["${userId}"]`
      }, 
      callback
    )
    .subscribe();
  
  return () => subscription.unsubscribe();
};
