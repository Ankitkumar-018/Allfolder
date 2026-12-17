import { env } from '../../../config/env.js';

/**
 * Gmail API client using a stored OAuth2 refresh token — implemented with
 * plain REST calls so the app doesn't need the full googleapis SDK for one endpoint.
 */
async function getAccessToken() {
  const { clientId, clientSecret, refreshToken } = env.email.gmail;

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  if (!response.ok) {
    throw new Error(`Gmail token refresh failed (${response.status})`);
  }

  const data = await response.json();
  return data.access_token;
}

function buildRawMessage({ to, from, subject, html }) {
  const message = [
    `To: ${to}`,
    `From: ${from}`,
    `Subject: ${subject}`,
    'Content-Type: text/html; charset=utf-8',
    '',
    html,
  ].join('\r\n');

  return Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function send({ to, subject, html }) {
  const accessToken = await getAccessToken();
  const raw = buildRawMessage({ to, from: env.email.gmail.user, subject, html });

  const response = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    }
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Gmail API error (${response.status}): ${body}`);
  }

  return response.json();
}
