export default async function handler(req, res) {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return res.status(400).json({ error: 'Thiếu tọa độ lat/lon hợp lệ.' });
  }
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) return res.status(500).json({ error: 'Chưa cấu hình OPENWEATHER_API_KEY trên Vercel.' });

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=vi&appid=${encodeURIComponent(key)}`;
    const r = await fetch(url);
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data?.message || 'Lỗi OpenWeatherMap.' });
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=900');
    return res.status(200).json({
      temp: Math.round(data.main?.temp ?? 0),
      main: data.weather?.[0]?.main || '',
      desc: data.weather?.[0]?.description || '',
      city: data.name || ''
    });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Lỗi server.' });
  }
}
