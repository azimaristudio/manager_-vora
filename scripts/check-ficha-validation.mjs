import assert from 'node:assert/strict';
import {
  normalizePhoneForComparison,
  getEmergencyPhoneConflict,
  PERSONAL_PHONE_CONFLICT_MESSAGE,
  validatePhoneField,
  formatRgMask,
  formatCpfCnpjMask,
  isEmergencyContactComplete,
} from '../src/utils/fichaValidation.js';

// normalizePhoneForComparison
for (const v of [
  '(81) 99864-6982',
  '81998646982',
  '+55 (81) 99864-6982',
  '5581998646982',
]) {
  assert.equal(normalizePhoneForComparison(v), '81998646982', v);
}
assert.equal(normalizePhoneForComparison('(81) 3333-4444'), '8133334444');
assert.equal(normalizePhoneForComparison('2025550123', '+1'), '12025550123');
assert.equal(normalizePhoneForComparison(''), '');

// Igual ao telefone pessoal (com e sem +55)
const personal = getEmergencyPhoneConflict({
  phone: '+55 (81) 99864-6982',
  index: 0,
  talentPhones: ['(81) 99864-6982'],
  emergencyContacts: [],
});
assert.equal(personal.type, 'personal');
assert.equal(personal.message, PERSONAL_PHONE_CONFLICT_MESSAGE);

// Duplicado entre Contato #1 e #2
const contacts = [
  { name: 'Joana', relation: 'Mãe', phone: '(81) 98888-7777' },
  { name: '', relation: '', phone: '81988887777' },
];
const dup = getEmergencyPhoneConflict({
  phone: contacts[1].phone,
  index: 1,
  talentPhones: ['(81) 99864-6982'],
  emergencyContacts: contacts,
});
assert.equal(
  dup.message,
  'Este número já foi adicionado no Contato #1 (Joana — Mãe). Informe um número diferente.'
);
const dupBlank = getEmergencyPhoneConflict({
  phone: '81988887777',
  index: 1,
  emergencyContacts: [{ name: '', relation: '', phone: '81988887777' }, {}],
});
assert.equal(
  dupBlank.message,
  'Este número já foi adicionado no Contato #1. Informe um número diferente.'
);
assert.equal(
  getEmergencyPhoneConflict({
    phone: contacts[0].phone,
    index: 0,
    emergencyContacts: contacts,
  }),
  null
);

// Números distintos e incompletos
assert.equal(
  getEmergencyPhoneConflict({
    phone: '(11) 97777-6666',
    index: 1,
    talentPhones: ['(81) 99864-6982'],
    emergencyContacts: contacts,
  }),
  null
);
assert.equal(
  getEmergencyPhoneConflict({
    phone: '(81) 9986',
    index: 0,
    talentPhones: ['(81) 9986'],
  }),
  null
);

// Verificações existentes
assert.equal(validatePhoneField('(81) 99864-6982'), '');
assert.notEqual(validatePhoneField('123', { required: true }), '');
assert.equal(typeof formatRgMask('123456789'), 'string');
assert.equal(typeof formatCpfCnpjMask('12345678901'), 'string');
assert.equal(
  isEmergencyContactComplete({
    relation: 'Mãe',
    name: 'Joana',
    phone: '(81) 98888-7777',
  }),
  true
);

console.log('fichaValidation checks passed');
