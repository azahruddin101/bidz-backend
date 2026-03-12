const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Send contact form email
const sendContactEmail = async (contactData) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Bidz Contact Form'}" <${process.env.EMAIL_USER}>`,
      to: process.env.CONTACT_EMAIL || process.env.EMAIL_USER,
      subject: `New Contact Form Submission - ${contactData.companyName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ff0000; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #555; }
            .value { margin-top: 5px; padding: 10px; background-color: white; border-left: 3px solid #ff0000; }
            .footer { margin-top: 20px; text-align: center; color: #777; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>New Contact Form Submission</h2>
            </div>
            <div class="content">
              <div class="field">
                <div class="label">Company Name:</div>
                <div class="value">${contactData.companyName}</div>
              </div>
              <div class="field">
                <div class="label">Email Address:</div>
                <div class="value">${contactData.email}</div>
              </div>
              <div class="field">
                <div class="label">Mobile Number:</div>
                <div class="value">${contactData.mobile}</div>
              </div>
              <div class="field">
                <div class="label">Message:</div>
                <div class="value">${contactData.message}</div>
              </div>
            </div>
            <div class="footer">
              <p>This email was sent from the Bidz contact form at ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Contact email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending contact email:', error);
    throw error;
  }
};

// Send acknowledgment email to user
const sendAcknowledgmentEmail = async (contactData) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'Bidz Support'}" <${process.env.EMAIL_USER}>`,
      to: contactData.email,
      subject: 'We received your message - Bidz',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #ff0000; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; color: #777; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Thank You for Contacting Us!</h2>
            </div>
            <div class="content">
              <p>Dear ${contactData.companyName},</p>
              <p>We have received your message and will get back to you as soon as possible.</p>
              <p><strong>Your Message:</strong></p>
              <p style="background-color: #f9f9f9; padding: 15px; border-left: 3px solid #ff0000;">${contactData.message}</p>
              <p>Our team typically responds within 24-48 hours during business days.</p>
              <p>Best regards,<br>Bidz Support Team</p>
            </div>
            <div class="footer">
              <p><strong>Contact Information:</strong></p>
              <p>📧 Email: support@gemepulse.com</p>
              <p>📞 Phone: +91 98765 43210</p>
              <p>📍 Location: Lucknow, Uttar Pradesh, India</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Acknowledgment email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending acknowledgment email:', error);
    // Don't throw error for acknowledgment email failure
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendContactEmail,
  sendAcknowledgmentEmail,
};
