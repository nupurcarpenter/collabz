# Render Static Site Settings

## Required Settings (if Render asks for Build Command)

If Render **requires** you to fill the Build Command field, use:

```
Build Command: echo "Static site - no build needed"
```

Or simply:

```
Build Command: echo "Deploying static files"
```

## Complete Settings for Your Static Site:

```
Name: collabzy-frontend
Branch: main
Root Directory: (leave empty or don't set)
Build Command: echo "Static site - no build needed"
Publish Directory: (leave empty or don't set)
```

## What This Does:

- `echo` just prints a message - it doesn't actually build anything
- Your HTML/CSS/JS files will be served as-is
- This satisfies Render's requirement without doing unnecessary work

## Alternative (if echo doesn't work):

```
Build Command: true
```

The `true` command always succeeds and does nothing - perfect for static sites!

