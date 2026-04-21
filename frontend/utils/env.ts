export function getApiBaseUrl() {
  const envUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (envUrl) {
    return envUrl.replace(/\/$/, "");
  }
  // Fallback to deployed backend
  return "https://mindconnect-backend-4yen.onrender.com/api/v1";
}
