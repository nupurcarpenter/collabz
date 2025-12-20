# Publish Directory for Frontend Static Site

## Answer: Leave Empty OR Use `.` (dot)

### Option 1: Leave Empty (Preferred)
```
Publish Directory: (leave empty - don't type anything)
```

### Option 2: If Render Requires a Value
```
Publish Directory: .
```

The `.` (dot) means "current directory" - which is the root of your repository.

## Why?

Your HTML files are in the **root directory** of your repository:
- `index.html` ← in root
- `signup.html` ← in root
- `brandlogin.html` ← in root
- `creatorlogin.html` ← in root
- etc.

So Render should serve files from the root, which is what `.` means.

## Complete Settings Summary:

```
Name: collabzy-frontend
Branch: main
Root Directory: (empty)
Build Command: echo "Static site - no build needed"
Publish Directory: .  ← Use this if required, or leave empty
```

## If You Have a Subfolder (You Don't)

If your HTML files were in a folder like `frontend/` or `public/`, you would use:
```
Publish Directory: frontend
```

But since your files are in the root, use `.` or leave empty!

