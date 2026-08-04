// Vercel serverless function: receives the Contact Us form submission and
// sends it via Resend. Configure these in the Vercel project's Environment
// Variables (Settings -> Environment Variables) -- never commit real keys:
//
//   RESEND_API_KEY    (required) API key from resend.com
//   CONTACT_TO_EMAIL   (optional) where inquiries land, defaults to info@electrowiremedical.com.
//                       Comma-separate multiple addresses, e.g. "a@x.com, b@x.com"
//   CONTACT_FROM_EMAIL (optional) verified sender, defaults to Resend's shared
//                       onboarding@resend.dev address, which works with zero
//                       domain setup -- swap in a verified address once a
//                       sending domain is added in Resend.

function escapeHtml(value) {
  return String(value || "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ""));
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (err) {
      body = {};
    }
  }
  body = body || {};

  const { fname = "", lname = "", role = "", email = "", phone = "", message = "", _gotcha = "" } = body;

  // Honeypot: real users never fill this hidden field. Pretend success so bots move on.
  if (_gotcha) {
    res.status(200).json({ ok: true });
    return;
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ error: "A valid email address is required." });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set");
    res.status(500).json({ error: "Email is not configured yet. Please email info@electrowiremedical.com directly." });
    return;
  }

  const toAddresses = (process.env.CONTACT_TO_EMAIL || "info@electrowiremedical.com")
    .split(",")
    .map((addr) => addr.trim())
    .filter(Boolean);
  const fromAddress = process.env.CONTACT_FROM_EMAIL || "ElectroWire Website <onboarding@resend.dev>";
  const name = `${fname} ${lname}`.trim();

  const html = `
    <h2>New contact form submission</h2>
    <p><strong>Name:</strong> ${escapeHtml(name) || "(not provided)"}</p>
    <p><strong>Role:</strong> ${escapeHtml(role) || "(not provided)"}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(phone) || "(not provided)"}</p>
    <p><strong>Message:</strong><br>${escapeHtml(message).replace(/\n/g, "<br>") || "(not provided)"}</p>
  `;

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: toAddresses,
        reply_to: email,
        subject: `[Website] ${role || "Contact"} inquiry from ${name || email}`,
        html,
      }),
    });

    if (!resendResponse.ok) {
      const errText = await resendResponse.text();
      console.error("Resend error:", resendResponse.status, errText);
      res.status(502).json({ error: "Failed to send message. Please email info@electrowiremedical.com directly." });
      return;
    }

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact form send failed:", err);
    res.status(500).json({ error: "Failed to send message. Please email info@electrowiremedical.com directly." });
  }
};
