import { z } from 'zod';

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{7,16}$/, 'Enter a valid phone number');
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Public enquiry from the school website. The same rules are mirrored client-side in apps/site. */
export const enquirySchema = z
  .object({
    kind: z.enum(['contact', 'admission']),
    parent_name: z.string().trim().min(2, 'Enter your name').max(120),
    phone: phone.optional().or(z.literal('').transform(() => undefined)),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Enter a valid email address')
      .max(254)
      .optional()
      .or(z.literal('').transform(() => undefined)),
    learner_name: optionalText(120),
    intended_class: optionalText(60),
    message: optionalText(2000),
    consent: z.literal(true, {
      errorMap: () => ({ message: 'Please confirm you agree to the privacy notice' }),
    }),
    /** honeypot: real people never see or fill this */
    website: z.string().max(200).optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.phone && !v.email) {
      ctx.addIssue({
        code: 'custom',
        path: ['phone'],
        message: 'Give a phone number or an email so the school can reply',
      });
    }
    if (v.kind === 'admission') {
      if (!v.learner_name || v.learner_name.length < 2)
        ctx.addIssue({
          code: 'custom',
          path: ['learner_name'],
          message: 'Enter the learner’s name',
        });
      if (!v.intended_class)
        ctx.addIssue({
          code: 'custom',
          path: ['intended_class'],
          message: 'Choose the class or stage',
        });
    }
    if (v.kind === 'contact' && (!v.message || v.message.length < 10)) {
      ctx.addIssue({
        code: 'custom',
        path: ['message'],
        message: 'Write a message of at least 10 characters',
      });
    }
  });
export type EnquiryInput = z.infer<typeof enquirySchema>;
