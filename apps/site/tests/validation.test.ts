import { describe, expect, it } from 'vitest';
import {
  ADMISSION_STEPS,
  toPayload,
  validate,
  validateField,
  type EnquiryValues,
} from '../src/lib/validation';

const base: EnquiryValues = {
  kind: 'admission',
  parent_name: 'Rose Wafula',
  phone: '+254 712 345 678',
  email: '',
  learner_name: 'Faith',
  intended_class: 'Grade 4',
  message: '',
  consent: true,
};

describe('enquiry validation', () => {
  it('accepts a complete admission enquiry and a complete contact enquiry', () => {
    expect(validate(base)).toEqual({});
    expect(
      validate({
        ...base,
        kind: 'contact',
        learner_name: '',
        intended_class: '',
        message: 'Hello, I have a question.',
      }),
    ).toEqual({});
  });
  it('needs a name', () => {
    expect(validateField('parent_name', { ...base, parent_name: ' a ' })).toMatch(/name/);
  });
  it('needs a phone or an email, and validates whichever is given', () => {
    expect(validateField('phone', { ...base, phone: '', email: '' })).toMatch(
      /phone number or an email/,
    );
    expect(validateField('phone', { ...base, phone: '', email: 'a@b.co' })).toBeNull();
    expect(validateField('phone', { ...base, phone: 'abc' })).toMatch(/valid phone/);
    expect(validateField('phone', { ...base, phone: '0712345678' })).toBeNull();
    expect(validateField('email', { ...base, email: 'not-an-email' })).toMatch(/valid email/);
    expect(validateField('email', { ...base, email: 'ok@example.com' })).toBeNull();
  });
  it('admissions need the learner and the class; contact needs a real message', () => {
    expect(validateField('learner_name', { ...base, learner_name: '' })).toBeTruthy();
    expect(validateField('intended_class', { ...base, intended_class: '' })).toBeTruthy();
    expect(validateField('message', { ...base, kind: 'contact', message: 'short' })).toBeTruthy();
    expect(validateField('message', { ...base, message: 'x'.repeat(2001) })).toBeTruthy();
    expect(
      validateField('learner_name', { ...base, kind: 'contact', learner_name: '' }),
    ).toBeNull();
  });
  it('requires consent', () => {
    expect(validateField('consent', { ...base, consent: false })).toMatch(/privacy/);
  });
  it('splits the admission form into three steps that together cover every field once', () => {
    expect(ADMISSION_STEPS).toHaveLength(3);
    const flat = ADMISSION_STEPS.flat();
    expect(new Set(flat).size).toBe(flat.length);
    expect(flat.sort()).toEqual([
      'consent',
      'email',
      'intended_class',
      'learner_name',
      'message',
      'parent_name',
      'phone',
    ]);
  });
  it('builds the API payload: trims, drops empty optionals, carries the honeypot', () => {
    expect(
      toPayload({ ...base, parent_name: '  Rose  ', email: '', message: '  ' }, 'bot'),
    ).toEqual({
      kind: 'admission',
      parent_name: 'Rose',
      phone: '+254 712 345 678',
      email: undefined,
      learner_name: 'Faith',
      intended_class: 'Grade 4',
      message: undefined,
      consent: true,
      website: 'bot',
    });
  });
});
