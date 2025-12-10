-- Supabase Setup Script for Volitov D Agency Website
-- Run this SQL in your Supabase SQL Editor (Dashboard > SQL Editor)

-- =====================================================
-- CORE FUNCTIONS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 1. PROFILES TABLE (User Management)
-- =====================================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  phone TEXT,
  company TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'client' CHECK (role IN ('client', 'admin', 'super_admin')),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
CREATE POLICY "Admins can read all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
CREATE POLICY "Admins can update all profiles" ON profiles
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Allow insert profiles" ON profiles;
CREATE POLICY "Allow insert profiles" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 2. AUDIT REQUESTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS audit_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  website TEXT,
  budget_range TEXT,
  goals TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE audit_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit audit requests" ON audit_requests;
CREATE POLICY "Anyone can submit audit requests" ON audit_requests
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can read audit requests" ON audit_requests;
CREATE POLICY "Admins can read audit requests" ON audit_requests
  FOR SELECT USING (
    auth.role() = 'authenticated' AND EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can update audit requests" ON audit_requests;
CREATE POLICY "Admins can update audit requests" ON audit_requests
  FOR UPDATE USING (
    auth.role() = 'authenticated' AND EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins can delete audit requests" ON audit_requests;
CREATE POLICY "Admins can delete audit requests" ON audit_requests
  FOR DELETE USING (
    auth.role() = 'authenticated' AND EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

DROP TRIGGER IF EXISTS update_audit_requests_updated_at ON audit_requests;
CREATE TRIGGER update_audit_requests_updated_at
  BEFORE UPDATE ON audit_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 3. BLOG POSTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,
  cover_image TEXT,
  category TEXT,
  tags TEXT[],
  author_id UUID REFERENCES profiles(id),
  author_name TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'hidden', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  view_count INTEGER DEFAULT 0,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published blogs" ON blog_posts;
CREATE POLICY "Anyone can read published blogs" ON blog_posts
  FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Admins can read all blogs" ON blog_posts;
CREATE POLICY "Admins can read all blogs" ON blog_posts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can insert blogs" ON blog_posts;
CREATE POLICY "Admins can insert blogs" ON blog_posts
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can update blogs" ON blog_posts;
CREATE POLICY "Admins can update blogs" ON blog_posts
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can delete blogs" ON blog_posts;
CREATE POLICY "Admins can delete blogs" ON blog_posts
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_blog_posts_updated_at ON blog_posts;
CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 4. PRODUCT CATEGORIES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS product_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active categories" ON product_categories;
CREATE POLICY "Anyone can read active categories" ON product_categories
  FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins can read all categories" ON product_categories;
CREATE POLICY "Admins can read all categories" ON product_categories
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can manage categories" ON product_categories;
CREATE POLICY "Admins can manage categories" ON product_categories
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_product_categories_updated_at ON product_categories;
CREATE TRIGGER update_product_categories_updated_at
  BEFORE UPDATE ON product_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 5. PRODUCTS TABLE (Store)
-- =====================================================

CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  short_description TEXT,
  price DECIMAL(10,2) NOT NULL,
  sale_price DECIMAL(10,2),
  cover_image TEXT,
  gallery_images TEXT[],
  category_id UUID REFERENCES product_categories(id),
  file_url TEXT,
  file_type TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'hidden', 'archived', 'in_progress')),
  is_featured BOOLEAN DEFAULT false,
  is_digital BOOLEAN DEFAULT true,
  stock_quantity INTEGER,
  download_count INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published products" ON products;
CREATE POLICY "Anyone can read published products" ON products
  FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Admins can read all products" ON products;
CREATE POLICY "Admins can read all products" ON products
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can insert products" ON products;
CREATE POLICY "Admins can insert products" ON products
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can update products" ON products;
CREATE POLICY "Admins can update products" ON products
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can delete products" ON products;
CREATE POLICY "Admins can delete products" ON products
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 6. PACKAGES TABLE (Services)
-- =====================================================

CREATE TABLE IF NOT EXISTS packages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  tier TEXT,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  billing_period TEXT CHECK (billing_period IN ('monthly', 'yearly', 'one-time')),
  package_type TEXT DEFAULT 'monthly',
  features TEXT[],
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'live' CHECK (status IN ('live', 'draft', 'in_progress', 'archived')),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE packages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active packages" ON packages;
CREATE POLICY "Anyone can read active packages" ON packages
  FOR SELECT USING (is_active = true AND status = 'live');

DROP POLICY IF EXISTS "Admins can read all packages" ON packages;
CREATE POLICY "Admins can read all packages" ON packages
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can manage packages" ON packages;
CREATE POLICY "Admins can manage packages" ON packages
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_packages_updated_at ON packages;
CREATE TRIGGER update_packages_updated_at
  BEFORE UPDATE ON packages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 7. PURCHASES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS purchases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  package_id UUID REFERENCES packages(id),
  product_id UUID REFERENCES products(id),
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded', 'cancelled')),
  payment_gateway TEXT,
  payment_id TEXT,
  purchase_token TEXT UNIQUE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own purchases" ON purchases;
CREATE POLICY "Users can read own purchases" ON purchases
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can read all purchases" ON purchases;
CREATE POLICY "Admins can read all purchases" ON purchases
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Users can create purchases" ON purchases;
CREATE POLICY "Users can create purchases" ON purchases
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage purchases" ON purchases;
CREATE POLICY "Admins can manage purchases" ON purchases
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_purchases_updated_at ON purchases;
CREATE TRIGGER update_purchases_updated_at
  BEFORE UPDATE ON purchases
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 8. INTEGRATIONS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS integrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('payment', 'email', 'analytics', 'social', 'storage', 'custom')),
  description TEXT,
  api_key TEXT,
  api_secret TEXT,
  webhook_url TEXT,
  config JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT false,
  last_synced TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage integrations" ON integrations;
