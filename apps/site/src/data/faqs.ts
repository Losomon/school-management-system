export interface Faq {
  q: string;
  /** null until the school approves an answer */
  a: string | null;
  topic: 'admissions' | 'contact';
}

export const FAQS: Faq[] = [
  {
    topic: 'admissions',
    q: 'How do I make an admissions enquiry?',
    a: 'Fill in the enquiry form on this page and the school will reply using the phone number or email you give. You can also use the contact details on the Contact page.',
  },
  { topic: 'admissions', q: 'Which classes are accepting applications?', a: null },
  { topic: 'admissions', q: 'Can I visit the school before applying?', a: null },
  { topic: 'admissions', q: 'What documents and information do I need?', a: null },
  {
    topic: 'admissions',
    q: 'How will I know my enquiry has been received?',
    a: 'After you send the form you will see a reference number on screen. The school will then contact you using the details you gave.',
  },
  { topic: 'contact', q: 'How quickly will the school reply?', a: null },
  { topic: 'contact', q: 'Can I contact the school by phone or WhatsApp?', a: null },
  {
    topic: 'contact',
    q: 'Where is the school and how do I get there?',
    a: 'Gospel Victory Academy is in Mathare, Nairobi. Exact directions will be added here once confirmed by the school.',
  },
];
