export default async function handler(req, res) {
  const q = String(req.query.q || '').trim();
  if (!q) return res.status(400).json({ error: 'Thiếu từ khóa tìm kiếm.' });

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(500).json({ error: 'Chưa cấu hình YOUTUBE_API_KEY trên Vercel.' });

  try {
    const url =
      'https://www.googleapis.com/youtube/v3/search' +
      `?part=snippet&type=video&videoEmbeddable=true&maxResults=5&q=${encodeURIComponent(q)}&key=${encodeURIComponent(key)}`;
    const r = await fetch(url);
    const data = await r.json();
    if (!r.ok) {
      return res.status(r.status).json({ error: data?.error?.message || 'Lỗi gọi YouTube API.' });
    }
    const items = (data.items || [])
      .filter((it) => it.id && it.id.videoId)
      .map((it) => ({
        id: it.id.videoId,
        title: it.snippet?.title || 'Không rõ tên',
        channel: it.snippet?.channelTitle || '',
        thumb: it.snippet?.thumbnails?.default?.url || ''
      }));
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ items });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Lỗi server.' });
  }
}
