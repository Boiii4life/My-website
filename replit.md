# Volitov D - Ultra-Premium Social Media Agency

## Overview
Volitov D is a privacy-first, ultra-premium social media management agency website built with vanilla HTML, CSS, and JavaScript for Hostinger shared hosting compatibility. Features include a complete content management system via an admin dashboard with Supabase backend integration.

## Project Structure
```
/
├── index.html                 # Main landing page
├── about.html                 # About us page
├── packages.html              # Service packages page
├── blog.html                  # Blog listing page
├── post.html                  # Single blog post page
├── store.html                 # Digital products store
├── apps.html                  # Mobile apps page
├── contact.html               # Contact and audit request form
├── login.html                 # User login page
├── signup.html                # User registration page
├── reset-password.html        # Password reset page
├── welcome.html               # Welcome page after signup
├── admin.html                 # Admin dashboard (protected)
├── admin-login.html           # Admin authentication page
├── style.css                  # Main stylesheet
├── script.js                  # Main site scripts
├── supabase-setup.sql         # Database schema
├── assets/                    # Images and static assets
│   └── logo.jpg              # Site logo
├── css/
│   └── admin.css             # Admin dashboard styles
└── js/
    ├── config.js             # Supabase configuration
    ├── supabase-client.js    # Supabase service layer
    ├── auth.js               # Authentication system
    └── admin.js              # Admin panel functionality
```

## Key Features

### Authentication System
- User registration with email verification
- Secure login/logout with session management
- Password reset functionality
- Role-based access control (client, admin, super_admin)
- Admin-only dashboard protection

### Admin Dashboard
- Dashboard with key metrics and statistics
- Blog management (CRUD operations)
- Product and category management
- Service package management
- Mobile apps management
- User administration (role management)
- Audit request tracking
- Purchase history
- Integration settings (Stripe, PayPal, email services)
- **Discount & Coupon System** - Create codes with percentage/fixed discounts, usage limits, expiration dates
- **Themes & Seasonal Events** - Create/manage seasonal themes (Halloween, Christmas, Black Friday) with color schemes and scheduling
- **Analytics Dashboard** - Revenue charts, user growth, order metrics, audit breakdowns
- **Settings Panel** - Global site settings, payment configuration, feature toggles
- **Data Export/Import** - Full data backup and restore functionality

### Design
- Modern glassmorphism UI
- Ultra-premium dark theme for admin
- Responsive design for all devices
- Smooth animations and transitions

## Supabase Configuration

### Required Setup
1. Update `js/config.js` with your Supabase credentials:
   ```javascript
   const CONFIG = {
     SUPABASE_URL: 'https://jxoxpmlwdoprhllaufcv.supabase.co',
     SUPABASE_ANON_KEY: 'your_actual_anon_key'
   };
   ```

2. Run `supabase-setup.sql` in your Supabase SQL editor to create tables

### Database Tables
- `profiles` - User profiles with roles
- `blog_posts` - Blog content
- `products` - Store products
- `product_categories` - Product categories
- `packages` - Service packages
- `mobile_apps` - Mobile applications
- `audit_requests` - Audit request submissions
- `purchases` - Purchase records
- `integrations` - Third-party integrations
- `activity_log` - Admin activity tracking
- `discounts` - Discount codes and coupons with validation rules
- `themes` - Seasonal themes and promotional events
- `settings` - Global configuration key-value store

### User Roles
- `client` - Default role for new users
- `admin` - Can access admin dashboard
- `super_admin` - Full admin privileges including role management

## Development

### Running Locally
```bash
npx serve -l 5000 .
```

### Deployment to Hostinger
1. Upload all files to public_html
2. Update config.js with production Supabase credentials
3. Ensure CORS is configured in Supabase for your domain

## Recent Changes
- 2025-12-03: Complete project restructure with vanilla JS
- 2025-12-03: Implemented Supabase authentication
- 2025-12-03: Created admin dashboard with glassmorphism design
- 2025-12-03: Added comprehensive CRUD operations
- 2025-12-03: Implemented role-based access control
- 2025-12-05: Added Discount & Coupon system with auto-generated codes
- 2025-12-05: Added Themes & Seasonal Events management with color preview
- 2025-12-05: Added Analytics dashboard with revenue charts and metrics
- 2025-12-05: Added Settings panel with feature toggles and payment config
- 2025-12-05: Added Data export/import functionality
- 2025-12-10: Fixed Supabase client integration with proper authentication
- 2025-12-10: Updated logo to user's custom branding (assets/logo.jpg)
- 2025-12-10: Enhanced floating cards styling on homepage
- 2025-12-10: Complete rewrite of authentication system (auth.js) with proper Supabase integration
- 2025-12-10: Created comprehensive supabase-client.js with session management and CRUD operations
- 2025-12-10: Built fully functional admin.js with dashboard, all panels loading from database
- 2025-12-10: Created premium dark theme admin.css for admin dashboard styling
- 2025-12-10: Fixed admin login flow - properly redirects to admin panel after authentication
- 2025-12-10: Admin panel now protects itself by redirecting non-authenticated users
- 2025-12-10: All admin tabs functional: Dashboard, Blogs, Products, Packages, Apps, Users, Audits, Purchases, Integrations, Discounts, Themes, Analytics, Settings

## User Preferences
- Vanilla HTML/CSS/JavaScript only (no frameworks)
- Hostinger shared hosting compatible
- Privacy-first ultra-premium aesthetic
- Dark theme for admin dashboard
