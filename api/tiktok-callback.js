// Vercel Serverless OAuth Callback: TikTok Login Kit v2
// Set TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, and optional TIKTOK_REDIRECT_URI in Vercel Environment Variables.
export default async function handler(req, res) {
  const code = String(req.query.code || '').trim();
  const error = String(req.query.error || '').trim();
  if (error || !code) {
    return res.redirect(302, '/?tiktok_err=' + encodeURIComponent(error || 'missing_code'));
  }

  const clientKey = process.env.TIKTOK_CLIENT_KEY;
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET;
  const redirectUri = process.env.TIKTOK_REDIRECT_URI || `https://${req.headers.host}/api/tiktok-callback`;

  if (!clientKey || !clientSecret) {
    return res.redirect(302, '/?tiktok_err=missing_env_keys');
  }

  try {
    const tr = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri
      }).toString()
    });
    const td = await tr.json();
    if (!tr.ok || !td.access_token) {
      return res.redirect(302, '/?tiktok_err=token_failed');
    }

    const ur = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url', {
      headers: { Authorization: `Bearer ${td.access_token}` }
    });
    const ud = await ur.json();
    const user = ud?.data?.user || {};
    const name = encodeURIComponent(user.display_name || 'TikTok User');
    const avatar = encodeURIComponent(user.avatar_url || '');
    return res.redirect(302, `/?tiktok_name=${name}&tiktok_avatar=${avatar}`);
  } catch (e) {
    return res.redirect(302, '/?tiktok_err=server_error');
  }
}
