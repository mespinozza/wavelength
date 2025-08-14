# Social Authentication Setup

## Google Sign In Setup

1. **Go to Firebase Console** → Authentication → Sign-in method
2. **Enable Google Provider**
3. **Get your Web Client ID:**
   - Go to Google Cloud Console
   - Navigate to APIs & Credentials
   - Find your OAuth 2.0 client (Web application)
   - Copy the Client ID
4. **Add to your .env file:**
   ```
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_web_client_id_here.googleusercontent.com
   ```

## Apple Sign In Setup

1. **Go to Firebase Console** → Authentication → Sign-in method
2. **Enable Apple Provider**
3. **Apple Developer Account Setup:**
   - Enable "Sign In with Apple" capability
   - Configure your App ID with Sign In with Apple
4. **No additional .env variables needed** - handled automatically by Expo

## Current Status

✅ **Email/Password Authentication** - Fully functional
✅ **Google Sign In** - Ready (needs Google Web Client ID in .env)
✅ **Apple Sign In** - Ready (iOS only, works automatically)

## Testing

- **Google Sign In**: Will work on both iOS and Android when properly configured
- **Apple Sign In**: iOS only, includes haptic feedback and proper error handling
- **Email/Password**: Includes validation, error handling, and success messages

## Notes

- All social auth automatically creates user profiles in Firestore
- Handles existing users and new user creation seamlessly
- Includes proper error handling and user feedback
- Falls back gracefully if services are unavailable
