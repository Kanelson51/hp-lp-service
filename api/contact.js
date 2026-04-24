// Vercel Serverless Function — Contact form handler with Resend
// POST /api/contact
// Required env vars: RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, industry, budget, message } = req.body || {};

  // Validation
  if (!name || !email || !industry) {
    return res.status(400).json({ error: 'お名前・メールアドレス・業種は必須です' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'メールアドレスの形式が正しくありません' });
  }
  if (name.length > 100 || email.length > 200 || (message && message.length > 5000)) {
    return res.status(400).json({ error: '入力文字数が上限を超えています' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_NOTIFY_EMAIL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey || !toEmail) {
    console.error('Missing RESEND_API_KEY or CONTACT_TO_EMAIL env var');
    return res.status(500).json({ error: 'サーバー設定エラー。直接メールでご連絡ください' });
  }

  const escape = (s) => String(s || '').replace(/[<>&"']/g, (c) => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const subject = `【HP・LP制作】新しいお問い合わせ — ${escape(name)}様`;
  const html = `
    <div style="font-family:sans-serif;line-height:1.7;color:#333">
      <h2 style="color:#1a1a2e;border-bottom:2px solid #FFD700;padding-bottom:8px">新しいお問い合わせ</h2>
      <table style="border-collapse:collapse;width:100%;max-width:600px">
        <tr><td style="padding:10px;background:#f5f5f5;font-weight:700;width:140px">お名前</td><td style="padding:10px;border-bottom:1px solid #eee">${escape(name)}</td></tr>
        <tr><td style="padding:10px;background:#f5f5f5;font-weight:700">メール</td><td style="padding:10px;border-bottom:1px solid #eee"><a href="mailto:${escape(email)}">${escape(email)}</a></td></tr>
        <tr><td style="padding:10px;background:#f5f5f5;font-weight:700">業種</td><td style="padding:10px;border-bottom:1px solid #eee">${escape(industry)}</td></tr>
        <tr><td style="padding:10px;background:#f5f5f5;font-weight:700">ご希望</td><td style="padding:10px;border-bottom:1px solid #eee">${escape(budget) || '—'}</td></tr>
        <tr><td style="padding:10px;background:#f5f5f5;font-weight:700;vertical-align:top">相談内容</td><td style="padding:10px;border-bottom:1px solid #eee;white-space:pre-wrap">${escape(message) || '—'}</td></tr>
      </table>
      <p style="margin-top:24px;color:#888;font-size:12px">HP・LP制作サービス LP フォームより送信</p>
    </div>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Resend API error:', response.status, errorText);
      return res.status(502).json({ error: 'メール送信に失敗しました。時間をおいて再度お試しください' });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Contact form error:', err);
    return res.status(500).json({ error: 'サーバーエラー。時間をおいて再度お試しください' });
  }
}
