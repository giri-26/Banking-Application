# Windows frontend setup

The frontend uses React and Vite. From PowerShell, install its dependencies and start the development server:

```powershell
cd frontend
npm install
npm run dev
```

Vite normally serves the application at `http://localhost:5173/`. Start the backend separately at `http://localhost:5000`.

To build the production assets:

```powershell
npm run build
```

The frontend reads its API base URL from `VITE_API_BASE_URL`. Copy `.env.example` to `.env` in `frontend/` only when the API is hosted at a different URL. Keep all `.env` files private and do not commit them.
