import { env } from '../config/env';
import { logger } from './logger';

export interface Mail {
  to: string;
  subject: string;
  text: string;
}
export interface Mailer {
  send(mail: Mail): Promise<void>;
}

/**
 * Default mailer only logs. In development the message (with the reset link) is printed to the console.
 * TODO (before staging): add an SMTP/API adapter (e.g. Resend, Postmark, SES) and call setMailer() in server.ts.
 */
const consoleMailer: Mailer = {
  async send(mail) {
    if (env.NODE_ENV === 'production') {
      logger.warn(
        { to: mail.to, subject: mail.subject },
        'No mail provider configured; email NOT sent',
      );
      return;
    }
    logger.info({ to: mail.to, subject: mail.subject }, 'MAIL (console)');
    if (env.NODE_ENV === 'development')
      console.log(`\n--- MAIL to ${mail.to}: ${mail.subject}\n${mail.text}\n---\n`);
  },
};

let current: Mailer = consoleMailer;
export const setMailer = (m: Mailer) => {
  current = m;
};
export const sendMail = (mail: Mail) => current.send(mail);
