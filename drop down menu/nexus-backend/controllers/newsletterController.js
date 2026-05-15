const Newsletter = require('../models/Newsletter');
const { sendEmail } = require('../utils/email');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// POST /api/newsletter/subscribe
exports.subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return sendError(res, 400, 'Email is required.');

    const existing = await Newsletter.findOne({ email });
    if (existing) {
      if (existing.isActive) return sendError(res, 400, 'This email is already subscribed.');
      // Re-subscribe
      existing.isActive = true;
      existing.unsubscribedAt = undefined;
      await existing.save();
      return sendSuccess(res, 200, 'Welcome back! You have been re-subscribed.');
    }

    await Newsletter.create({ email, source: req.body.source || 'website' });

    // Confirmation email
    sendEmail({
      to: email,
      subject: 'You\'re subscribed to Mishpahhah Nexus!',
      html: `
        <div style="font-family:Arial,sans-serif;background:#04060f;color:#e2eaf5;padding:40px;max-width:600px;margin:auto;border:1px solid rgba(0,200,255,0.2);border-radius:12px;">
          <h2 style="color:#00c8ff;letter-spacing:2px;">YOU'RE IN!</h2>
          <p style="color:#8899b3;line-height:1.8;">Thanks for subscribing to the Mishpahhah Nexus newsletter. You'll receive our latest articles, innovation insights, and Academy updates every two weeks.</p>
          <p style="color:#8899b3;font-size:0.8rem;margin-top:30px;">To unsubscribe at any time, <a href="${process.env.CLIENT_URL}/api/newsletter/unsubscribe?email=${email}" style="color:#00c8ff;">click here</a>.</p>
        </div>`,
    }).catch((e) => console.error('Newsletter confirm email failed:', e.message));

    sendSuccess(res, 201, 'Successfully subscribed to the newsletter!');
  } catch (err) { next(err); }
};

// GET /api/newsletter/unsubscribe?email=xxx
exports.unsubscribe = async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) return sendError(res, 400, 'Email is required.');
    const sub = await Newsletter.findOneAndUpdate(
      { email },
      { isActive: false, unsubscribedAt: new Date() },
      { new: true }
    );
    if (!sub) return sendError(res, 404, 'Email not found in our list.');
    sendSuccess(res, 200, 'You have been unsubscribed.');
  } catch (err) { next(err); }
};

// GET /api/newsletter  [admin]
exports.getAllSubscribers = async (req, res, next) => {
  try {
    const { active, page = 1, limit = 50 } = req.query;
    const filter = active !== undefined ? { isActive: active === 'true' } : {};
    const subscribers = await Newsletter.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Newsletter.countDocuments(filter);
    sendSuccess(res, 200, 'Subscribers fetched.', { total, subscribers });
  } catch (err) { next(err); }
};

// POST /api/newsletter/broadcast  [admin] — send email to all active subscribers
exports.broadcast = async (req, res, next) => {
  try {
    const { subject, html } = req.body;
    if (!subject || !html) return sendError(res, 400, 'Subject and html content are required.');

    const subscribers = await Newsletter.find({ isActive: true }).select('email');
    if (subscribers.length === 0) return sendError(res, 400, 'No active subscribers found.');

    // Send in batches of 50 to avoid rate limits
    const batchSize = 50;
    let sent = 0;
    for (let i = 0; i < subscribers.length; i += batchSize) {
      const batch = subscribers.slice(i, i + batchSize).map((s) => s.email);
      await Promise.allSettled(
        batch.map((email) => sendEmail({ to: email, subject, html }))
      );
      sent += batch.length;
    }

    sendSuccess(res, 200, `Broadcast sent to ${sent} subscribers.`, { sent });
  } catch (err) { next(err); }
};
