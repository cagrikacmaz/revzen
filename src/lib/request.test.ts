import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { tr } from '../i18n/tr';
import { composeMessage, isPhone, validate, type RequestValues } from './request';

const full: RequestValues = {
  name: 'Deneme Kişi',
  phone: '0532 123 45 67',
  email: 'deneme@example.com',
  city: 'İzmir',
  space: 'hotel',
  mount: 'unsure',
  size: '4 x 5',
  message: 'Bodrum kat',
  consent: true,
};
const empty: RequestValues = { name: '', phone: '', email: '', city: '', space: '', mount: '', size: '', message: '', consent: false };

describe('validate', () => {
  it('flags every required field and the consent', () => {
    expect(validate(empty)).toEqual({
      name: 'required',
      phone: 'required',
      city: 'required',
      space: 'required',
      mount: 'required',
      consent: 'consent',
    });
  });
  it('accepts a full request and one without the optional fields', () => {
    expect(validate(full)).toEqual({});
    expect(validate({ ...full, email: '', size: '', message: '' })).toEqual({});
  });
  it('checks the e-mail only when it is filled', () => {
    expect(validate({ ...full, email: 'deneme@' })).toEqual({ email: 'email' });
  });
  it.each(['0532 123 45 67', '5321234567', '+90 532 123 45 67', '0090 532 123 4567', '(0212) 123 45 67', '+44 20 7946 0000'])(
    'accepts %s',
    (p) => expect(isPhone(p)).toBe(true),
  );
  it.each(['123', '0532 123 45', 'telefon', '+90 132 123 45 67', '0532 123 45 67 89'])('rejects %s', (p) =>
    expect(isPhone(p)).toBe(false),
  );
});

describe('composeMessage', () => {
  it('writes every filled field in Turkish', () => {
    expect(composeMessage(full, { intro: tr.contact.messageIntro, ...tr.contact })).toBe(
      [
        tr.contact.messageIntro,
        '',
        'Ad soyad: Deneme Kişi',
        'Telefon: 0532 123 45 67',
        'E-posta: deneme@example.com',
        'Şehir: İzmir',
        'Mekân tipi: Otel ve spa',
        'Montaj tercihi: Emin değilim',
        'Oda ölçüsü: 4 x 5',
        'Mesaj: Bodrum kat',
      ].join('\n'),
    );
  });
  it('writes English labels and leaves empty fields out', () => {
    const msg = composeMessage({ ...full, email: '', size: '', message: ' ' }, { intro: en.contact.messageIntro, ...en.contact });
    expect(msg).toContain('Type of space: Hotel or spa');
    expect(msg).toContain('Mounting: Not sure');
    expect(msg).not.toMatch(/Email:|Room size:|Message:/);
  });
});
