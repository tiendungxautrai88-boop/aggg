export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const sheetUrl = process.env.SHEET_WEBHOOK_URL;
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const from = String(body.from || 'Bạn').slice(0, 80);
  const text = String(body.text || '').slice(0, 1500);
  const place = String(body.place || '').slice(0, 300);
  const music = String(body.music || '').slice(0, 300);
  if (!text) return res.status(400).json({ error: 'Thiếu nội dung lời nhắn.' });

  if (sheetUrl) {
    try {
      const r = await fetch(sheetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, text, place, music })
      });
      if (!r.ok) return res.status(r.status).json({ error: 'Lỗi Google Sheets Webhook.' });
      return res.status(200).json({ ok: true, target: 'sheets' });
    } catch (e) {
      return res.status(500).json({ error: e.message || 'Lỗi gửi Google Sheets.' });
    }
  }

  return res.status(500).json({ error: 'Chưa cấu hình SHEET_WEBHOOK_URL trên Vercel.' });
}
