# Quick Start Guide

Get SMT Monitor up and running in less than 5 minutes.

## Prerequisites

- Node.js 18+ installed
- pnpm (recommended) or npm

## Installation

```bash
# Clone the repository (if applicable)
git clone <repository-url>
cd smt-monitor

# Install dependencies
pnpm install
# or
npm install
```

## Development

```bash
# Start the development server
pnpm dev
# or
npm run dev
```

The app will be available at `http://localhost:5173`

## Features Overview

### 🎯 Landing Page
- Full marketing page with hero section
- Feature showcase
- Pricing overview
- Testimonials
- Agency information

### 📊 Single User Dashboard
- Create and manage monitoring services
- Real-time analytics
- Sentiment analysis
- Budget tracking
- Data export

### 🏢 Agency Dashboard  
- Multi-client management
- Aggregate analytics
- Client-specific tracking
- Revenue overview

### 💰 Pricing Page
- Interactive calculator
- Subscription plans
- Animated visualizations

### 📝 Blog
- Media monitoring articles
- PR best practices
- Industry insights

## Demo Accounts

The app includes demo data and automatic login:

**Single User:**
- Click "Start Free Trial" or access dashboard directly
- Auto-logs in as demo user

**Agency User:**
- Click "Explore Agency Dashboard"
- Auto-logs in as demo agency

## Navigation

### Main Menu:
- **Home** - Landing page
- **Features** - Core features section
- **Pricing** - Pricing calculator and plans
- **Blog** - Industry articles
- **Sign In** - Login page

### User Actions:
- **Start Free Trial** - Enterprise sign-up
- **Explore Agency Dashboard** - Agency demo
- **Sign In** - Login page

## Quick Tour

### 1. Landing Page
- Showcases all features
- Clear CTAs for sign-up
- Agency partner information

### 2. Dashboard (Single User)
- Click "+" to create monitoring service
- Fill in keywords, budget, duration
- View real-time analytics
- Export data in multiple formats

### 3. Agency Dashboard
- View all clients at a glance
- Manage multiple monitoring services
- Track revenue and performance
- Add new clients

### 4. Create Monitoring Service
- Enter service name
- Add keywords to monitor
- Set budget (min $100)
- Choose duration
- Select monitoring frequency

## Key Components

```
LandingPage       - Marketing homepage
Dashboard         - Single user interface
AgencyDashboard   - Agency management interface
CreateServiceModal - Service creation form
PricingPage       - Pricing and plans
BlogPage          - Articles listing
```

## Build for Production

```bash
# Create optimized production build
pnpm build
# or
npm run build

# Preview production build
pnpm preview
# or
npm run preview
```

Build output will be in the `/dist` directory.

## Customization

### Colors
Edit `/src/styles/theme.css` to change the color scheme:
- Primary background: `#0a1628`
- Accent color: `#0cd4aa`
- Text colors: Various shades

### Content
- Landing page: `/src/app/components/LandingPage.tsx`
- Pricing: `/src/app/components/PricingPage.tsx`
- Blog: `/src/app/components/BlogPage.tsx`

### Mock Data
Mock data is in `/src/lib/demoData.ts` and `/src/lib/mockData.ts`

## Troubleshooting

### Port Already in Use
```bash
# Change port in vite.config.ts
server: {
  port: 3000
}
```

### Build Fails
```bash
# Clear and reinstall
rm -rf node_modules
rm -rf dist
pnpm install
pnpm build
```

### Styles Not Loading
- Check that Tailwind CSS is properly configured
- Verify `/src/styles/tailwind.css` is imported
- Clear browser cache

## Next Steps

1. **Explore the App**: Navigate through all pages
2. **Customize Content**: Update copy and branding
3. **Connect Backend**: Replace mock data with real API calls
4. **Deploy**: Follow [DEPLOYMENT.md](./DEPLOYMENT.md)
5. **Optimize**: Check [OPTIMIZATION.md](./OPTIMIZATION.md)

## Documentation

- [README.md](./README.md) - Full project documentation
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide
- [OPTIMIZATION.md](./OPTIMIZATION.md) - Performance tips
- [BACKEND_DOCUMENTATION.md](./BACKEND_DOCUMENTATION.md) - Backend architecture

## Support

For questions or issues:
1. Check the documentation files
2. Review the code comments
3. Check Vite and React documentation

---

**Happy monitoring! 🚀**
