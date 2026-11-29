const { getRSVPs, verifyAdminAuth, WEDDING_SLUG } = require('./_storage');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization, x-admin-pin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Security Check: Protected with Passcode
  if (!verifyAdminAuth(req)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid or missing admin passcode.'
    });
  }

  try {
    const { source, records } = await getRSVPs();

    // Calculate Summary Statistics
    let attendingParties = 0;
    let totalConfirmedGuests = 0;
    let blessingsOnly = 0;

    records.forEach(r => {
      if (r.attendance === 'attending') {
        attendingParties++;
        totalConfirmedGuests += (Number(r.guest_count) || 1);
      } else {
        blessingsOnly++;
      }
    });

    return res.status(200).json({
      success: true,
      weddingSlug: WEDDING_SLUG,
      dataSource: source,
      summary: {
        totalResponses: records.length,
        attendingParties,
        totalConfirmedGuests,
        blessingsOnly
      },
      rsvps: records
    });

  } catch (error) {
    console.error('RSVP list error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve RSVP records.'
    });
  }
};
