import { setMailer, type Mail } from '../utils/mailer';

export const outbox: Mail[] = [];
export function captureMail() {
  outbox.length = 0;
  setMailer({
    async send(m) {
      outbox.push(m);
    },
  });
}
export const lastResetToken = () => {
  const m = outbox.at(-1)?.text.match(/token=([A-Za-z0-9_-]+)/);
  return m?.[1];
};
