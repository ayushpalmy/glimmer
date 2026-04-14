# Glimmer - AI Virtual Try-On App

## Product Overview
Glimmer is a premium AI Virtual Try-On mobile app built with Expo (React Native). It delivers a luxury beauty brand experience where users can upload their photos and virtually try on different makeup, hair, and beard styles using AI.

## Tech Stack
- **Frontend**: Expo SDK 54, React Native, Expo Router (file-based routing)
- **Backend**: FastAPI (Python), MongoDB
- **Styling**: StyleSheet.create() with dark luxury theme
- **Fonts**: Playfair Display (headings), DM Sans (body)
- **State**: AsyncStorage (key: `glimmer_user`)

## Color Palette
- Background: `#0D0D0D`
- Surface: `#1A1A1A`
- Gold Accent: `#C9A84C`
- White Text: `#FFFFFF`
- Grey Subtext: `#888888`

## Screens

### 1. Login (`/index.tsx`)
- Full-screen dark bg, Glimmer logo (gold sparkle icon + Playfair text)
- Tagline: "Try on any look. Instantly."
- Gold "Continue with Google" button (MOCK auth)
- Privacy text: "Your photos are never stored on our servers."

### 2. Home (`/(tabs)/home.tsx`)
- Top bar: Logo + user avatar (initials, 32px circle)
- Photo upload zone (dashed gold border) + "Take Selfie" button
- Photo tips (4 checkmarks)
- 10 Quick Look buttons in 2-column grid
- Hex color picker input
- Reference photo upload with consent checkbox
- Gold "Generate Look →" CTA

### 3. Result (`/result.tsx`)
- Loading screen with cycling messages (4 stages)
- Before/After image slider with draggable divider
- Style name (gold), "AI Generated" label
- Action buttons: Download (paid only), Share, Try Another Look, Report
- Free users: blur overlay with lock + upgrade CTA

### 4. Looks (`/(tabs)/looks.tsx`)
- "My Looks" heading
- 2-column grid of past results (thumbnail, style name, date, download icon)
- Free tier: blurred cards with lock upgrade overlay
- Empty state: icon + "Your looks will appear here" + gold CTA

### 5. Plans (`/(tabs)/plans.tsx`)
- "Choose Your Look Plan" heading
- India (₹) / Global ($) toggle
- 4 plan cards: Free, Starter, Basic, Pro
- Current plan highlighted with gold border
- Refund policy checkbox required before checkout

### 6. Profile (`/(tabs)/profile.tsx`)
- Avatar, name (Playfair), email (grey), gold plan badge
- Stats: Tries remaining + Renews on date
- Upgrade Plan + Manage Subscription buttons
- Privacy info card
- Delete account (with confirmation modal)
- Terms/Privacy/Refund links
- Sign Out (red)

## Backend API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/google` | Mock Google sign-in |
| GET | `/api/user/{user_id}` | Get user profile |
| DELETE | `/api/user/{user_id}` | Delete account + data |
| POST | `/api/generate-look` | Mock AI look generation |
| GET | `/api/looks/{user_id}` | Get user's past looks |
| GET | `/api/plans` | Get plan options (India/Global) |
| POST | `/api/checkout` | Mock checkout/upgrade |

## Quick Look Styles
1. K-Beauty Glam (Makeup)
2. Old Money Hair (Hair)
3. Y2K Blonde (Hair)
4. Retro 90s Waves (Hair)
5. Cyberpunk Color (Hair)
6. Full Glamour (Makeup)
7. Clean Girl Look (Makeup)
8. Bollywood Bridal (Makeup)
9. Street Style Fade (Men's Hair)
10. Spiritual Beard (Men's Beard)

## MOCKED Features
- Google Auth: Returns mock user (Demo User / demo@glimmer.app)
- AI Generation: Returns random Unsplash placeholder images
- Payment: Updates plan directly in MongoDB (no real payment gateway)

## Micro-interactions
- Buttons: scale(0.97) on press
- Cards: gold glow shadow on selected state
- Navigation: active tab icons gold fill + translateY(-2)
- Loading: progress bar + cycling text messages
- Page transitions: fade animation (150ms)
