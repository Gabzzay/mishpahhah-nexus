const Contact = require('../models/Contact');
const { sendEmail, contactNotificationEmail, contactAutoReplyEmail } = require('../utils/email');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// POST /api/contact
exports.submitContact = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, interest, budget, message } = req.body;
    if (!firstName || !lastName || !email || !message)
      return sendError(res, 400, 'Please fill in all required fields.');

    const contact = await Contact.create({ firstName, lastName, email, phone, interest, budget, message });

    // Notify admin
    sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `[MN] New Contact: ${firstName} ${lastName}`,
      html: contactNotificationEmail(contact),
    }).catch((e) => console.error('Admin email failed:', e.message));

    // Auto-reply to sender
    sendEmail({
      to: email,
      subject: 'We received your message — Mishpahhah Nexus',
      html: contactAutoReplyEmail(firstName),
    }).catch((e) => console.error('Auto-reply failed:', e.message));

    sendSuccess(res, 201, 'Message received! We will be in touch within one business day.', { id: contact._id });
  } catch (err) { next(err); }
};

// GET /api/contact  [admin]
exports.getAllContacts = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Contact.countDocuments(filter);
    sendSuccess(res, 200, 'Contacts fetched.', { total, page: Number(page), contacts });
  } catch (err) { next(err); }
};

// GET /api/contact/:id  [admin]
exports.getContact = async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return sendError(res, 404, 'Contact not found.');
    sendSuccess(res, 200, 'Contact fetched.', { contact });
  } catch (err) { next(err); }
};

// PATCH /api/contact/:id  [admin] — update status / notes
exports.updateContact = async (req, res, next) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, notes: req.body.notes },
      { new: true }
    );
    if (!contact) return sendError(res, 404, 'Contact not found.');
    sendSuccess(res, 200, 'Contact updated.', { contact });
  } catch (err) { next(err); }
};

// DELETE /api/contact/:id  [admin]
exports.deleteContact = async (req, res, next) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    sendSuccess(res, 200, 'Contact deleted.');
  } catch (err) { next(err); }
};
