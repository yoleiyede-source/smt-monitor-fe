# SMT Monitor

A modern web application for automated media monitoring, social listening, and competitor analysis. Built with React, TypeScript, and Tailwind CSS.

## Features

### Core Monitoring Modes
- **Instant Monitor**: On-demand real-time insights for quick brand checks and crisis monitoring
- **Automated Monitor**: 24/7 continuous monitoring with intelligent alerts and automated reporting
- **Press Coverage**: Track media mentions across global news outlets and publications

### Key Capabilities
- Real-time sentiment analysis
- Multi-channel monitoring (50+ social platforms, news sources, blogs, forums)
- Advanced data visualization and reporting
- Flexible pricing: Pay-as-you-use or monthly/annual subscriptions
- Agency/Reseller support with multi-client management
- White-label solutions for agencies
- Export data in multiple formats (CSV, Excel, PDF, JSON)

### For Agencies
- Multi-client dashboard
- Wholesale partner pricing
- White-label reports and dashboards
- Centralized campaign management

## Tech Stack

- **Frontend**: React 18.3.1, TypeScript
- **Styling**: Tailwind CSS v4, Custom CSS with glassmorphism effects
- **UI Components**: Radix UI, Lucide React icons
- **Charts**: Recharts
- **Forms**: React Hook Form
- **Build Tool**: Vite 6.3.5
- **Fonts**: Work Sans (Google Fonts)

## Design System

### Colors
- Background: `#0a1628` (Dark teal)
- Primary Accent: `#0cd4aa` (Cyan)
- Text: `#e2e8f0` (Light gray)
- Secondary Text: `#94a3b8` (Muted gray)

### Theme
- Modern dark theme with glassmorphism effects
- Gradient text accents
- Smooth transitions and hover effects
- Responsive design for all screen sizes

## Project Structure

```
/src
  /app
    /components
      - LandingPage.tsx
      - Dashboard.tsx
      - AgencyDashboard.tsx
      - CreateServiceModal.tsx
      - SignUpEnterprise.tsx
      - SignUpAgency.tsx
      - Login.tsx
      - PricingPage.tsx
      - BlogPage.tsx
      - Navigation.tsx
      - Footer.tsx
      /ui (Reusable UI components)
    App.tsx (Main entry point)
  /styles
    - theme.css
    - fonts.css
  /imports (Figma assets)
```

## Getting Started

### Installation

```bash
# Install dependencies
pnpm install
```

### Development

```bash
# Start development server
pnpm dev
```

### Build for Production

```bash
# Build the project
pnpm build
```

The build output will be in the `/dist` directory.

## Key Components

### Landing Page
Full-featured marketing page with:
- Hero section with dashboard preview
- Core features showcase
- How it works section
- Testimonials
- Agency partner information
- Pricing overview
- Call-to-action sections

### Dashboard
Main application interface featuring:
- Service creation and management
- Real-time analytics
- Sentiment analysis charts
- Budget tracking
- Mention timeline
- Data export options

### Agency Dashboard
Specialized interface for PR agencies:
- Multi-client management
- Aggregate analytics
- Client-specific service tracking
- Revenue overview
- Wholesale pricing management

### Pricing Page
Interactive pricing page with:
- Pay-as-you-use calculator
- Monthly/Annual subscription plans
- Enterprise options
- Animated word cloud visualization

### Blog
Content marketing hub with articles about:
- Media monitoring best practices
- PR strategies
- Social listening tips
- Industry insights

## Forms & Authentication

- Enterprise sign-up with free trial
- Agency partner registration
- Login page with password recovery
- Country selection for global users

## Deployment Notes

- All console.logs removed for production
- Unused imports cleaned up
- Optimized for performance
- SEO-friendly structure
- Mobile-responsive design

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Proprietary - All rights reserved

## Contact

For questions or support, please contact the SMT Monitor team.
