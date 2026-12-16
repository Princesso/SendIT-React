import { describe, expect, it } from 'vitest';
import { rules, validate } from './validation.js';

describe('validate', () => {
  it('returns the first failing message per field', () => {
    const errors = validate(
      { email: 'bad', password: '' },
      { email: rules.email, password: rules.password },
    );
    expect(errors).toEqual({ email: 'Enter a valid email', password: 'Password is required' });
  });

  it('accepts valid parcel input', () => {
    const errors = validate(
      { itemName: 'Shoes', recipientName: 'Ngozi', weight: '1.2', from: 'Ikeja', to: 'Lekki' },
      {
        itemName: rules.itemName,
        recipientName: rules.recipientName,
        weight: rules.weight,
        from: rules.address,
        to: rules.address,
      },
    );
    expect(errors).toEqual({});
  });

  it('enforces password strength on signup', () => {
    expect(validate({ p: 'short' }, { p: rules.newPassword }).p).toMatch(/8 characters/);
    expect(validate({ p: 'longenough' }, { p: rules.newPassword }).p).toMatch(
      /letters and numbers/,
    );
    expect(validate({ p: 'longenough1' }, { p: rules.newPassword })).toEqual({});
    expect(validate({ p: 'a1'.repeat(37) }, { p: rules.newPassword }).p).toMatch(/72/);
  });

  it('rejects out-of-range weights', () => {
    expect(validate({ w: '-1' }, { w: rules.weight }).w).toBeTruthy();
    expect(validate({ w: 'abc' }, { w: rules.weight }).w).toBeTruthy();
  });
});
