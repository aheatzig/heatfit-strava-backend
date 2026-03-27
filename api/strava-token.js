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

  const { code } = req.body;
  if (!code) {
    res.status(400).json({ error: 'Missing authorization code' });
    return;
  }

  try {
    const response = await fetch('https://www.strava.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.STRAVA_CLIENT_ID,
        client_secret: process.env.STRAVA_CLIENT_SECRET,
        code: code,
        grant_type: 'authorization_code'
      })
    });

    const data = await response.json();

    if (!response.ok) {
      res.status(response.status).json({ error: data.message || 'Token exchange failed', details: data });
      return;
    }

    // Return tokens and athlete info to frontend
    res.status(200).json({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      athlete: data.athlete ? { id: data.athlete.id, firstname: data.athlete.firstname } : null
    });
  } catch (err) {
    console.error('Strava token exchange error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
