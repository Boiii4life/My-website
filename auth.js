const Auth = {
  currentUser: null,
  currentProfile: null,
  isReady: false,
  readyPromise: null,
  readyResolve: null,

  init() {
    this.readyPromise = new Promise(resolve => {
      this.readyResolve = resolve;
    });
    this.checkAuth();
  },

  async checkAuth() {
    try {
      const user = await SupabaseService.getUser();
      if (user) {
        this.currentUser = user;
        await this.loadUserProfile();
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      this.isReady = true;
      if (this.readyResolve) this.readyResolve();
    }
  },

  async waitForReady() {
    if (this.isReady) return;
    if (!this.readyPromise) {
      this.init();
    }
    return this.readyPromise;
  },

  isAuthenticated() {
    return this.currentUser !== null;
  },

  isAdmin() {
    return this.currentProfile && 
      (this.currentProfile.role === 'admin' || this.currentProfile.role === 'super_admin');
  },

  isSuperAdmin() {
    return this.currentProfile && this.currentProfile.role === 'super_admin';
  },

  getUser() {
    return this.currentUser;
  },

  getProfile() {
    return this.currentProfile;
  },

  async loadUserProfile() {
    if (!this.currentUser) return null;
    
    try {
      this.currentProfile = await SupabaseService.getProfile(this.currentUser.id);
      return this.currentProfile;
    } catch (error) {
      console.error('Error loading profile:', error);
      return null;
    }
  },

  async signUp(email, password, fullName) {
    try {
      const { data, error } = await SupabaseService.signUp(email, password, { full_name: fullName });
      
      if (error) {
        return { success: false, error: error.message };
      }
      
      if (data.user) {
        const client = SupabaseService.getClient();
        if (client) {
          await client.from('profiles').insert({
            id: data.user.id,
            email: email,
            full_name: fullName,
            role: 'client'
          });
        }
      }
      
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message || 'Sign up failed' };
    }
  },

  async signIn(email, password) {
    try {
      const { data, error } = await SupabaseService.signIn(email, password);
      
      if (error) {
        return { success: false, error: error.message };
      }
      
      if (data.user) {
        this.currentUser = data.user;
        await this.loadUserProfile();
        
        const client = SupabaseService.getClient();
        if (client && this.currentUser) {
          await client.from('profiles').update({ last_login: new Date().toISOString() }).eq('id', this.currentUser.id);
        }
      }
      
      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message || 'Sign in failed' };
    }
  },

  async signOut() {
    try {
      await SupabaseService.signOut();
      this.currentUser = null;
      this.currentProfile = null;
      window.location.href = 'index.html';
    } catch (error) {
      console.error('Sign out error:', error);
      window.location.href = 'index.html';
    }
  },

  async updateUI() {
    await this.waitForReady();
    
    const loginBtn = document.querySelector('.btn-login');
    const signupBtn = document.querySelector('.btn-signup');
    const userMenu = document.querySelector('.user-menu');
    const userName = document.querySelector('.user-name');
    const adminLink = document.querySelector('.admin-link');

    if (this.isAuthenticated()) {
      if (loginBtn) loginBtn.style.display = 'none';
      if (signupBtn) signupBtn.style.display = 'none';
      if (userMenu) userMenu.style.display = 'flex';
      
      if (userName && this.currentProfile) {
        userName.textContent = this.currentProfile.full_name || this.currentUser.email;
      }
      
      if (adminLink) {
        adminLink.style.display = this.isAdmin() ? 'inline-block' : 'none';
      }
    } else {
      if (loginBtn) loginBtn.style.display = 'inline-block';
      if (signupBtn) signupBtn.style.display = 'inline-block';
      if (userMenu) userMenu.style.display = 'none';
    }
  }
};

document.addEventListener('DOMContentLoaded', function() {
  Auth.init();
  setTimeout(() => Auth.updateUI(), 500);
});
