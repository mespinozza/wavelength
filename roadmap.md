Wavelength MVP – Build Specification
1. Core App Features
1.1 Authentication & Profiles

Sign Up/Login Methods:

Email + Password

Google Sign-In

Apple Sign-In (required if Google Sign-In is available on iOS)

Profile Fields:

Username/handle (unique)

Bio (multi-line)

Short description/tagline

Profile picture (Firebase Storage)

Banner image (Firebase Storage)

Profile color (theme tint)

Profile song (cover art + title shown above bio, plays on click)

Profile Controls:

Public or Followers-only profile visibility

Toggles for showing: Likes, Top Artists, Top Tracks, Playlists, Mix Presets

1.2 Music Playback Integration

Use SoundCloud API/Widget and Audius API for track search, streaming, and metadata.

Playback UI:

Play/Pause, Skip, Seek

Up Next queue (always visible)

Track info: title, artist, cover art, source badge

Queue Actions:

Play Next

Add to Queue

Make Next Song in Queue

Rearrange queue order (host only in Mix)

1.3 Shuffle Modes

Real Shuffle: true random, no repeats until all songs in list are played.

Shuffle by Song: start with a seed song → bias playback to similar tracks in the playlist based on tags, genre, BPM, etc.

Shuffle by Vibe: user picks from preset vibes (Late Night Ride, Head-Bumping, Focus Flow, Sunny Day, Heartbreak Mode) → bias queue to matching vibe tags.

1.4 Mix (Group Session)

Create a session ("Mix") and invite others with a link/QR code.

Host options:

Allow Outside Presets (ON/OFF)

Lock queue editing (ON/OFF)

Queue rules:

Presets insert songs in join order (FIFO).

Host can always reorder queue.

Participants can reorder if allowed by host.

Participants can:

Add songs from search or library

Grab songs to like or add to personal playlists

1.5 Conditional Next Song (Mix Presets)

Users can create Mix Presets: “If Track A plays, always follow with Track B.”

Options:

Enable/Disable globally

Share presets on profile

In Mix sessions:

If outside presets allowed → they apply in join order

If not allowed → only host presets run

1.6 Social Interactions

Likes:

Songs, playlists, artists (public count shown)

Comments & Mentions:

Time-stamped optional comments on tracks

@mention users (autocomplete from follows/session participants)

Song Drops:

“Messages” style view with no text — only songs + emoji reactions

Tap to open track page/player

Auto-archive oldest after soft limit (e.g., 200 drops/thread)

2. Data Model (Firestore)
users/{uid}
  - handle
  - avatarUrl
  - bannerUrl
  - bio
  - tagline
  - profileColor
  - profileSong {trackId, source, title, artist, artworkUrl}
  - visibility ("public"|"followers")
  - createdAt

playlists/{playlistId}
  - ownerId
  - title
  - tracks[] {trackId, source}
  - likesCount
  - shuffleMode
  - vibeLabel
  - visibility

mixes/{mixId}
  - hostId
  - inviteCode
  - allowOutsidePresets
  - queue[] {trackId, source, addedBy, addedAt}
  - nowPlaying
  - createdAt

presets/{presetId}
  - ownerId
  - triggerTrackId
  - nextTrackId
  - isPublic
  - isEnabled
  - createdAt

likes/{likeId}
  - userId
  - entityType ("song"|"playlist"|"artist")
  - entityId

comments/{commentId}
  - trackId
  - userId
  - text
  - timestampInTrack
  - createdAt

drops/{dropId}
  - threadId
  - fromUserId
  - trackId
  - emoji
  - createdAt

dropThreads/{threadId}
  - userIdA
  - userIdB
  - lastActivityAt

3. Firebase Setup

Authentication:

Enable Email/Password, Google, Apple providers.

Firestore:

Create collections per the above model.

Storage:

Buckets for avatars, banners.

Security Rules:

Only owner can edit their profile/playlists.

Public read for tracks/artists data.

Write permissions for session queue if host allows.

4. Frontend Build Plan (React Native)

Tech stack:

React Native (Expo recommended for faster build & OAuth)

Firebase JS SDK

Expo AuthSession (Google), Expo Apple Authentication

React Navigation for screen flow

Zustand or Redux for state management

Screens:

Auth:

Email/Google/Apple sign-in

Home Feed:

Recent likes, drops, mix invites

Player:

Queue, shuffle controls, presets toggle

Mix Session:

Live queue, add songs, rearrange if allowed

Search:

From SoundCloud/Audius APIs

Profile:

View/edit profile, profile song, display toggles

Song Page:

Comments, likes, drop button

Drops:

Thread view, send songs with emoji

5. Key MVP Algorithms

Real Shuffle: Maintain unplayedSet until exhausted.

Shuffle by Song: Score tracks in playlist by similarity to seed song (genre, BPM, tags).

Shuffle by Vibe: Rank by vibe tag weight, with occasional off-vibe for variety.

Preset Execution: On track start, if match found in active presets → insert next track in queue immediately after current.

6. MVP Limitations (to keep scope lean)

No offline caching of songs.

No user-to-user messaging beyond Song Drops.

No custom vibe creation (preset vibes only).

No full-blown recommendation engine — rely on SoundCloud/Audius tags.