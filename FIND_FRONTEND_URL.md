# How to Find Your Frontend URL on Render

## Step-by-Step Guide

### 1. Go to Your Render Dashboard
Visit: https://dashboard.render.com

### 2. Find Your Static Site Service
- Look in the left sidebar or main dashboard
- You should see a service with type "STATIC SITE" (not "WEB SERVICE")
- The name should be something like "collabzy-frontend" or whatever you named it

### 3. Click on Your Static Site Service
- Click on the service name to open it

### 4. Find the URL
The URL will be displayed at the top of the page, usually:
- **Service URL**: `https://your-service-name.onrender.com`
- Or look for a section that says "Live Site" or "Your site is live at"

### 5. Check Deployment Status
- Go to the **"Events"** tab
- Check if the deployment status shows:
  - ✅ **"Live"** or **"Deployed"** = Your site is ready!
  - ⏳ **"Building"** = Still deploying (wait a few minutes)
  - ❌ **"Failed"** = There's an error (check logs)

## If You Don't See a Static Site Service

### Option A: You Haven't Created It Yet
1. Click **"+ New"** → **"Static Site"**
2. Follow the steps in `FRONTEND_DEPLOYMENT.md`

### Option B: It's Still Deploying
- Wait 2-5 minutes
- Refresh the page
- Check the "Events" tab for progress

### Option C: Check All Services
- In Render dashboard, look at the list of all services
- Make sure you're looking for a **"STATIC SITE"** (not "WEB SERVICE")
- The backend is a "WEB SERVICE" named "collabzz"
- The frontend should be a separate "STATIC SITE"

## Common Issues

### Issue: "No services found"
**Solution**: You need to create the Static Site first. Go to "+ New" → "Static Site"

### Issue: Deployment failed
**Solution**: 
1. Go to "Events" tab
2. Click on the failed deployment
3. Check the logs for errors
4. Common issues:
   - Missing files
   - Build command errors (should be empty for static sites)
   - Repository connection issues

### Issue: URL shows 404
**Solution**: 
- Make sure `index.html` is in the root directory
- Check that files are committed to GitHub
- Verify Root Directory is empty (not set to a subfolder)

## Quick Checklist

- [ ] Created Static Site service on Render
- [ ] Connected GitHub repository
- [ ] Set Root Directory to empty (or not set)
- [ ] Deployment status shows "Live"
- [ ] Found the URL at the top of the service page

