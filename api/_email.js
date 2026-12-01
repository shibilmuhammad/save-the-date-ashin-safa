/**
 * RSVP Email Notification Service
 * Dispatches real-time email alerts to the couple / organizer upon new RSVP submissions.
 * 
 * Supports:
 * 1. Resend API (if RESEND_API_KEY environment variable is configured)
 * 2. FormSubmit AJAX Relay (zero-config, direct to recipient email)
 */

const NOTIFICATION_EMAIL = process.env.RSVP_NOTIFICATION_EMAIL || 'shibilmuhammad6578@gmail.com';
const DEFAULT_RESEND_FROM = 'Dr Ashin & Dr Alsafa <rsvp@mail.invitegram.in>';

function parseRecipients(raw) {
  return String(raw || '')
    .split(',')
    .map((email) => email.trim())
    .filter(Boolean);
}

async function sendRsvpNotification(rsvp) {
  const isAttending = rsvp.attendance === 'attending';
  const attendanceText = isAttending ? "I'll Be There! (Attending)" : "Sending My Love & Blessings";
  const guestCountText = isAttending ? `${rsvp.guestCount} guest(s)` : '0 (Blessings only)';
  const phoneText = rsvp.phone || 'Not provided';
  const wishesText = rsvp.wishes || 'No message provided';
  const dateFormatted = new Date(rsvp.timestamp || Date.now()).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const subject = isAttending
    ? `🎉 RSVP: ${rsvp.name} is attending (${guestCountText})`
    : `💌 RSVP: ${rsvp.name} sent blessings`;

  const recipients = parseRecipients(NOTIFICATION_EMAIL);
  let resendError = null;

  // Provider 1: Resend (if RESEND_API_KEY is available)
  if (process.env.RESEND_API_KEY) {
    try {
      const fromEmail = (process.env.RESEND_FROM || DEFAULT_RESEND_FROM).trim();
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: fromEmail,
          to: recipients,
          subject: subject,
          text: [
            `Dr Ashin & Dr Alsafa Wedding - New RSVP`,
            `Guest: ${rsvp.name}`,
            `Status: ${attendanceText}`,
            `Guests Count: ${guestCountText}`,
            `Mobile: ${phoneText}`,
            `Wishes & Blessings: ${wishesText}`,
            `Time: ${dateFormatted}`
          ].join('\n'),
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: 0 auto; background: #FAF7F2; padding: 24px; border-radius: 12px; border: 1px solid #DFCA9B;">
              <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="color: #6B1D2F; margin: 0;">Dr Ashin & Dr Alsafa Wedding</h2>
                <p style="color: #8C6A3E; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; margin-top: 4px;">New RSVP Submission</p>
              </div>
              <div style="background: #ffffff; padding: 20px; border-radius: 8px; border: 1px solid rgba(107, 29, 47, 0.1);">
                <p style="margin: 0 0 10px;"><strong>Guest:</strong> ${rsvp.name}</p>
                <p style="margin: 0 0 10px;"><strong>Status:</strong> <span style="display: inline-block; padding: 3px 8px; border-radius: 6px; background: ${isAttending ? '#e8f5e9' : '#fff3e0'}; color: ${isAttending ? '#2e7d32' : '#e65100'}; font-weight: bold; font-size: 13px;">${attendanceText}</span></p>
                <p style="margin: 0 0 10px;"><strong>Guests Count:</strong> ${guestCountText}</p>
                <p style="margin: 0 0 10px;"><strong>Mobile:</strong> ${phoneText}</p>
                <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid #eee;">
                  <strong style="color: #6B1D2F;">Wishes & Blessings:</strong>
                  <blockquote style="margin: 8px 0; padding: 10px 14px; background: #FAF7F2; border-left: 3px solid #6B1D2F; font-style: italic; color: #3E0E19; border-radius: 4px;">
                    ${wishesText}
                  </blockquote>
                </div>
                <p style="font-size: 12px; color: #888; margin-top: 16px; margin-bottom: 0;">Time: ${dateFormatted}</p>
              </div>
            </div>
          `
        })
      });

      if (res.ok) {
        const resData = await res.json().catch(() => ({}));
        return { sent: true, provider: 'resend', id: resData.id || null };
      }
      const errBody = await res.text().catch(() => '');
      resendError = `HTTP ${res.status}: ${errBody}`;
      console.warn(`Resend API error (${res.status}):`, errBody);
    } catch (err) {
      resendError = err.message;
      console.warn('Resend email error:', err.message);
    }
  } else {
    resendError = 'RESEND_API_KEY missing in environment';
  }

  // Provider 2: FormSubmit Relay (Zero-setup fallback directly to email)
  try {
    const primaryRecipient = recipients[0] || NOTIFICATION_EMAIL;
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(primaryRecipient)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Origin': 'https://save-the-date-ashin-safa.vercel.app',
        'Referer': 'https://save-the-date-ashin-safa.vercel.app/'
      },
      body: JSON.stringify({
        _subject: subject,
        _captcha: 'false',
        _template: 'table',
        'Couple': 'Dr Ashin & Dr Alsafa',
        'Guest Name': rsvp.name,
        'Attendance': attendanceText,
        'Guest Count': guestCountText,
        'Phone Number': phoneText,
        'Wishes & Blessings': wishesText,
        'Submitted At': dateFormatted
      })
    });

    const data = await res.json().catch(() => ({}));
    const accepted = res.ok && (data.success === true || data.success === 'true');
    return {
      sent: accepted,
      provider: 'formsubmit',
      details: data,
      resendError,
      error: accepted ? null : (data.message || `FormSubmit HTTP ${res.status}`)
    };
  } catch (err) {
    console.error('FormSubmit email error:', err);
    return { sent: false, provider: 'formsubmit', error: err.message, resendError };
  }
}

module.exports = { sendRsvpNotification, NOTIFICATION_EMAIL };
