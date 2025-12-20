# Frontend Deployment Guide for Render

## Step-by-Step Instructions

### 1. Create a New Static Site on Render

1. Go to your Render Dashboard: https://dashboard.render.com
2. Click **"+ New"** button (top right)
3. Select **"Static Site"**

### 2. Connect Your Repository

1. **Connect GitHub**: If not already connected, authorize Render to access your GitHub
2. **Select Repository**: Choose `nupurcarpenter/collabz`
3. **Branch**: Select `main`

### 3. Configure Static Site Settings

Fill in the following:

- **Name**: `collabzy-frontend` (or any name you prefer)
- **Branch**: `main`
- **Root Directory**: Leave **empty** (since your HTML files are in the root)
- **Build Command**: Leave **empty** (no build needed for static HTML)
- **Publish Directory**: Leave **empty** (files are already in root)

### 4. Create Static Site

Click **"Create Static Site"**

### 5. Wait for Deployment

Render will:
- Clone your repository
- Deploy your static files
- Provide you with a URL like: `https://collabzy-frontend.onrender.com`

### 6. Update Backend CORS (Important!)

After your frontend is deployed, you need to update the backend to allow requests from your frontend URL:

1. Go to your **backend service** (`collabzz`) on Render
2. Go to **Environment** tab
3. Update `FRONTEND_URL` to your frontend URL:
   - Example: `https://collabzy-frontend.onrender.com`
4. Click **"Save Changes"**
5. The backend will automatically redeploy

**Note**: The backend CORS is already configured to use `process.env.FRONTEND_URL`, so once you set this environment variable, it will automatically allow requests from your frontend.

### 7. Test Your Deployment

1. Visit your frontend URL
2. Try signing up/logging in
3. Test the features to ensure everything works

## Your URLs

- **Backend API**: `https://collabzz-nzlj.onrender.com`
- **Frontend**: `https://your-frontend-name.onrender.com` (will be provided after deployment)

## Troubleshooting

### Issue: CORS errors when accessing frontend
**Solution**: Make sure `FRONTEND_URL` in backend environment variables matches your frontend URL exactly (including `https://`)

### Issue: Images not loading
**Solution**: Make sure `image.jpg`, `main.jpg`, and the `assets/` folder are committed to GitHub

### Issue: 404 errors on page refresh
**Solution**: This is normal for static sites. Users should navigate using the app's navigation, not by refreshing on sub-pages.

## Alternative: Deploy Frontend Files Only

If you want to deploy only frontend files (excluding backend folder), you can:

1. Create a separate GitHub repository for frontend only
2. Or use Render's "Root Directory" feature (but this is more complex)

The current setup (frontend files in root) works perfectly for Static Site deployment!

