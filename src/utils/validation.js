const CIN_REGEX = /^\d{8}$/;
const PHONE_TN_REGEX = /^(?:\+216|00216)?[24579]\d{7}$/;
const BP_REGEX = /^\d{2,3}\/\d{2,3}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const VITAL_LIMITS = {
  hr: { min: 60, max: 100, label: 'Frequence cardiaque' },
  spo2: { min: 95, max: 100, label: 'SpO2' },
  temp: { min: 36.5, max: 37.5, label: 'Temperature' },
  rr: { min: 12, max: 20, label: 'Frequence respiratoire' },
  gcs: { min: 3, max: 15, label: 'Glasgow Coma Scale' },
};

const isEmpty = (value) => value == null || String(value).trim() === '';

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const trimText = (value) => (value == null ? '' : String(value).trim());

export const sanitizeDigits = (value, maxLength = 32) =>
  String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, maxLength);

export const sanitizeDecimal = (value, maxLength = 10) => {
  const cleaned = String(value ?? '').replace(/[^\d.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) return cleaned.slice(0, maxLength);
  const intPart = cleaned.slice(0, firstDot).replace(/\./g, '');
  const decPart = cleaned.slice(firstDot + 1).replace(/\./g, '');
  return `${intPart}.${decPart}`.slice(0, maxLength);
};

export const sanitizeBloodPressureInput = (value) =>
  String(value ?? '')
    .replace(/[^\d/]/g, '')
    .replace(/\/{2,}/g, '/')
    .slice(0, 7);

export const sanitizePhoneInput = (value) => {
  const raw = String(value ?? '');
  let out = '';
  for (const ch of raw) {
    if (/\d/.test(ch)) out += ch;
    if (ch === '+' && out.length === 0) out = '+';
  }
  if (out.startsWith('+')) {
    return `+${out.slice(1).replace(/\D/g, '').slice(0, 11)}`;
  }
  return out.replace(/\D/g, '').slice(0, 11);
};

export const normalizePhone = (value) => {
  const compact = sanitizePhoneInput(value).replace(/\s+/g, '');
  if (!compact) return '';
  if (compact.startsWith('00216')) return `+216${compact.slice(5)}`;
  if (compact.startsWith('216') && compact.length === 11) return `+${compact}`;
  return compact;
};

export const isValidTunisiaPhone = (value) => {
  if (isEmpty(value)) return false;
  return PHONE_TN_REGEX.test(normalizePhone(value));
};

export const isValidCin = (value) => CIN_REGEX.test(String(value ?? ''));

export const validateBloodPressure = (value) => {
  if (isEmpty(value)) return { valid: true, systolic: null, diastolic: null };
  const text = String(value).trim();
  if (!BP_REGEX.test(text)) {
    return { valid: false, reason: 'La pression arterielle doit etre au format SYS/DIA (ex: 120/80).' };
  }
  const [systolicRaw, diastolicRaw] = text.split('/');
  const systolic = Number(systolicRaw);
  const diastolic = Number(diastolicRaw);
  if (!Number.isFinite(systolic) || !Number.isFinite(diastolic)) {
    return { valid: false, reason: 'La pression arterielle contient des valeurs invalides.' };
  }
  if (systolic < 70 || systolic > 250 || diastolic < 40 || diastolic > 150) {
    return { valid: false, reason: 'La pression arterielle est hors plage acceptable.' };
  }
  return { valid: true, systolic, diastolic };
};

const validateVitalRange = (value, limits, errorLabel) => {
  if (isEmpty(value)) return null;
  const n = toNumber(value);
  if (n == null) return `${errorLabel} invalide.`;
  if (n < limits.min || n > limits.max) {
    return `${errorLabel} doit etre entre ${limits.min} et ${limits.max}.`;
  }
  return null;
};

export const validatePatientStep = (form, step = 3) => {
  const errors = {};

  if (step >= 1) {
    if (isEmpty(form.firstName)) errors.firstName = 'Le prenom est obligatoire.';
    if (isEmpty(form.lastName)) errors.lastName = 'Le nom est obligatoire.';

    const age = toNumber(form.age);
    if (age == null || !Number.isInteger(age)) {
      errors.age = "L'age doit etre un entier.";
    } else if (age < 0 || age > 110) {
      errors.age = "L'age doit etre compris entre 0 et 110.";
    }

    if (!isEmpty(form.cin) && !isValidCin(form.cin)) {
      errors.cin = 'La CIN doit contenir exactement 8 chiffres.';
    }
    if (!isEmpty(form.phone) && !isValidTunisiaPhone(form.phone)) {
      errors.phone = 'Le telephone doit etre un numero tunisien valide.';
    }
    if (!isEmpty(form?.emergencyContact?.phone) && !isValidTunisiaPhone(form.emergencyContact.phone)) {
      errors['emergencyContact.phone'] = "Le telephone d'urgence doit etre tunisien et valide.";
    }
  }

  if (step >= 2) {
    const hrError = validateVitalRange(form?.vitals?.hr, VITAL_LIMITS.hr, 'Frequence cardiaque');
    if (hrError) errors['vitals.hr'] = hrError;

    const spo2Error = validateVitalRange(form?.vitals?.spo2, VITAL_LIMITS.spo2, 'SpO2');
    if (spo2Error) errors['vitals.spo2'] = spo2Error;

    const tempError = validateVitalRange(form?.vitals?.temp, VITAL_LIMITS.temp, 'Temperature');
    if (tempError) errors['vitals.temp'] = tempError;

    const rrError = validateVitalRange(form?.vitals?.rr, VITAL_LIMITS.rr, 'Frequence respiratoire');
    if (rrError) errors['vitals.rr'] = rrError;

    const gcsError = validateVitalRange(form?.vitals?.gcs, VITAL_LIMITS.gcs, 'Glasgow Coma Scale');
    if (gcsError) errors['vitals.gcs'] = gcsError;

    const bpValidation = validateBloodPressure(form?.vitals?.bp);
    if (!bpValidation.valid) errors['vitals.bp'] = bpValidation.reason;
  }

  if (step >= 3 && isEmpty(form.chiefComplaint)) {
    errors.chiefComplaint = 'Le motif principal est obligatoire.';
  }

  return errors;
};

export const normalizePatientForm = (form) => ({
  ...form,
  firstName: trimText(form.firstName),
  lastName: trimText(form.lastName),
  age: trimText(form.age),
  cin: sanitizeDigits(form.cin, 8),
  phone: normalizePhone(form.phone),
  address: trimText(form.address),
  chiefComplaint: trimText(form.chiefComplaint),
  conditions: trimText(form.conditions),
  allergies: trimText(form.allergies),
  vitals: {
    ...form.vitals,
    hr: trimText(form.vitals?.hr),
    bp: trimText(form.vitals?.bp),
    spo2: trimText(form.vitals?.spo2),
    temp: trimText(form.vitals?.temp),
    rr: trimText(form.vitals?.rr),
    gcs: trimText(form.vitals?.gcs),
  },
  emergencyContact: {
    ...form.emergencyContact,
    name: trimText(form?.emergencyContact?.name),
    relation: trimText(form?.emergencyContact?.relation),
    phone: normalizePhone(form?.emergencyContact?.phone),
  },
});

export const sanitizeEmailInput = (value) => String(value ?? '').trim().toLowerCase();

export const sanitizePasswordInput = (value) =>
  String(value ?? '').replace(/[\u0000-\u001F\u007F]/g, '');

export const validateLoginInputs = ({ email, password }) => {
  const errors = {};
  const cleanEmail = sanitizeEmailInput(email);
  const cleanPassword = sanitizePasswordInput(password);

  if (isEmpty(cleanEmail)) {
    errors.email = "L'email est obligatoire.";
  } else if (!EMAIL_REGEX.test(cleanEmail)) {
    errors.email = "Le format de l'email est invalide.";
  }

  if (isEmpty(cleanPassword)) {
    errors.password = 'Le mot de passe est obligatoire.';
  } else if (cleanPassword.length < 6) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caracteres.';
  } else if (cleanPassword.length > 128) {
    errors.password = 'Le mot de passe est trop long.';
  }

  return {
    errors,
    normalized: {
      email: cleanEmail,
      password: cleanPassword,
    },
  };
};

