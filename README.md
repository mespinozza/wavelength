# Wavelength

A social music app with Mix sessions, intelligent shuffle modes, and freemium features.

## Features

### Core Features
- **Mix Sessions**: Collaborative music listening with real-time queue management
- **Intelligent Shuffle**: Real, Song-based, and Vibe-based shuffle modes
- **Mix Presets**: Conditional next-song rules ("If Track A plays, follow with Track B")
- **Social Features**: Likes, comments, mentions, and Song Drops
- **Profile Customization**: Profile songs, banners, bios, and color themes

### Freemium Model
- **Free Tier**: 3 playlists, 2 Mix Presets, 10 daily drops, Real shuffle only
- **Premium Tier**: Unlimited everything, all shuffle modes, full Mix controls, ad-free
- **Military/Healthcare Discount**: 10% off Premium with ID.me verification

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Payment**: Stripe for subscriptions
- **Verification**: ID.me for discount eligibility
- **State Management**: Zustand
- **Navigation**: React Navigation v6
- **Music Sources**: SoundCloud API, Audius API

## Getting Started

### Prerequisites
- Node.js 16+
- Expo CLI
- Firebase project
- Stripe account
- SoundCloud API key
- Audius API access

### Installation

1. Clone the repository:
```bash
git clone https://github.com/mespinozza/wavelength.git
cd wavelength
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your API keys and configuration.

4. Start the development server:
```bash
npm start
```

### Environment Variables

Create a `.env` file in the root directory:

```env
# Firebase Config
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id

# Stripe Config
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key

# API Config
EXPO_PUBLIC_API_URL=https://your-backend.com/api
EXPO_PUBLIC_SOUNDCLOUD_CLIENT_ID=your_soundcloud_client_id
EXPO_PUBLIC_AUDIUS_API_KEY=your_audius_api_key
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── config/             # Configuration files
│   └── firebase.ts     # Firebase setup
├── navigation/         # React Navigation setup
├── screens/           # Screen components
├── services/          # Business logic and API calls
│   ├── paymentService.ts    # Stripe integration
│   ├── featureGateService.ts # Freemium logic
│   └── musicService.ts      # Music API integration
├── store/             # Zustand stores
│   ├── authStore.ts   # Authentication state
│   └── playerStore.ts # Music player state
└── types/             # TypeScript type definitions
```

## Key Features Implementation

### Freemium System
The app implements a comprehensive freemium model with:
- Feature gates based on account type
- Usage limits for free users
- Upgrade prompts and payment integration
- Discount verification for veterans/healthcare

### Payment Integration
- Stripe Checkout for subscription management
- Deep linking for payment flow completion
- Discount application for verified users
- Subscription status management

### Music Integration
- SoundCloud API for track search and streaming
- Audius integration for decentralized music
- Queue management with real-time updates
- Multiple shuffle algorithms

## Development

### Running on iOS
```bash
npm run ios
```

### Running on Android
```bash
npm run android
```

### Building for Production
```bash
expo build:ios
expo build:android
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support, email support@wavelength.app or create an issue on GitHub.

## Roadmap

See [roadmap.md](./roadmap.md) for the complete feature specification and development plan.
