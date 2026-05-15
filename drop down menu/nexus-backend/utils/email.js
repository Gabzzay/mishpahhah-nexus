const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Send an email
 * @param {Object} options - { to, subject, html, text }
 */
const sendEmail = async (options) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  };
  await transporter.sendMail(mailOptions);
};

/* ---- Email Templates ---- */

const contactNotificationEmail = (msg) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/><style>
  body{font-family:Arial,sans-serif;background:#04060f;color:#e2eaf5;margin:0;padding:0;}
  .wrap{max-width:600px;margin:40px auto;background:#0b1120;border:1px solid rgba(0,200,255,0.2);border-radius:12px;overflow:hidden;}
  .header{background:linear-gradient(135deg,rgba(0,200,255,0.1),rgba(168,85,247,0.1));padding:30px;border-bottom:1px solid rgba(0,200,255,0.2);}
  .header h1{font-size:1.2rem;letter-spacing:3px;color:#00c8ff;margin:0;}
  .body{padding:30px;}
  .field{margin-bottom:20px;}
  .label{font-size:0.7rem;letter-spacing:3px;color:#8899b3;text-transform:uppercase;margin-bottom:6px;}
  .value{color:#e2eaf5;font-size:0.95rem;line-height:1.6;}
  .message-box{background:#04060f;border:1px solid rgba(0,200,255,0.15);border-radius:8px;padding:16px;color:#e2eaf5;line-height:1.7;}
  .footer{padding:20px 30px;border-top:1px solid rgba(0,200,255,0.1);text-align:center;color:#8899b3;font-size:0.75rem;}
</style></head>
<body>
  <div class="wrap">
    <div class="header"><h1>[MN] NEW CONTACT MESSAGE</h1></div>
    <div class="body">
      <div class="field"><div class="label">From</div><div class="value">${msg.firstName} ${msg.lastName}</div></div>
      <div class="field"><div class="label">Email</div><div class="value"><a href="mailto:${msg.email}" style="color:#00c8ff">${msg.email}</a></div></div>
      ${msg.phone ? `<div class="field"><div class="label">Phone</div><div class="value">${msg.phone}</div></div>` : ''}
      ${msg.interest ? `<div class="field"><div class="label">Interested In</div><div class="value">${msg.interest}</div></div>` : ''}
      ${msg.budget ? `<div class="field"><div class="label">Budget</div><div class="value">${msg.budget}</div></div>` : ''}
      <div class="field"><div class="label">Message</div><div class="message-box">${msg.message}</div></div>
    </div>
    <div class="footer">Mishpahhah Nexus — Contact Form Notification</div>
  </div>
</body>
</html>`;

const contactAutoReplyEmail = (name) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/><style>
  body{font-family:Arial,sans-serif;background:#04060f;color:#e2eaf5;margin:0;padding:0;}
  .wrap{max-width:600px;margin:40px auto;background:#0b1120;border:1px solid rgba(0,200,255,0.2);border-radius:12px;overflow:hidden;}
  .header{background:linear-gradient(135deg,rgba(0,200,255,0.1),rgba(168,85,247,0.1));padding:40px 30px;text-align:center;border-bottom:1px solid rgba(0,200,255,0.2);}
  .logo{font-size:1.4rem;letter-spacing:3px;color:#00c8ff;font-weight:900;}
  .body{padding:40px 30px;}
  h2{color:#e2eaf5;margin-bottom:16px;}
  p{color:#8899b3;line-height:1.8;margin-bottom:14px;}
  .btn{display:inline-block;background:#00c8ff;color:#04060f;font-weight:700;padding:14px 28px;border-radius:6px;text-decoration:none;letter-spacing:2px;font-size:0.75rem;}
  .footer{padding:20px 30px;border-top:1px solid rgba(0,200,255,0.1);text-align:center;color:#8899b3;font-size:0.75rem;}
</style></head>
<body>
  <div class="wrap">
    <div class="header"><div class="logo">[MN] NEXUS</div></div>
    <div class="body">
      <h2>We got your message, ${name}!</h2>
      <p>Thank you for reaching out to Mishpahhah Nexus. We've received your message and one of our team will be in touch within one business day.</p>
      <p>While you wait, feel free to explore our work and services.</p>
      <a href="${process.env.CLIENT_URL}/services.html" class="btn">Explore Services</a>
    </div>
    <div class="footer">© 2024 Mishpahhah Nexus · Building Worlds. Bridging Realms.</div>
  </div>
</body>
</html>`;

const welcomeEmail = (name) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/><style>
  body{font-family:Arial,sans-serif;background:#04060f;color:#e2eaf5;margin:0;padding:0;}
  .wrap{max-width:600px;margin:40px auto;background:#0b1120;border:1px solid rgba(0,200,255,0.2);border-radius:12px;overflow:hidden;}
  .header{background:linear-gradient(135deg,rgba(0,200,255,0.1),rgba(168,85,247,0.1));padding:40px 30px;text-align:center;border-bottom:1px solid rgba(0,200,255,0.2);}
  .logo{font-size:1.4rem;letter-spacing:3px;color:#00c8ff;font-weight:900;}
  .body{padding:40px 30px;}
  h2{color:#e2eaf5;margin-bottom:16px;}
  p{color:#8899b3;line-height:1.8;margin-bottom:14px;}
  .btn{display:inline-block;background:#00c8ff;color:#04060f;font-weight:700;padding:14px 28px;border-radius:6px;text-decoration:none;letter-spacing:2px;font-size:0.75rem;}
  .footer{padding:20px 30px;border-top:1px solid rgba(0,200,255,0.1);text-align:center;color:#8899b3;font-size:0.75rem;}
</style></head>
<body>
  <div class="wrap">
    <div class="header"><div class="logo">[MN] NEXUS</div></div>
    <div class="body">
      <h2>Welcome to Mishpahhah Nexus, ${name}!</h2>
      <p>Your account has been created. You now have access to our platform — explore courses, track your enrollments, and connect with our global innovation community.</p>
      <a href="${process.env.CLIENT_URL}/dashboard.html" class="btn">Go to Dashboard</a>
    </div>
    <div class="footer">© 2024 Mishpahhah Nexus · Building Worlds. Bridging Realms.</div>
  </div>
</body>
</html>`;

const enrollmentConfirmEmail = (name, course) => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/><style>
  body{font-family:Arial,sans-serif;background:#04060f;color:#e2eaf5;margin:0;padding:0;}
  .wrap{max-width:600px;margin:40px auto;background:#0b1120;border:1px solid rgba(0,200,255,0.2);border-radius:12px;overflow:hidden;}
  .header{background:linear-gradient(135deg,rgba(0,200,255,0.1),rgba(168,85,247,0.1));padding:40px 30px;text-align:center;border-bottom:1px solid rgba(0,200,255,0.2);}
  .logo{font-size:1.4rem;letter-spacing:3px;color:#00c8ff;font-weight:900;}
  .body{padding:40px 30px;}
  h2{color:#e2eaf5;margin-bottom:16px;}
  p{color:#8899b3;line-height:1.8;margin-bottom:14px;}
  .course-box{background:#04060f;border:1px solid rgba(0,200,255,0.2);border-radius:8px;padding:20px;margin:20px 0;}
  .course-box h3{color:#00c8ff;font-size:1rem;margin-bottom:6px;}
  .btn{display:inline-block;background:#00c8ff;color:#04060f;font-weight:700;padding:14px 28px;border-radius:6px;text-decoration:none;letter-spacing:2px;font-size:0.75rem;}
  .footer{padding:20px 30px;border-top:1px solid rgba(0,200,255,0.1);text-align:center;color:#8899b3;font-size:0.75rem;}
</style></head>
<body>
  <div class="wrap">
    <div class="header"><div class="logo">[MN] NEXUS</div></div>
    <div class="body">
      <h2>Enrollment Confirmed, ${name}!</h2>
      <p>You've successfully enrolled in:</p>
      <div class="course-box">
        <h3>${course.title}</h3>
        <p style="margin:0;font-size:0.85rem;">${course.description}</p>
      </div>
      <p>Log in to your dashboard to access your course materials and track your progress.</p>
      <a href="${process.env.CLIENT_URL}/dashboard.html" class="btn">Go to Dashboard</a>
    </div>
    <div class="footer">© 2024 Mishpahhah Nexus · Building Worlds. Bridging Realms.</div>
  </div>
</body>
</html>`;

module.exports = {
  sendEmail,
  contactNotificationEmail,
  contactAutoReplyEmail,
  welcomeEmail,
  enrollmentConfirmEmail,
};
