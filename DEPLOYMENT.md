# Wavelength Deployment Guide

## Prerequisites

Before deploying Wavelength, ensure you have:

- Node.js 16+ installed
- Expo CLI (`npm install -g @expo/cli`)
- Firebase project with billing enabled
- Stripe account with API keys
- SoundCloud developer account
- Audius API access

## Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project named "wavelength-app"
3. Enable Google Analytics (optional)

### 2. Enable Authentication

1. Go to Authentication > Sign-in method
2. Enable Email/Password
3. Enable Google Sign-In
4. Enable Apple Sign-In (for iOS)
5. Add authorized domains for your app

### 3. Create Firestore Database

1. Go to Firestore Database
2. Create database in production mode
3. Choose your preferred location
4. Deploy security rules from `firestore.rules`

### 4. Set up Storage

1. Go to Storage
2. Create default bucket
3. Configure security rules for profile images

### 5. Get Configuration

1. Go to Project Settings
2. Add your apps (iOS, Android, Web)
3. Download configuration files
4. Copy the config values to your `.env` file

## Stripe Setup

### 1. Create Stripe Account

1. Sign up at [Stripe Dashboard](https://dashboard.stripe.com)
2. Complete account verification
3. Enable test mode for development

### 2. Create Products and Prices

```javascript
// Premium Monthly
stripe.prices.create({
  unit_amount: 1149, // $11.49
  currency: 'usd',
  recurring: {interval: 'month'},
  product_data: {name: 'Wavelength Premium'},
});

// Premium Monthly (Discounted)
stripe.prices.create({
  unit_amount: 1034, // $10.34 (10% off)
  currency: 'usd',
  recurring: {interval: 'month'},
  product_data: {name: 'Wavelength Premium (Discounted)'},
});
```

### 3. Set up Webhooks

Create webhook endpoints for:
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

## API Keys Setup

### 1. SoundCloud API

1. Apply for SoundCloud API access
2. Get your Client ID
3. Configure OAuth callback URLs

### 2. Audius API

1. Contact Audius for API access
2. Get your API key
3. Review rate limits and terms

### 3. ID.me Integration

1. Contact ID.me for partner integration
2. Set up verification flows
3. Configure callback URLs

## Environment Configuration

Create `.env` file with your keys:

```env
# Firebase
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=wavelength-app.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=wavelength-app
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=wavelength-app.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id

# Stripe
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_key

# Backend API
EXPO_PUBLIC_API_URL=https://api.wavelength.app

# Music APIs
EXPO_PUBLIC_SOUNDCLOUD_CLIENT_ID=your_client_id
EXPO_PUBLIC_AUDIUS_API_KEY=your_api_key

# ID.me
EXPO_PUBLIC_IDME_CLIENT_ID=your_client_id
```

## Backend Setup

### 1. Cloud Functions (Recommended)

Deploy Firebase Cloud Functions for:
- Stripe webhook handling
- User account management
- Analytics processing
- Content moderation

### 2. API Endpoints

Required endpoints:
- `POST /create-checkout-session`
- `POST /handle-webhook`
- `POST /start-verification`
- `GET /user-analytics`

## Deployment Steps

### 1. Development Build

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on simulator/device
npx expo run:ios
npx expo run:android
```

### 2. Production Build

```bash
# Build for iOS
eas build --platform ios --profile production

# Build for Android
eas build --platform android --profile production

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

### 3. Web Deployment

```bash
# Build for web
npx expo export --platform web

# Deploy to hosting service
# (Vercel, Netlify, Firebase Hosting, etc.)
```

## Security Checklist

- [ ] Firestore security rules deployed
- [ ] Storage security rules configured
- [ ] API keys secured and rotated
- [ ] HTTPS enforced on all endpoints
- [ ] Rate limiting implemented
- [ ] Input validation on all forms
- [ ] Content moderation system active
- [ ] User data encryption at rest
- [ ] Audit logging enabled
- [ ] Privacy policy and terms updated

## Monitoring & Analytics

### 1. Firebase Analytics

- Track user engagement
- Monitor crash reports
- Analyze user flows
- A/B test features

### 2. Performance Monitoring

- Monitor app performance
- Track API response times
- Monitor database queries
- Set up alerts for issues

### 3. Business Metrics

- Track subscription conversions
- Monitor churn rates
- Analyze feature usage
- Track revenue metrics

## Legal Requirements

### 1. Privacy Compliance

- GDPR compliance for EU users
- CCPA compliance for California users
- Data retention policies
- User data export/deletion

### 2. Music Licensing

- Ensure proper music licensing
- Track usage for royalty payments
- Comply with DMCA requirements
- Implement content ID systems

### 3. Terms of Service

- Platform terms and conditions
- User guidelines and rules
- Content moderation policies
- Intellectual property protection

## Launch Checklist

- [ ] All environments tested
- [ ] Security audit completed
- [ ] Performance testing passed
- [ ] Analytics tracking verified
- [ ] Payment flows tested
- [ ] Legal documents finalized
- [ ] App store assets prepared
- [ ] Marketing materials ready
- [ ] Support documentation complete
- [ ] Team training completed

## Post-Launch

### 1. Monitor Key Metrics

- Daily/Monthly Active Users
- Subscription conversion rates
- App store ratings and reviews
- Customer support tickets
- Performance metrics

### 2. Iterate Based on Feedback

- User feedback analysis
- Feature usage analytics
- Performance optimizations
- Bug fixes and improvements

### 3. Scale Infrastructure

- Database performance optimization
- CDN implementation
- Caching strategies
- Load balancing
- Microservices migration (if needed)

## Support & Maintenance

### 1. Regular Updates

- Security patches
- Feature updates
- Performance improvements
- Bug fixes

### 2. Customer Support

- In-app support system
- Email support
- FAQ documentation
- Community forums

### 3. Backup & Recovery

- Database backups
- Disaster recovery plan
- Data restoration procedures
- Business continuity planning
