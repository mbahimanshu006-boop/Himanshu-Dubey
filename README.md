# ParkSense AI — Smart Parking Assistant

Advanced Smart Parking Assistant with AI slot assignment, real-time map, and automated billing.

## 🚀 Deployment Instructions

This project is a React + Vite application with an Express backend.

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

### Vercel Deployment

To deploy on Vercel:
1. Push this code to a GitHub repository.
2. Connect the repository to Vercel.
3. Vercel will automatically detect the project.
4. Set the **Build Command** to `npm run build`.
5. Set the **Output Directory** to `dist`.

## 🛠️ Environment Variables

No external environment variables are required for the demo. The system uses simulated real-time data.

## 📈 Extending with a Real Database

To transition from simulated data to a real database (like Supabase or PlanetScale):

1. **Replace `localStorage`**: Update `src/App.tsx` to fetch and persist sessions using an API.
2. **Update `server.ts`**: Connect the Express server to your database.
3. **Real-time Updates**: Replace `setInterval` with WebSockets (e.g., Socket.io or Supabase Realtime) for true multi-user synchronization.
4. **Auth**: Integrate Firebase Auth or Supabase Auth for user accounts.

## 📦 Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, Motion (Framer Motion)
- **Icons**: Lucide React
- **QR Codes**: qrcode.react
- **Backend**: Express (Vite Middleware)
- **Language**: TypeScript
