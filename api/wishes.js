const { getRSVPs, WEDDING_SLUG } = require('./_storage');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { source, records } = await getRSVPs();

    // Expose only public guest wishes (never phone numbers or guest counts)
    const publicWishes = (records || [])
      .filter((r) => String(r.wishes || '').trim().length > 0 && String(r.name || '').trim().length > 0)
      .slice(0, 30)
      .map((r) => ({
        name: String(r.name).trim(),
        wishes: String(r.wishes).trim(),
        attendance: r.attendance === 'blessings' ? 'blessings' : 'attending',
        created_at: r.created_at || null
      }));

    return res.status(200).json({
      success: true,
      weddingSlug: WEDDING_SLUG,
      dataSource: source,
      wishes: publicWishes
    });
  } catch (error) {
    console.error('Public wishes fetch error:', error);
    return res.status(500).json({
      success: false,
      error: 'Unable to load guest wishes right now.'
    });
  }
};
