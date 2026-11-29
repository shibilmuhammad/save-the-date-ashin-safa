# save-the-date-ashin-safa

Wedding Ceremony and Save the Date invitation for **Dr Ashin & Dr Alsafa**.

## Event Details
- **Groom**: Dr Ashin
- **Bride**: Dr Alsafa
- **Date**: Sunday, 24 January 2027
- **Time**: 4:00 PM Onwards
- **Venue**: AL-AMAN Convention Centre
- **Full Address**: AL-AMAN Convention Centre, Anchal, Kollam
- **Location**: [Google Maps Link](https://maps.app.goo.gl/PmEyKTehCUngAZNAA)

## Features
- **Cinematic Opening Screen**: Ornate circular burgundy & gold **AA** floral emblem, Italian luxury wedding typography, prominent bold date (`24.01.2027`), and top-right AL-AMAN venue logo.
- **Continuous Petals & Audio**: Falling burgundy petals canvas and background audio player with floating controls.
- **Invitation Message**: *"With the blessings of Almighty"* & *"We request the honour of your presence at the wedding ceremony of our son"*.
- **Couple Celebration Section**: Clean centerpiece for **Dr Ashin & Dr Alsafa** with wedding date banner.
- **Venue & Calendar**: Venue card with Google Maps navigation and one-click "Add to Calendar" (.ics download).
- **Interactive RSVP Experience**:
  - Creative choices: **"I'll Be There!"** & **"Sending My Love & Blessings"**.
  - Interactive guest counter control (`+` / `−`).
  - Warm personal wishes/blessings note field.
  - Heartfelt animated confirmation cards.
- **Private RSVP Dashboard (`/admin.html`)**:
  - Passcode protected (`ashin2027`).
  - Real-time KPI summary (total notes, confirmed guests, attending parties, blessings).
  - Search, filter by response status, and one-click **CSV Export for Excel**.
- **Backend & Database**:
  - Vercel Serverless Functions (`/api/rsvp`, `/api/rsvps`, `/api/export-rsvps`).
  - Native integration with **Supabase** via environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).
  - Local persistent fallback store for development.

## Setup Supabase (Optional for Production)
1. In your [Supabase](https://supabase.com) dashboard, open the **SQL Editor**.
2. Run the SQL statements provided in [schema.sql](file:///Users/shibilmuhammad/Documents/Career/save%20the%20date/save-the-date%20works/ashin%20%26%20safa/schema.sql).
3. In your Vercel project settings, add the environment variables:
   - `SUPABASE_URL` = your Supabase project URL
   - `SUPABASE_ANON_KEY` = your Supabase Anon public key
   - `RSVP_ADMIN_PIN` = `ashin2027` (or your private passcode)
