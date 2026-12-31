export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.IMGBB_API_KEY;
  if (!key) return res.status(500).json({ error: 'Chưa cấu hình IMGBB_API_KEY trên Vercel.' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    let raw = String(body.image || '').trim();
    if (!raw) return res.status(400).json({ error: 'Thiếu dữ liệu ảnh.' });
    const comma = raw.indexOf(',');
    if (comma !== -1) raw = raw.slice(comma + 1);

    const form = new URLSearchParams();
    form.append('key', key);
    form.append('image', raw);

    const r = await fetch('https://api.imgbb.com/1/upload', { method: 'POST', body: form });
    const data = await r.json();
    if (!r.ok || !data?.data?.url) {
      return res.status(r.status || 500).json({ error: data?.error?.message || 'Lỗi upload ImgBB.' });
    }
    return res.status(200).json({ url: data.data.url, deleteUrl: data.data.delete_url || '' });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Lỗi server.' });
  }
}
