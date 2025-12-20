# Backend Render Settings (Web Service)

## Correct Settings for Your Backend

Go to your backend service (`collabzz`) → **Settings** tab:

### Build & Deploy Section:

```
Environment: Node
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

## Detailed Explanation:

### Root Directory:
```
backend
```
This tells Render your `package.json` and `server.js` are in the `backend/` folder.

### Build Command:
```
npm install
```
This installs all dependencies from `package.json` (express, mongoose, etc.)

### Start Command:
```
npm start
```
This runs `node server.js` (as defined in your package.json)

## Complete Backend Settings:

1. **Service Type**: Web Service
2. **Environment**: Node
3. **Root Directory**: `backend`
4. **Build Command**: `npm install`
5. **Start Command**: `npm start`
6. **Auto-Deploy**: Yes (if you want automatic deployments)

## Verify Your Settings:

1. Go to Render Dashboard
2. Click on your backend service (`collabzz`)
3. Go to **Settings** tab
4. Scroll to **"Build & Deploy"** section
5. Verify:
   - ✅ Root Directory = `backend`
   - ✅ Build Command = `npm install`
   - ✅ Start Command = `npm start`

## If Backend Still Not Working:

1. Check **Events** tab for error logs
2. Verify **Environment Variables** are set:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `NODE_ENV` = `production`
3. Check if deployment status shows "Live" or "Failed"

## Common Issues:

### Issue: "Cannot find module"
**Solution**: Make sure Root Directory is set to `backend`

### Issue: "Port already in use"
**Solution**: Render sets PORT automatically - your code already handles this with `process.env.PORT || 5000`

### Issue: "MongoDB connection failed"
**Solution**: Check `MONGODB_URI` environment variable is correct

