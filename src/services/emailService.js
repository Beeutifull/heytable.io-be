const { Resend } = require('resend');
const env = require('../config/env');
const logger = require('../utils/logger');
const { AppError, ErrorCodes } = require('../utils/AppError');

// Initialize Resend only if API key is provided
const resend = env.resend.apiKey ? new Resend(env.resend.apiKey) : null;

const emailService = {
  async sendVerificationEmail(to, name, token) {
    const verificationUrl = `${env.urls.frontend}/complete-registration/${token}`;

    const html = buildVerificationEmailTemplate(name, verificationUrl);

    // In development without API key, just log the email
    if (!resend) {
      logger.info('Email service not configured. Would send email:', {
        to,
        subject: 'Potvrdite vašu registraciju - HeyTable',
        verificationUrl
      });
      return { success: true, mock: true };
    }

    try {
      const response = await resend.emails.send({
        from: env.email.from,
        to,
        subject: 'Potvrdite vašu registraciju - HeyTable',
        html
      });

      logger.info('Verification email sent', { to, id: response.id });
      return { success: true, id: response.id };
    } catch (error) {
      logger.error('Failed to send verification email', { to, error: error.message });

      // Handle specific Resend errors
      if (error.statusCode === 429) {
        throw new AppError(
          'Email service is busy. Please try again in a few minutes.',
          503,
          ErrorCodes.EMAIL_SERVICE_ERROR
        );
      }

      if (error.statusCode === 422) {
        throw new AppError('Invalid email address provided', 400, ErrorCodes.INVALID_INPUT);
      }

      throw new AppError(
        'Failed to send verification email. Please try again.',
        500,
        ErrorCodes.EMAIL_SERVICE_ERROR
      );
    }
  }
};

function buildVerificationEmailTemplate(name, verificationUrl) {
  return `
<!DOCTYPE html>
<html lang="sr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Potvrdite registraciju</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="width: 600px; max-width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); border-radius: 12px 12px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">HeyTable</h1>
              <p style="margin: 8px 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Pametno naručivanje za restorane</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="margin: 0 0 20px; color: #1f2937; font-size: 22px;">Zdravo, ${name}!</h2>
              <p style="margin: 0 0 24px; color: #4b5563; font-size: 16px; line-height: 1.6;">
                Hvala vam što ste izabrali HeyTable za vaš restoran. Da biste završili registraciju, kliknite na dugme ispod.
              </p>

              <!-- CTA Button -->
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td align="center" style="padding: 20px 0;">
                    <a href="${verificationUrl}"
                       style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 8px; box-shadow: 0 4px 14px rgba(220, 38, 38, 0.4);">
                      Završite registraciju
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 24px 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                Ili kopirajte ovaj link u vaš browser:
              </p>
              <p style="margin: 8px 0 24px; padding: 12px; background-color: #f3f4f6; border-radius: 6px; word-break: break-all; color: #4b5563; font-size: 13px;">
                ${verificationUrl}
              </p>

              <!-- Warning -->
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #fef3c7; border-radius: 8px;">
                <tr>
                  <td style="padding: 16px;">
                    <p style="margin: 0; color: #92400e; font-size: 14px;">
                      <strong>Napomena:</strong> Ovaj link važi 24 sata. Ako niste vi zatražili registraciju, možete ignorisati ovaj email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #f9fafb; border-radius: 0 0 12px 12px; text-align: center;">
              <p style="margin: 0 0 8px; color: #6b7280; font-size: 14px;">
                HeyTable - Glasovno naručivanje za restorane
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                © ${new Date().getFullYear()} HeyTable. Sva prava zadržana.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

module.exports = emailService;
