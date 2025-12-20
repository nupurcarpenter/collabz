# Render Deployment Guide

## Problem Fixed
Render was trying to use Docker, but this is a Node.js application. The `render.yaml` file has been created to configure Render correctly.

## Steps to Deploy

### 1. Push the render.yaml file to GitHub
```bash
git add render.yaml
git commit -m "Add Render configuration for Node.js deployment"
git push
```

### 2. Configure Environment Variables in Render Dashboard

Go to your Render service → **Environment** tab and add these variables:

**Required Variables:**
- `NODE_ENV` = `production`
- `MONGODB_URI` = Your MongoDB Atlas connection string
  - Example: `mongodb+srv://username:password@cluster.mongodb.net/collabzy?retryWrites=true&w=majority`
- `JWT_SECRET` = Your secret key (use a strong random string)
- `FRONTEND_URL` = Your frontend URL (set this after deploying frontend)
  - Example: `https://your-frontend.onrender.com` or your custom domain

**Optional Variables (already have defaults):**
- `JWT_EXPIRE` = `7d`
- `JWT_COOKIE_EXPIRE` = `7`
- `RATE_LIMIT_WINDOW_MS` = `900000`
- `RATE_LIMIT_MAX_REQUESTS` = `100`

**Note:** `PORT` is automatically set by Render - don't add it manually.

### 3. Verify Service Settings

In Render Dashboard → **Settings** tab, verify:
- **Environment:** Node (not Docker)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

### 4. Redeploy

After pushing `render.yaml` and setting environment variables:
- Click **Manual Deploy** → **Deploy latest commit**
- Or wait for automatic deployment if auto-deploy is enabled

### 5. Check Build Logs

After deployment starts, check the **Logs** tab to ensure:
- ✅ No Dockerfile errors
- ✅ `npm install` runs successfully
- ✅ Server starts on the assigned port
- ✅ MongoDB connection succeeds

## Common Issues

### Issue: Still seeing Dockerfile error
**Solution:** Go to Settings → Environment → Change from "Docker" to "Node"

### Issue: MongoDB connection fails
**Solution:** 
1. Check your MongoDB Atlas IP whitelist - add `0.0.0.0/0` for Render's IPs
2. Verify `MONGODB_URI` is correct in Render environment variables

### Issue: CORS errors
**Solution:** 
1. Set `FRONTEND_URL` environment variable to your frontend URL
2. Make sure your frontend makes requests to the Render backend URL (not localhost)

### Issue: Build succeeds but service crashes
**Solution:** Check logs for:
- Missing environment variables
- Database connection issues
- Port binding errors

## Testing After Deployment

1. Visit your Render service URL (e.g., `https://collabz-i3v6.onrender.com`)
2. You should see: `{"success":true,"message":"Welcome to Collabzy API",...}`
3. Test an endpoint: `https://your-backend.onrender.com/api/auth/register`

## Frontend Deployment

After backend is deployed, update your frontend to use the Render backend URL:

1. Replace all `http://localhost:3001` with your Render backend URL
2. Deploy frontend (can use Render Static Site or another service)
3. Update `FRONTEND_URL` in backend environment variables

