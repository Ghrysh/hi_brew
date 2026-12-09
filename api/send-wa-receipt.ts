import type { IncomingMessage, ServerResponse } from 'node:http';

interface RequestWithBody extends IncomingMessage {
  body?: {
    phone?: string;
    caption?: string;
    imageBase64?: string;
    filename?: string;
    orderId?: string;
  };
}

export default async function handler(req: RequestWithBody, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const fonnteToken = process.env.FONNTE_TOKEN;
  const { phone, caption, imageBase64, filename } = req.body || {};

  if (!phone || !caption) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Missing phone or caption' }));
    return;
  }

  if (!fonnteToken) {
    res.statusCode = 501;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ configured: false, error: 'WhatsApp gateway token not configured' }));
    return;
  }

  try {
    const form = new FormData();
    form.append('target', phone);
    form.append('message', caption);
    if (imageBase64) {
      const buffer = Buffer.from(imageBase64, 'base64');
      const file = new Blob([buffer], { type: 'image/png' });
      form.append('file', file, filename || 'struk-hibrew.png');
    }

    const gatewayRes = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: { Authorization: fonnteToken },
      body: form,
    });
    const data = await gatewayRes.json();

    res.statusCode = gatewayRes.ok ? 200 : 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: gatewayRes.ok, data }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: String(err) }));
  }
}
