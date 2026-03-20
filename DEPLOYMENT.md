# Deployment Guide - SMT Monitor

This guide will help you deploy SMT Monitor to production.

## Pre-Deployment Checklist

- [x] All console.logs removed
- [x] Unused imports cleaned up
- [x] Production README created
- [x] .gitignore configured
- [x] Environment template created
- [x] Meta tags optimized for SEO
- [x] Responsive design tested
- [x] All navigation links working

## Build Process

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Build for Production

```bash
pnpm build
```

This will create an optimized production build in the `/dist` directory.

### 3. Preview Production Build (Optional)

```bash
pnpm preview
```

## Deployment Options

### Option 1: Static Hosting (Recommended)

SMT Monitor is a static React application and can be deployed to any static hosting service:

#### Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel --prod`
3. Follow the prompts

#### Netlify
1. Connect your Git repository
2. Build command: `pnpm build`
3. Publish directory: `dist`
4. Deploy!

#### GitHub Pages
1. Add to `package.json`:
   ```json
   "homepage": "https://yourusername.github.io/smt-monitor"
   ```
2. Install gh-pages: `pnpm add -D gh-pages`
3. Add scripts:
   ```json
   "predeploy": "pnpm build",
   "deploy": "gh-pages -d dist"
   ```
4. Run: `pnpm deploy`

#### AWS S3 + CloudFront
1. Create S3 bucket with static website hosting enabled
2. Upload `/dist` contents to S3
3. Configure CloudFront distribution
4. Set up custom domain (optional)

### Option 2: Docker Deployment

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install -g pnpm
RUN pnpm install
COPY . .
RUN pnpm build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Create `nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

Build and run:
```bash
docker build -t smt-monitor .
docker run -p 80:80 smt-monitor
```

## Environment Variables

If you need to configure environment variables:

1. Copy `.env.example` to `.env`
2. Fill in your values
3. Rebuild the application

**Note:** Vite only exposes variables prefixed with `VITE_` to the client.

## Post-Deployment

### 1. Test All Features
- [ ] Landing page loads correctly
- [ ] Navigation works across all pages
- [ ] Sign-up forms function properly
- [ ] Login page works
- [ ] Dashboard loads with mock data
- [ ] Agency dashboard accessible
- [ ] Pricing page displays correctly
- [ ] Blog page loads all articles
- [ ] All buttons and links work
- [ ] Mobile responsiveness verified

### 2. Performance Optimization

Run Lighthouse audit:
- Performance: Target 90+
- Accessibility: Target 90+
- Best Practices: Target 90+
- SEO: Target 90+

### 3. Analytics Setup (Optional)

If you want to track user behavior:
1. Set up Google Analytics 4
2. Add tracking ID to `.env`
3. Implement tracking in components

### 4. Custom Domain

If using a custom domain:
1. Configure DNS records
2. Set up SSL certificate (usually automatic with hosting providers)
3. Update any hardcoded URLs if necessary

## Monitoring & Maintenance

### Performance Monitoring
- Use tools like Vercel Analytics, Netlify Analytics, or Google Analytics
- Monitor Core Web Vitals
- Track error rates

### Updates
- Regularly update dependencies
- Test thoroughly before deploying updates
- Use semantic versioning for releases

### Backup
- Keep backups of your repository
- Document any customizations
- Version control all changes

## Troubleshooting

### Build Fails
- Clear `node_modules` and reinstall: `rm -rf node_modules && pnpm install`
- Clear build cache: `rm -rf dist`
- Check for TypeScript errors

### 404 Errors on Refresh
- Ensure your hosting supports SPA routing
- Configure redirects to `index.html`
- For Netlify, create `_redirects` file:
  ```
  /*    /index.html   200
  ```

### Styling Issues
- Check that all Tailwind classes are being generated
- Verify that custom CSS is loading
- Clear browser cache

## Security Considerations

- Never commit `.env` files with sensitive data
- Use HTTPS in production (usually handled by hosting provider)
- Implement Content Security Policy headers
- Regular security audits of dependencies

## Support

For deployment issues or questions:
- Check the hosting provider's documentation
- Review Vite's deployment guide
- Consult the project README.md

## Future Enhancements

When ready to connect a real backend:
1. Update API endpoints in `.env`
2. Replace mock data with real API calls
3. Implement authentication flow
4. Add error handling and loading states
5. Set up database connections
6. Implement real-time features (WebSockets, etc.)

---

**Ready to deploy?** Run `pnpm build` and follow your preferred deployment method above!
