const AdminPanel = {
  currentTab: 'dashboard',

  async init() {
    await Auth.waitForReady();
    
    if (!Auth.isAuthenticated() || !Auth.isAdmin()) {
      window.location.href = 'admin-login.html';
      return;
    }
    
    this.updateHeader();
    this.setupNavigation();
    this.setupSubtabs();
    this.loadDashboard();
  },

  updateHeader() {
    const userName = document.getElementById('adminUserName');
    const roleBadge = document.getElementById('adminRoleBadge');
    
    if (userName && Auth.currentProfile) {
      userName.textContent = Auth.currentProfile.full_name || Auth.currentUser.email;
    }
    if (roleBadge && Auth.currentProfile) {
      roleBadge.textContent = Auth.currentProfile.role === 'super_admin' ? 'Super Admin' : 'Admin';
    }
  },

  setupNavigation() {
    const navItems = document.querySelectorAll('.admin-nav-item[data-tab]');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = item.dataset.tab;
        this.switchTab(tab);
      });
    });
  },

  setupSubtabs() {
    const subtabs = document.querySelectorAll('.panel-tab');
    subtabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const subtab = tab.dataset.subtab;
        const parent = tab.closest('.admin-panel');
        
        parent.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));
        parent.querySelectorAll('.panel-subtab').forEach(s => s.classList.remove('active'));
        
        tab.classList.add('active');
        const subtabEl = document.getElementById(subtab);
        if (subtabEl) subtabEl.classList.add('active');
      });
    });
  },

  switchTab(tab) {
    document.querySelectorAll('.admin-nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.admin-panel').forEach(panel => panel.classList.remove('active'));
    
    const navItem = document.querySelector(`.admin-nav-item[data-tab="${tab}"]`);
    const panel = document.getElementById(`${tab}-panel`);
    
    if (navItem) navItem.classList.add('active');
    if (panel) panel.classList.add('active');
    
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
      const titles = {
        dashboard: 'Dashboard',
        blogs: 'Blog Management',
        products: 'Store & Products',
        packages: 'Service Packages',
        apps: 'Mobile Apps',
        users: 'User Management',
        audits: 'Audit Requests',
        purchases: 'Purchases',
        integrations: 'Integrations',
        discounts: 'Discounts & Coupons',
        themes: 'Themes & Events',
        analytics: 'Analytics',
        settings: 'Settings'
      };
      pageTitle.textContent = titles[tab] || 'Dashboard';
    }
    
    this.currentTab = tab;
    this.loadTabData(tab);
  },

  loadTabData(tab) {
    switch(tab) {
      case 'dashboard': this.loadDashboard(); break;
      case 'blogs': this.loadBlogs(); break;
      case 'products': this.loadProducts(); this.loadCategories(); break;
      case 'packages': this.loadPackages(); break;
      case 'apps': this.loadApps(); break;
      case 'users': this.loadUsers(); break;
      case 'audits': this.loadAuditRequests(); break;
      case 'purchases': this.loadPurchases(); break;
      case 'integrations': this.loadIntegrations(); break;
      case 'discounts': this.loadDiscounts(); break;
      case 'themes': this.loadThemes(); break;
      case 'analytics': this.loadAnalytics(); break;
      case 'settings': this.loadSettings(); break;
    }
  },

  async loadDashboard() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    try {
      const [users, purchases, audits, packages, products, blogs, apps] = await Promise.all([
        client.from('profiles').select('id', { count: 'exact' }),
        client.from('purchases').select('*'),
        client.from('audit_requests').select('*'),
        client.from('packages').select('*'),
        client.from('products').select('*'),
        client.from('blog_posts').select('*'),
        client.from('mobile_apps').select('*')
      ]);

      document.getElementById('statTotalUsers').textContent = users.count || 0;
      
      const paidPurchases = (purchases.data || []).filter(p => p.status === 'paid');
      const totalRevenue = paidPurchases.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
      document.getElementById('statTotalRevenue').textContent = `$${totalRevenue.toLocaleString()}`;
      document.getElementById('statTotalPurchases').textContent = (purchases.data || []).length;
      
      const pendingAudits = (audits.data || []).filter(a => a.status === 'pending');
      document.getElementById('statPendingAudits').textContent = pendingAudits.length;
      
      const packagesData = packages.data || [];
      document.getElementById('statActivePackages').textContent = packagesData.filter(p => p.status === 'live').length;
      document.getElementById('statDraftPackages').textContent = packagesData.filter(p => p.status === 'draft').length;
      
      const productsData = products.data || [];
      document.getElementById('statPublishedProducts').textContent = productsData.filter(p => p.status === 'published').length;
      document.getElementById('statDraftProducts').textContent = productsData.filter(p => p.status === 'draft').length;
      
      document.getElementById('statPublishedBlogs').textContent = (blogs.data || []).filter(b => b.status === 'published').length;
      document.getElementById('statPublishedApps').textContent = (apps.data || []).filter(a => a.status === 'published').length;
      
      this.loadRecentPurchases(purchases.data || []);
      this.loadRecentAudits(audits.data || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  },

  loadRecentPurchases(purchases) {
    const tbody = document.getElementById('dashboardRecentPurchases');
    if (!tbody) return;
    
    const recent = purchases.slice(0, 5);
    if (recent.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="empty-message">No purchases yet</td></tr>';
      return;
    }
    
    tbody.innerHTML = recent.map(p => `
      <tr>
        <td>${p.user_id ? p.user_id.substring(0, 8) + '...' : 'Guest'}</td>
        <td>${p.package_id ? 'Package' : 'Product'}</td>
        <td>$${parseFloat(p.amount || 0).toFixed(2)}</td>
        <td><span class="status-badge status-${p.status}">${p.status}</span></td>
      </tr>
    `).join('');
  },

  loadRecentAudits(audits) {
    const tbody = document.getElementById('dashboardRecentAudits');
    if (!tbody) return;
    
    const recent = audits.slice(0, 5);
    if (recent.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="empty-message">No audit requests yet</td></tr>';
      return;
    }
    
    tbody.innerHTML = recent.map(a => `
      <tr>
        <td>${a.full_name}</td>
        <td>${a.company || '-'}</td>
        <td><span class="status-badge status-${a.status}">${a.status}</span></td>
        <td>${new Date(a.created_at).toLocaleDateString()}</td>
      </tr>
    `).join('');
  },

  async loadBlogs() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const statusFilter = document.getElementById('blogStatusFilter')?.value;
    let query = client.from('blog_posts').select('*').order('created_at', { ascending: false });
    
    if (statusFilter) query = query.eq('status', statusFilter);
    
    const { data, error } = await query;
    const tbody = document.getElementById('blogsTable');
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-message">No blog posts found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(blog => `
      <tr>
        <td><strong>${blog.title}</strong></td>
        <td>${blog.category || '-'}</td>
        <td>${blog.author_name || '-'}</td>
        <td><span class="status-badge status-${blog.status}">${blog.status}</span></td>
        <td>${blog.view_count || 0}</td>
        <td>${new Date(blog.created_at).toLocaleDateString()}</td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.editBlog('${blog.id}')" title="Edit">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon btn-danger" onclick="AdminPanel.deleteBlog('${blog.id}')" title="Delete">
            <svg viewBox="0 0 24 24" width="16" height="16"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadProducts() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const statusFilter = document.getElementById('productStatusFilter')?.value;
    const categoryFilter = document.getElementById('productCategoryFilter')?.value;
    
    let query = client.from('products').select('*, product_categories(name)').order('created_at', { ascending: false });
    
    if (statusFilter) query = query.eq('status', statusFilter);
    if (categoryFilter) query = query.eq('category_id', categoryFilter);
    
    const { data, error } = await query;
    const tbody = document.getElementById('productsTable');
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-message">No products found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(product => `
      <tr>
        <td><strong>${product.name}</strong></td>
        <td>${product.product_categories?.name || '-'}</td>
        <td>$${parseFloat(product.price || 0).toFixed(2)}</td>
        <td><span class="status-badge status-${product.status}">${product.status}</span></td>
        <td>${product.download_count || 0}</td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.editProduct('${product.id}')" title="Edit">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon btn-danger" onclick="AdminPanel.deleteProduct('${product.id}')" title="Delete">
            <svg viewBox="0 0 24 24" width="16" height="16"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadCategories() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const { data, error } = await client.from('product_categories').select('*').order('sort_order');
    
    const select = document.getElementById('productCategoryFilter');
    if (select && data) {
      const options = data.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
      select.innerHTML = '<option value="">All Categories</option>' + options;
    }
    
    const tbody = document.getElementById('categoriesTable');
    if (!tbody) return;
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-message">No categories found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(cat => `
      <tr>
        <td><strong>${cat.name}</strong></td>
        <td>${cat.slug}</td>
        <td>-</td>
        <td><span class="status-badge status-${cat.is_active ? 'active' : 'inactive'}">${cat.is_active ? 'Active' : 'Inactive'}</span></td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.editCategory('${cat.id}')" title="Edit">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadPackages() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const statusFilter = document.getElementById('packageStatusFilter')?.value;
    let query = client.from('packages').select('*').order('sort_order');
    
    if (statusFilter) query = query.eq('status', statusFilter);
    
    const { data, error } = await query;
    const tbody = document.getElementById('packagesTable');
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-message">No packages found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(pkg => `
      <tr>
        <td><strong>${pkg.name}</strong></td>
        <td>${pkg.tier || '-'}</td>
        <td>$${parseFloat(pkg.price || 0).toFixed(2)}</td>
        <td>${pkg.billing_period || pkg.package_type || '-'}</td>
        <td><span class="status-badge status-${pkg.status}">${pkg.status}</span></td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.editPackage('${pkg.id}')" title="Edit">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon btn-danger" onclick="AdminPanel.deletePackage('${pkg.id}')" title="Delete">
            <svg viewBox="0 0 24 24" width="16" height="16"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadApps() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const statusFilter = document.getElementById('appStatusFilter')?.value;
    const platformFilter = document.getElementById('appPlatformFilter')?.value;
    
    let query = client.from('mobile_apps').select('*').order('sort_order');
    
    if (statusFilter) query = query.eq('status', statusFilter);
    if (platformFilter) query = query.eq('platform', platformFilter);
    
    const { data, error } = await query;
    const grid = document.getElementById('appsGrid');
    
    if (error || !data || data.length === 0) {
      grid.innerHTML = '<div class="empty-message">No apps found</div>';
      return;
    }
    
    grid.innerHTML = data.map(app => `
      <div class="app-card">
        <div class="app-card-header">
          <div class="app-icon">${app.name.charAt(0)}</div>
          <div class="app-info">
            <h4>${app.name}</h4>
            <span class="app-platform">${app.platform || 'All'}</span>
          </div>
        </div>
        <p class="app-description">${app.description || 'No description'}</p>
        <div class="app-meta">
          <span>v${app.version || '1.0'}</span>
          <span>${app.download_count || 0} downloads</span>
        </div>
        <div class="app-actions">
          <span class="status-badge status-${app.status}">${app.status}</span>
          <div>
            <button class="btn-icon" onclick="AdminPanel.editApp('${app.id}')" title="Edit">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon btn-danger" onclick="AdminPanel.deleteApp('${app.id}')" title="Delete">
              <svg viewBox="0 0 24 24" width="16" height="16"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  },

  async loadUsers() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const roleFilter = document.getElementById('userRoleFilter')?.value;
    const statusFilter = document.getElementById('userStatusFilter')?.value;
    
    let query = client.from('profiles').select('*').order('created_at', { ascending: false });
    
    if (roleFilter) query = query.eq('role', roleFilter);
    if (statusFilter === 'active') query = query.eq('is_active', true);
    if (statusFilter === 'inactive') query = query.eq('is_active', false);
    
    const { data, error } = await query;
    const tbody = document.getElementById('usersTable');
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-message">No users found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(user => `
      <tr>
        <td><strong>${user.full_name || 'No name'}</strong></td>
        <td>${user.email}</td>
        <td>${user.company || '-'}</td>
        <td><span class="role-badge role-${user.role}">${user.role}</span></td>
        <td><span class="status-badge status-${user.is_active ? 'active' : 'inactive'}">${user.is_active ? 'Active' : 'Inactive'}</span></td>
        <td>${new Date(user.created_at).toLocaleDateString()}</td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.editUser('${user.id}')" title="Edit">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadAuditRequests() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const statusFilter = document.getElementById('auditStatusFilter')?.value;
    let query = client.from('audit_requests').select('*').order('created_at', { ascending: false });
    
    if (statusFilter) query = query.eq('status', statusFilter);
    
    const { data, error } = await query;
    const tbody = document.getElementById('auditRequestsTable');
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-message">No audit requests found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(audit => `
      <tr>
        <td><strong>${audit.full_name}</strong></td>
        <td>${audit.email}</td>
        <td>${audit.company || '-'}</td>
        <td>${audit.budget_range || '-'}</td>
        <td><span class="status-badge status-${audit.status}">${audit.status}</span></td>
        <td>${new Date(audit.created_at).toLocaleDateString()}</td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.viewAudit('${audit.id}')" title="View">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="btn-icon" onclick="AdminPanel.updateAuditStatus('${audit.id}')" title="Update Status">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadPurchases() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const statusFilter = document.getElementById('purchaseStatusFilter')?.value;
    let query = client.from('purchases').select('*, profiles(full_name, email)').order('created_at', { ascending: false });
    
    if (statusFilter) query = query.eq('status', statusFilter);
    
    const { data, error } = await query;
    const tbody = document.getElementById('purchasesTable');
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-message">No purchases found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(purchase => `
      <tr>
        <td>${purchase.profiles?.full_name || purchase.profiles?.email || 'Guest'}</td>
        <td>${purchase.package_id ? 'Package' : 'Product'}</td>
        <td>$${parseFloat(purchase.amount || 0).toFixed(2)}</td>
        <td>${purchase.payment_gateway || '-'}</td>
        <td><span class="status-badge status-${purchase.status}">${purchase.status}</span></td>
        <td>${new Date(purchase.created_at).toLocaleDateString()}</td>
      </tr>
    `).join('');
  },

  async loadIntegrations() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const { data, error } = await client.from('integrations').select('*').order('name');
    const tbody = document.getElementById('integrationsTable');
    
    if (!tbody) return;
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-message">No integrations configured</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(int => `
      <tr>
        <td><strong>${int.name}</strong></td>
        <td>${int.type}</td>
        <td><span class="status-badge status-${int.is_active ? 'active' : 'inactive'}">${int.is_active ? 'Active' : 'Inactive'}</span></td>
        <td>${int.last_synced ? new Date(int.last_synced).toLocaleDateString() : 'Never'}</td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.editIntegration('${int.id}')" title="Configure">
            <svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadDiscounts() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const { data, error } = await client.from('discounts').select('*').order('created_at', { ascending: false });
    const tbody = document.getElementById('discountsTable');
    
    if (!tbody) return;
    
    if (error || !data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-message">No discount codes found</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.map(d => `
      <tr>
        <td><code>${d.code}</code></td>
        <td>${d.name}</td>
        <td>${d.discount_type === 'percentage' ? d.discount_value + '%' : '$' + d.discount_value}</td>
        <td>${d.uses_count}${d.max_uses ? '/' + d.max_uses : ''}</td>
        <td>${d.end_date ? new Date(d.end_date).toLocaleDateString() : 'No expiry'}</td>
        <td><span class="status-badge status-${d.is_active ? 'active' : 'inactive'}">${d.is_active ? 'Active' : 'Inactive'}</span></td>
        <td class="actions">
          <button class="btn-icon" onclick="AdminPanel.editDiscount('${d.id}')" title="Edit">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </td>
      </tr>
    `).join('');
  },

  async loadThemes() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const { data, error } = await client.from('themes').select('*').order('start_date', { ascending: false });
    const grid = document.getElementById('themesGrid');
    
    if (!grid) return;
    
    if (error || !data || data.length === 0) {
      grid.innerHTML = '<div class="empty-message">No themes found</div>';
      return;
    }
    
    grid.innerHTML = data.map(theme => `
      <div class="theme-card" style="border-color: ${theme.primary_color || '#667eea'}">
        <div class="theme-preview" style="background: linear-gradient(135deg, ${theme.primary_color || '#667eea'}, ${theme.secondary_color || '#764ba2'})"></div>
        <h4>${theme.name}</h4>
        <p>${theme.description || 'No description'}</p>
        <div class="theme-dates">
          ${theme.start_date ? new Date(theme.start_date).toLocaleDateString() : 'No start'} - 
          ${theme.end_date ? new Date(theme.end_date).toLocaleDateString() : 'No end'}
        </div>
        <div class="theme-actions">
          <span class="status-badge status-${theme.is_active ? 'active' : 'inactive'}">${theme.is_active ? 'Active' : 'Inactive'}</span>
          <button class="btn-icon" onclick="AdminPanel.editTheme('${theme.id}')" title="Edit">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </div>
      </div>
    `).join('');
  },

  async loadAnalytics() {
    console.log('Analytics loaded');
  },

  async loadSettings() {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const { data, error } = await client.from('settings').select('*');
    
    if (data) {
      data.forEach(setting => {
        const input = document.getElementById(`setting_${setting.key}`);
        if (input) {
          if (input.type === 'checkbox') {
            input.checked = setting.value === 'true';
          } else {
            input.value = setting.value || '';
          }
        }
      });
    }
  },

  showBlogModal(blogId = null) { this.showModal('blog', blogId); },
  showProductModal(productId = null) { this.showModal('product', productId); },
  showCategoryModal(categoryId = null) { this.showModal('category', categoryId); },
  showPackageModal(packageId = null) { this.showModal('package', packageId); },
  showAppModal(appId = null) { this.showModal('app', appId); },
  
  showModal(type, id = null) {
    const modal = document.getElementById(`${type}Modal`);
    if (modal) {
      modal.classList.add('active');
      if (id) this.loadItemForEdit(type, id);
    }
  },

  closeModal(type) {
    const modal = document.getElementById(`${type}Modal`);
    if (modal) modal.classList.remove('active');
  },

  async editBlog(id) { this.showBlogModal(id); },
  async editProduct(id) { this.showProductModal(id); },
  async editCategory(id) { this.showCategoryModal(id); },
  async editPackage(id) { this.showPackageModal(id); },
  async editApp(id) { this.showAppModal(id); },
  async editUser(id) { alert('Edit user: ' + id); },
  async editIntegration(id) { alert('Configure integration: ' + id); },
  async editDiscount(id) { alert('Edit discount: ' + id); },
  async editTheme(id) { alert('Edit theme: ' + id); },
  
  async viewAudit(id) {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const { data } = await client.from('audit_requests').select('*').eq('id', id).single();
    if (data) {
      alert(`Audit Request\n\nName: ${data.full_name}\nEmail: ${data.email}\nCompany: ${data.company || 'N/A'}\nWebsite: ${data.website || 'N/A'}\nBudget: ${data.budget_range || 'N/A'}\nGoals: ${data.goals || 'N/A'}\nStatus: ${data.status}\nNotes: ${data.notes || 'N/A'}`);
    }
  },

  async updateAuditStatus(id) {
    const newStatus = prompt('Enter new status (pending, in_progress, completed, cancelled):');
    if (newStatus && ['pending', 'in_progress', 'completed', 'cancelled'].includes(newStatus)) {
      const client = SupabaseService.getClient();
      if (client) {
        await client.from('audit_requests').update({ status: newStatus }).eq('id', id);
        this.loadAuditRequests();
      }
    }
  },

  async deleteBlog(id) { if (confirm('Delete this blog post?')) await this.deleteItem('blog_posts', id, () => this.loadBlogs()); },
  async deleteProduct(id) { if (confirm('Delete this product?')) await this.deleteItem('products', id, () => this.loadProducts()); },
  async deletePackage(id) { if (confirm('Delete this package?')) await this.deleteItem('packages', id, () => this.loadPackages()); },
  async deleteApp(id) { if (confirm('Delete this app?')) await this.deleteItem('mobile_apps', id, () => this.loadApps()); },
  
  async deleteItem(table, id, callback) {
    const client = SupabaseService.getClient();
    if (!client) return;
    
    const { error } = await client.from(table).delete().eq('id', id);
    if (error) {
      alert('Error deleting item: ' + error.message);
    } else {
      if (callback) callback();
    }
  },

  async loadItemForEdit(type, id) {
    console.log(`Loading ${type} with id ${id} for editing`);
  }
};

document.addEventListener('DOMContentLoaded', function() {
  AdminPanel.init();
});