CREATE POLICY "Admins can manage integrations" ON integrations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_integrations_updated_at ON integrations;
CREATE TRIGGER update_integrations_updated_at
  BEFORE UPDATE ON integrations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 9. MOBILE APPS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS mobile_apps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  version TEXT,
  platform TEXT CHECK (platform IN ('ios', 'android', 'windows', 'macos', 'linux', 'web', 'all')),
  cover_image TEXT,
  screenshots TEXT[],
  download_url TEXT,
  file_url TEXT,
  file_size TEXT,
  requirements TEXT,
  changelog TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'hidden', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  download_count INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE mobile_apps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published apps" ON mobile_apps;
CREATE POLICY "Anyone can read published apps" ON mobile_apps
  FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Admins can read all apps" ON mobile_apps;
CREATE POLICY "Admins can read all apps" ON mobile_apps
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can manage apps" ON mobile_apps;
CREATE POLICY "Admins can manage apps" ON mobile_apps
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_mobile_apps_updated_at ON mobile_apps;
CREATE TRIGGER update_mobile_apps_updated_at
  BEFORE UPDATE ON mobile_apps
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 10. APP LINKS TABLE (Legacy support)
-- =====================================================

CREATE TABLE IF NOT EXISTS app_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  platform TEXT,
  download_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE app_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active app links" ON app_links;
CREATE POLICY "Anyone can read active app links" ON app_links
  FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage app links" ON app_links;
CREATE POLICY "Admins can manage app links" ON app_links
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_app_links_updated_at ON app_links;
CREATE TRIGGER update_app_links_updated_at
  BEFORE UPDATE ON app_links
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 11. ACTIVITY LOG TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read activity log" ON activity_log;
CREATE POLICY "Admins can read activity log" ON activity_log
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Admins can insert activity log" ON activity_log;
CREATE POLICY "Admins can insert activity log" ON activity_log
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

-- =====================================================
-- 12. SETTINGS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  type TEXT DEFAULT 'string' CHECK (type IN ('string', 'number', 'boolean', 'json')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read public settings" ON settings;
CREATE POLICY "Anyone can read public settings" ON settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can manage settings" ON settings;
CREATE POLICY "Admins can manage settings" ON settings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_settings_updated_at ON settings;
CREATE TRIGGER update_settings_updated_at
  BEFORE UPDATE ON settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INSERT DEFAULT PRODUCT CATEGORIES
-- =====================================================

INSERT INTO product_categories (name, slug, description, sort_order) VALUES
  ('Templates', 'templates', 'Ready-to-use social media templates', 1),
  ('Guides', 'guides', 'Comprehensive strategy guides', 2),
  ('Tools', 'tools', 'Digital tools and utilities', 3),
  ('Courses', 'courses', 'Educational courses and training', 4),
  ('Presets', 'presets', 'Photo and video presets', 5)
ON CONFLICT (slug) DO NOTHING;

-- =====================================================
-- INSERT DEFAULT SETTINGS
-- =====================================================

INSERT INTO settings (key, value, type, description) VALUES
  ('site_name', 'Volitov D', 'string', 'Website name'),
  ('site_description', 'Ultra-premium social media management agency', 'string', 'Website description'),
  ('contact_email', 'contact@volitovd.com', 'string', 'Contact email'),
  ('app_sync_enabled', 'true', 'boolean', 'Enable mobile app sync'),
  ('maintenance_mode', 'false', 'boolean', 'Enable maintenance mode')
ON CONFLICT (key) DO NOTHING;

-- =====================================================
-- 13. DISCOUNTS TABLE (Coupon System)
-- =====================================================

CREATE TABLE IF NOT EXISTS discounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  discount_type TEXT DEFAULT 'percentage' CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) DEFAULT 0,
  max_uses INTEGER,
  uses_count INTEGER DEFAULT 0,
  per_user_limit INTEGER DEFAULT 1,
  applies_to TEXT DEFAULT 'all' CHECK (applies_to IN ('all', 'packages', 'products', 'specific')),
  applicable_ids TEXT[],
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE discounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage discounts" ON discounts;
CREATE POLICY "Admins can manage discounts" ON discounts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Anyone can validate discounts" ON discounts;
CREATE POLICY "Anyone can validate discounts" ON discounts
  FOR SELECT USING (is_active = true);

