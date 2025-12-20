# Logo Storage

This directory stores user-uploaded profile images.

## Structure

- `brands/` - Brand profile images
- `creators/` - Creator profile images
- `default-brand-logo.svg` - Default brand avatar
- `default-creator-logo.svg` - Default creator avatar

## File Naming

Profile images are saved using the user's unique ID:
- Format: `{userId}.{extension}`
- Supported formats: PNG, JPG, JPEG

## Notes

- Images are stored locally in the browser's localStorage
- Recommended size: Minimum 200x200px
- Square images work best for profile pictures
