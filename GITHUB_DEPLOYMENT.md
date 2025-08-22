# GitHub Pages Deployment Guide

## Step 1: Create GitHub Account (If you don't have one)
1. Go to github.com
2. Sign up for a free account

## Step 2: Create a New Repository
1. Click the "+" icon in top right → "New repository"
2. Name your repository: `department-portal` (or any name you prefer)
3. Make it **Public** (GitHub Pages requires public repos for free hosting)
4. Don't initialize with README (we'll upload files manually)
5. Click "Create repository"

## Step 3: Upload Files to GitHub
### Method A: Web Upload (Easiest)
1. Go to your new repository page
2. Click "Add file" → "Upload files"
3. Drag and drop ALL files from your project folder:
   - index.html
   - manifest.json
   - service-worker.js
   - database.js
   - app.js
   - styles.css
   - TODO.md
4. Click "Commit changes"

### Method B: Using Git Commands (Recommended for updates)
1. Install Git from git-scm.com
2. Open Command Prompt in your project folder
3. Run these commands:
```bash
git init
git add .
git commit -m "Initial commit - Department Portal Mobile App"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git push -u origin main
```

## Step 4: Enable GitHub Pages
1. Go to your repository on GitHub
2. Click "Settings" tab
3. Scroll down to "Pages" section on left sidebar
4. Under "Source", select:
   - Branch: `main`
   - Folder: `/ (root)`
5. Click "Save"

## Step 5: Wait for Deployment
1. GitHub will now deploy your site
2. It may take 1-2 minutes
3. Refresh the Pages section to see your live URL
4. Your app will be available at: `https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/`

## Step 6: Test Your Deployed App
1. Open your GitHub Pages URL on your phone
2. Test all functionalities:
   - Login with sample accounts
   - Navigation between tabs
   - Offline functionality (enable airplane mode after loading)
3. **Install as mobile app:**
   - In mobile browser, tap the share icon (iOS) or menu (Android)
   - Select "Add to Home Screen"
   - The app will now work like a native mobile app

## Sample Accounts for Testing:
- **Course Rep:** ID: `CS2023001`, Password: `password123`
- **Student:** ID: `CS2023002`, Password: `password123`

## Important Notes:
1. **HTTPS is automatic** - GitHub Pages provides SSL certificate
2. **Service Worker will work** - HTTPS is required for service workers
3. **Updates are easy** - Just upload changed files and they deploy automatically
4. **Free hosting** - GitHub Pages is completely free

## Troubleshooting:
- If service worker doesn't work, clear browser cache and reload
- Ensure all files are in the root directory
- Check browser console for any errors (F12)

## Next Steps:
1. Customize the app for your actual department
2. Add real student data
3. Set up actual timetable and calendar events
4. Consider adding authentication for security

Your mobile app is now live and can be installed on any mobile device!
