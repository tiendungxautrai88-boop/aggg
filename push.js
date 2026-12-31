export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const appId = process.env.ONESIGNAL_APP_ID;
  const restKey = process.env.ONESIGNAL_REST_API_KEY;
  if (!appId || !restKey) {
    return res.status(500).json({ error: 'Chưa cấu hình ONESIGNAL_APP_ID / ONESIGNAL_REST_API_KEY trên Vercel.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const title = String(body.title || '🌷 Lời nhắn mới').slice(0, 80);
    const text = String(body.text || 'Người thương vừa gửi cho bạn một lời nhắn!').slice(0, 200);
    const url = String(body.url || 'https://aggg-mu.vercel.app/');

    const r = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${restKey}`
      },
      body: JSON.stringify({
        app_id: appId,
        included_segments: ['All'],
        headings: { en: title, vi: title },
        contents: { en: text, vi: text },
        url
      })
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data?.errors?.[0] || 'Lỗi OneSignal.' });
    return res.status(200).json({ ok: true, id: data.id });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Lỗi server.' });
  }
}
