export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return res.status(500).json({ error: 'Chưa cấu hình DISCORD_WEBHOOK_URL trên Vercel.' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const title = String(body.title || 'Thông báo Đôi').slice(0, 120);
    const text = String(body.text || '').slice(0, 1000);
    if (!text) return res.status(400).json({ error: 'Thiếu nội dung.' });

    const r = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{ title, description: text, color: 0xf43f5e, timestamp: new Date().toISOString() }]
      })
    });
    if (!r.ok) return res.status(r.status).json({ error: 'Discord Webhook trả về lỗi.' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Lỗi server.' });
  }
}
