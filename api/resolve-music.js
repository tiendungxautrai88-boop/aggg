// Vercel Serverless Helper: Resolves shortlinks (on.soundcloud.com, etc.) & extracts page title for music links
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const rawUrl = String(req.query.url || '').trim();
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    return res.status(400).json({ error: 'Invalid url' });
  }
  try {
    const parsed = new URL(rawUrl);
    if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) {
      return res.status(400).json({ error: 'Blocked host' });
    }
    const r = await fetch(rawUrl, {
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ChungDoiMusicBot/1.0)' }
    });
    const finalUrl = r.url || rawUrl;
    const html = (await r.text()).slice(0, 35000);
    const ogTitle = (html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) || [])[1] || '';
    const tagTitle = (html.match(/<title[^>]*>([^<]+)<\/title>/i) || [])[1] || '';
    let title = (ogTitle || tagTitle)
      .replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
      .replace(/\s*\|\s*(Zing MP3|NhacCuaTui|Spotify|SoundCloud|YouTube).*$/i, '')
      .replace(/\s*-\s*(Zing MP3|NhacCuaTui).*$/i, '')
      .trim();
    return res.status(200).json({ finalUrl, title });
  } catch (e) {
    return res.status(200).json({ finalUrl: rawUrl, title: '' });
  }
}
