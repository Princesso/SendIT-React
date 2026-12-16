// Client-side validation mirrors the API rules so users get instant, specific feedback.
// The API remains the source of truth and validates again.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const required = (label) => (v) => (String(v ?? '').trim() ? '' : `${label} is required`);
const maxLength = (label, n) => (v) =>
  String(v ?? '').trim().length > n ? `${label} must be ${n} characters or fewer` : '';
const minLength = (label, n) => (v) =>
  String(v ?? '').trim().length < n ? `${label} must be at least ${n} characters` : '';

export const rules = {
  email: [required('Email'), (v) => (EMAIL.test(String(v).trim()) ? '' : 'Enter a valid email')],
  password: [required('Password')],
  newPassword: [
    required('Password'),
    (v) => (String(v).length >= 8 ? '' : 'Use at least 8 characters'),
    (v) => (String(v).length <= 72 ? '' : 'Use 72 characters or fewer'),
    (v) => (/[A-Za-z]/.test(v) && /\d/.test(v) ? '' : 'Mix letters and numbers'),
  ],
  firstname: [required('First name'), maxLength('First name', 30)],
  lastname: [required('Last name'), maxLength('Last name', 30)],
  othernames: [maxLength('Other names', 30)],
  username: [
    required('Username'),
    minLength('Username', 3),
    maxLength('Username', 30),
    (v) => (/^[a-zA-Z0-9_.-]+$/.test(String(v).trim()) ? '' : 'Letters, numbers, . _ - only'),
  ],
  itemName: [required('Item name'), maxLength('Item name', 30)],
  recipientName: [required('Recipient'), maxLength('Recipient', 40)],
  weight: [
    required('Weight'),
    (v) => {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 && n <= 1000 ? '' : 'Weight must be between 0 and 1000 kg';
    },
  ],
  address: [required('Address'), minLength('Address', 3), maxLength('Address', 120)],
};

/** Validate values against { field: ruleList }. Returns { field: message } for failures only. */
export function validate(values, schema) {
  const errors = {};
  for (const [field, list] of Object.entries(schema)) {
    for (const rule of list) {
      const message = rule(values[field]);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
}
