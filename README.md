# Econ Marker

AI-powered Edexcel A Level Economics marker (9EC0 / 8EC0).  
Marks Section B DRQ questions (5, 10, 12, 15 marks) and Section C essays (25 marks) using Gemini 2.0 Flash.

## Deploy in 5 minutes

### 1. Push to GitHub
- Create a new repository on github.com (e.g. `econ-marker`)
- Upload all these files, or use:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/econ-marker.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your `econ-marker` GitHub repository
4. Under **Environment Variables**, add:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini API key from [aistudio.google.com](https://aistudio.google.com)
5. Click **Deploy**

That's it. Vercel will give you a URL like `econ-marker.vercel.app` you can share with friends.

## Free tier limits
- Gemini 2.0 Flash: 10 requests/min, 250 requests/day (free)
- If you hit limits, wait until the next day or get a second API key

## Local development
```bash
npm install
echo "GEMINI_API_KEY=your_key_here" > .env.local
npm run dev
```
Then open http://localhost:3000
