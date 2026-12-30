// Vercel Serverless Redirect: Start TikTok Login Kit OAuth v2
export default async function handler(req, res) {
  const clientKey = process.env.TIKTOK_CLIENT_KEY;
  if (!clientKey) {
    return res.status(503).json({ error: 'Missing TIKTOK_CLIENT_KEY in Vercel Environment Variables' });
  }
  const redirectUri = process.env.TIKTOK_REDIRECT_URI || `https://${req.headers.host}/api/tiktok-callback`;
  const state = Math.random().toString(36).slice(2, 12);
  const url = `https://www.tiktok.com/v2/auth/authorize/?client_key=${encodeURIComponent(clientKey)}&scope=user.info.basic&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;
  return res.redirect(302, url);
}
