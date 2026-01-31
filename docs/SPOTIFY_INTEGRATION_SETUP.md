# Spotify Integration Setup

This document explains how to set up the real Spotify API integration in the Home settings section.

## Prerequisites

1. **Spotify Developer Account**: You need a Spotify Developer account to create an application
2. **Node.js Environment**: The integration uses Next.js API routes

## Setup Steps

### 1. Create Spotify Application

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Click "Create App"
3. Fill in the application details:
   - **App name**: `Ledgrly Integration`
   - **App description**: `Music integration for Ledgrly dashboard`
   - **Website**: `http://localhost:3011`
   - **Redirect URI**: `http://localhost:3011/api/spotify/callback`
4. Save the application

### 2. Get API Credentials

After creating the app, you'll get:
- **Client ID**: Used in the frontend
- **Client Secret**: Used in the backend (keep this secret!)

### 3. Environment Variables

Add these to your `.env.local` file:

```env
# Spotify API Configuration
NEXT_PUBLIC_SPOTIFY_CLIENT_ID=your_spotify_client_id_here
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
NEXT_PUBLIC_APP_URL=http://localhost:3011
```

### 4. Features

The Spotify integration includes:

#### **Real-time Playback Control**
- ✅ **Play/Pause**: Control actual Spotify playback
- ✅ **Skip Tracks**: Next/Previous track controls
- ✅ **Volume Control**: Real volume adjustment
- ✅ **Progress Bar**: Live track progress
- ✅ **Device Selection**: Choose active playback device

#### **Advanced Controls**
- ✅ **Shuffle**: Toggle shuffle mode
- ✅ **Repeat**: Cycle through repeat modes (off/context/track)
- ✅ **Track Info**: Real track name, artist, album, and artwork
- ✅ **Time Display**: Current position and total duration

#### **Authentication**
- ✅ **OAuth Flow**: Secure Spotify authorization
- ✅ **Token Refresh**: Automatic token renewal
- ✅ **Session Management**: Persistent login state

### 5. API Endpoints

The integration uses these Next.js API routes:

- `/api/spotify/callback` - OAuth callback handler
- `/api/spotify/refresh` - Token refresh endpoint

### 6. Usage

1. **Go to Settings** → **Home** section
2. **Click "Connect Spotify Account"** button
3. **Authorize** the application in Spotify
4. **Start controlling** your music!

### 7. Troubleshooting

#### Common Issues:

**"Failed to connect to Spotify"**
- Check your environment variables
- Verify the redirect URI matches exactly
- Ensure the Spotify app is properly configured

**"No Active Device"**
- Open Spotify on any device (phone, computer, etc.)
- Start playing any track
- The integration will detect the active device

**"Token expired"**
- The app automatically refreshes tokens
- If issues persist, try reconnecting your account

### 8. Security Notes

- Client secret is only used server-side
- Access tokens are stored securely in HTTP-only cookies
- Refresh tokens are encrypted and stored securely
- All API calls use proper authentication headers

### 9. Development vs Production

**Development:**
- Uses `http://localhost:3011` as redirect URI
- HTTP cookies for local development

**Production:**
- Update redirect URI to your production domain
- Use HTTPS cookies for security
- Update `NEXT_PUBLIC_APP_URL` to production URL

## API Scopes Used

The integration requests these Spotify permissions:
- `user-read-playback-state` - Read current playback
- `user-modify-playback-state` - Control playback
- `user-read-currently-playing` - Get current track
- `user-read-private` - Read user profile
- `user-read-email` - Read email for account info
- `streaming` - Control playback on devices
- `user-read-playback-position` - Get track position
- `user-read-recently-played` - Read recent tracks

## Future Enhancements

Potential features to add:
- Playlist management
- Search and queue tracks
- Crossfade control
- Audio quality settings
- Collaborative playlist support 