DROP TRIGGER IF EXISTS update_discounts_updated_at ON discounts;
CREATE TRIGGER update_discounts_updated_at
  BEFORE UPDATE ON discounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 14. THEMES TABLE (Seasonal Events)
-- =====================================================

CREATE TABLE IF NOT EXISTS themes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  theme_type TEXT DEFAULT 'seasonal' CHECK (theme_type IN ('seasonal', 'promotional', 'special')),
  primary_color TEXT DEFAULT '#063666',
  secondary_color TEXT DEFAULT '#21d4fd',
  accent_color TEXT DEFAULT '#17ead9',
  banner_image TEXT,
  banner_text TEXT,
  custom_css TEXT,
  discount_id UUID REFERENCES discounts(id),
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT false,
  priority INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE themes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active themes" ON themes;
CREATE POLICY "Anyone can read active themes" ON themes
  FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage themes" ON themes;
CREATE POLICY "Admins can manage themes" ON themes
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

DROP TRIGGER IF EXISTS update_themes_updated_at ON themes;
CREATE TRIGGER update_themes_updated_at
  BEFORE UPDATE ON themes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 15. DISCOUNT USAGE TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS discount_usage (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  discount_id UUID REFERENCES discounts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  purchase_id UUID REFERENCES purchases(id),
  used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE discount_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can see own discount usage" ON discount_usage;
CREATE POLICY "Users can see own discount usage" ON discount_usage
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage discount usage" ON discount_usage;
CREATE POLICY "Admins can manage discount usage" ON discount_usage
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
  );

-- =====================================================
-- INSERT DEFAULT THEMES
-- =====================================================

INSERT INTO themes (name, slug, description, theme_type, primary_color, secondary_color, start_date, end_date) VALUES
  ('Halloween', 'halloween', 'Spooky Halloween theme', 'seasonal', '#ff6b00', '#1a0533', 
   (DATE_TRUNC('year', CURRENT_DATE) || '-10-15')::TIMESTAMP WITH TIME ZONE,
   (DATE_TRUNC('year', CURRENT_DATE) || '-11-01')::TIMESTAMP WITH TIME ZONE),
  ('Black Friday', 'black-friday', 'Black Friday mega sale', 'promotional', '#000000', '#ff3366',
   (DATE_TRUNC('year', CURRENT_DATE) || '-11-20')::TIMESTAMP WITH TIME ZONE,
   (DATE_TRUNC('year', CURRENT_DATE) || '-11-30')::TIMESTAMP WITH TIME ZONE),
  ('Christmas', 'christmas', 'Holiday Christmas theme', 'seasonal', '#c41e3a', '#1d8348',
   (DATE_TRUNC('year', CURRENT_DATE) || '-12-01')::TIMESTAMP WITH TIME ZONE,
   (DATE_TRUNC('year', CURRENT_DATE) || '-12-31')::TIMESTAMP WITH TIME ZONE),
  ('New Year', 'new-year', 'New Year celebration', 'seasonal', '#ffd700', '#1a1a2e',
   (DATE_TRUNC('year', CURRENT_DATE) || '-12-28')::TIMESTAMP WITH TIME ZONE,
   (DATE_TRUNC('year', CURRENT_DATE + INTERVAL '1 year') || '-01-05')::TIMESTAMP WITH TIME ZONE),
  ('Valentines', 'valentines', 'Valentine''s Day theme', 'seasonal', '#ff1493', '#ffe4e1',
   (DATE_TRUNC('year', CURRENT_DATE) || '-02-01')::TIMESTAMP WITH TIME ZONE,
   (DATE_TRUNC('year', CURRENT_DATE) || '-02-15')::TIMESTAMP WITH TIME ZONE)
ON CONFLICT (slug) DO NOTHING;

-- =====================================================
-- ADMIN SETUP INSTRUCTIONS
-- =====================================================
-- After running this SQL, you need to:
-- 1. Go to Authentication > Users in Supabase Dashboard
-- 2. Create a new user with your admin email and a secure password
-- 3. Then run the following SQL to set them as admin (replace YOUR_EMAIL with the actual email):
-- UPDATE profiles SET role = 'super_admin' WHERE email = 'YOUR_EMAIL';
