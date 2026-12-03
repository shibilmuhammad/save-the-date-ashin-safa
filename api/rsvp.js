const { saveRSVP, WEDDING_SLUG } = require('./_storage');
const { sendRsvpNotification } = require('./_email');

module.exports = async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const body = req.body || {};
    const name = (body.name || '').trim();
    const phone = (body.phone || '').trim();
    const attendance = body.attendance === 'blessings' ? 'blessings' : 'attending';
    const guestCount = attendance === 'attending' ? Math.max(1, Math.min(10, parseInt(body.guestCount, 10) || 1)) : 0;
    const wishes = (body.wishes || '').trim();

    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Please provide your full name (at least 2 characters).'
      });
    }

    const rsvpPayload = {
      name,
      phone,
      attendance,
      guestCount,
      wishes,
      timestamp: body.timestamp || new Date().toISOString()
    };

    const result = await saveRSVP(rsvpPayload);

    // Send real-time notification email to shibilmuhammad6578@gmail.com
    let emailStatus = null;
    try {
      emailStatus = await sendRsvpNotification(rsvpPayload);
    } catch (emailErr) {
      console.warn('Notification email dispatch failed:', emailErr.message);
    }

    return res.status(200).json({
      success: true,
      message: attendance === 'attending' 
        ? "Wonderful! We can't wait to celebrate with you." 
        : "Thank you for your love and blessings. They'll mean so much to the couples.",
      storage: result.storedIn,
      ...(result.storageError ? { storageError: result.storageError } : {}),
      weddingSlug: WEDDING_SLUG,
      notified: emailStatus?.sent || false,
      emailProvider: emailStatus?.provider || null,
      ...(emailStatus?.resendError ? { fallbackReason: emailStatus.resendError } : {}),
      ...(!emailStatus?.sent && emailStatus?.error ? { emailError: emailStatus.error } : {})
    });

  } catch (error) {
    console.error('RSVP submission error:', error);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred while saving your RSVP. Please try again.'
    });
  }
};
