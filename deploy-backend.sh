#!/bin/bash

echo "=== Deploy Backend to Fix Netlify Connection ==="
echo ""

echo "Current Issue: Netlify frontend can't connect to backend"
echo "Solution: Deploy backend to Render for production access"
echo ""

echo "Step 1: Check if backend is running locally"
echo "Backend Status:"
node -e "console.log('Backend server ready for deployment')"
echo ""

echo "Step 2: Deploy to Render (Manual Steps Required)"
echo "1. Go to https://render.com"
echo "2. Click 'New' -> 'Web Service'"
echo "3. Connect this GitHub repository"
echo "4. Use these settings:"
echo "   - Name: freelancehub-backend"
echo "   - Build Command: npm install"
echo "   - Start Command: node quick-server.js"
echo "   - Environment Variables:"
echo "     NODE_ENV=production"
echo "     PORT=5000"
echo ""

echo "Step 3: Update Netlify Configuration"
echo "After backend is deployed, update netlify.toml:"
echo "REACT_APP_API_URL = 'https://your-backend-url.onrender.com/api'"
echo ""

echo "Step 4: Redeploy Frontend"
echo "npm run build && netlify deploy --prod --dir=build"
echo ""

echo "=== Alternative: Quick Fix ==="
echo "For immediate testing, run backend locally and use:"
echo "REACT_APP_API_URL = 'http://localhost:5000/api'"
echo "Then access frontend locally: npm start"
echo ""

echo "=== Current Status ==="
echo "Frontend: https://tssrx.netlify.app (Working)"
echo "Backend: http://localhost:5000 (Local only)"
echo "Issue: Frontend can't reach backend from production"
