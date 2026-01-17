# Instagram Media Viewer 📸

A legal Instagram media viewer using the official Instagram Basic Display API. Users can only access their own content.

## 🚀 Features
- Login with Instagram using OAuth 2.0
- View your own Instagram media (images & videos)
- Download your own content legally
- Responsive design
- Secure authentication

## ⚠️ Legal Notice
This application strictly follows Instagram's Terms of Service:
- Only accesses user's own content
- Requires explicit user permission
- Uses official Instagram API
- Does not allow downloading others' content

## 🛠️ Setup Instructions

### Prerequisites
1. Create a Facebook Developer account
2. Register an Instagram app at [Facebook Developer Portal](https://developers.facebook.com/)
3. Add Instagram Basic Display product
4. Add Instagram Test Users

### Environment Variables
Create a `.env` file in the root directory:

```env
INSTAGRAM_APP_ID=your_app_id_here
INSTAGRAM_APP_SECRET=your_app_secret_here
REDIRECT_URI=http://localhost:3000/auth/instagram/callback
SESSION_SECRET=your_session_secret_here
