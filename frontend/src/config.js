// The deployed frontend receives this value from Vercel's environment variables.
// The fallback keeps local development working on the existing Vite setup.
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5005"
).replace(/\\/$/, "");
