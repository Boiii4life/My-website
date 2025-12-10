const SupabaseService = {
  client: null,
  isInitialized: false,

  init() {
    if (this.isInitialized) return this.client;
    
    if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY) {
      console.warn('Supabase not configured');
      return null;
    }
    
    if (typeof supabase !== 'undefined' && supabase.createClient) {
      this.client = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
      this.isInitialized = true;
    }
    return this.client;
  },

  getClient() {
    if (!this.client) {
      this.init();
    }
    return this.client;
  },

  async getSession() {
    const client = this.getClient();
    if (!client) return null;
    
    try {
      const { data: { session } } = await client.auth.getSession();
      return session;
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  },

  async getUser() {
    const client = this.getClient();
    if (!client) return null;
    
    try {
      const { data: { user } } = await client.auth.getUser();
      return user;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  async signUp(email, password, metadata = {}) {
    const client = this.getClient();
    if (!client) return { error: { message: 'Supabase not configured' } };
    
    try {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: metadata }
      });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signIn(email, password) {
    const client = this.getClient();
    if (!client) return { error: { message: 'Supabase not configured' } };
    
    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signOut() {
    const client = this.getClient();
    if (!client) return { error: null };
    
    try {
      const { error } = await client.auth.signOut();
      return { error };
    } catch (error) {
      return { error };
    }
  },

  async resetPasswordForEmail(email) {
    const client = this.getClient();
    if (!client) throw new Error('Supabase not configured');
    
    const { data, error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password.html`
    });
    if (error) throw error;
    return data;
  },

  async getProfile(userId) {
    const client = this.getClient();
    if (!client) return null;
    
    try {
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting profile:', error);
      return null;
    }
  },

  async updateProfile(userId, updates) {
    const client = this.getClient();
    if (!client) return { error: { message: 'Supabase not configured' } };
    
    try {
      const { data, error } = await client
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async query(table) {
    const client = this.getClient();
    if (!client) return { data: [], error: { message: 'Supabase not configured' } };
    return client.from(table).select('*');
  },

  async insert(table, data) {
    const client = this.getClient();
    if (!client) return { data: null, error: { message: 'Supabase not configured' } };
    return client.from(table).insert(data).select();
  },

  async update(table, id, data) {
    const client = this.getClient();
    if (!client) return { data: null, error: { message: 'Supabase not configured' } };
    return client.from(table).update(data).eq('id', id).select();
  },

  async delete(table, id) {
    const client = this.getClient();
    if (!client) return { error: { message: 'Supabase not configured' } };
    return client.from(table).delete().eq('id', id);
  }
};

document.addEventListener('DOMContentLoaded', function() {
  SupabaseService.init();
});
