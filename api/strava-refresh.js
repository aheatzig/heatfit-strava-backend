export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  // Validate origin
  const origin = req.headers.origin;
  const allowed = process.env.ALLOWED_ORIGIN || 'https://aheatzig.github.io';
  if (origin && origin !== allowed) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }

  const { refresh_token } = req.body;
  if (!refresh_token) {
    res.status(400).json({ error: 'Missing refresh token' });
    return;
  }

  try {
    const response = await fetch('https://www.strava.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.STRAVA_CLIENT_ID,
        client_secret: process.env.STRAVA_CLIENT_SECRET,
        refresh_token: refresh_token,
        grant_type: 'refresh_token'
      })
    });

    const data = await response.json();

    if (!response.ok) {
      res.status(response.status).json({ error: data.message || 'Token refresh failed', details: data });
      return;
    }

    res.status(200).json({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at
    });
  } catch (err) {
    console.error('Strava token refresh error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
