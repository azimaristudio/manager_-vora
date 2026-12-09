import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
  AlertCircle,
  Sparkles,
  MapPin,
  FileSpreadsheet,
  FileText,
  BadgeCheck,
  CreditCard,
  ShieldAlert,
  Crop,
} from 'lucide-react';
import useFormDraft, { formatDraftTime } from '../hooks/useFormDraft';
import ThemeToggle from '../components/ThemeToggle';
import ProfilePhotoEditorModal from '../components/ProfilePhotoEditorModal';
import { formatPhoneBR } from '../utils/masks';
import {
  BUST_WAIST_HIPS_OPTIONS,
  CHILDREN_OPTIONS,
  ETHNICITY_OPTIONS,
  EYES_OPTIONS,
  GENDER_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HEIGHT_OPTIONS,
  LANGUAGE_LEVEL_OPTIONS,
  LANGUAGE_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  NATIONALITY_OPTIONS,
  SHOES_OPTIONS,
  WEIGHT_OPTIONS,
} from '../data/talentFormOptions';
import {
  BRAZILIAN_STATES,
  COUNTRIES,
  formatCepMask,
  fetchAddressByCep,
} from '../constants/locations';
import { createPublicTalentFromFichaOnline } from '../services/talentsService';

const INPUT_CLASS =
  'w-full px-3 py-2.5 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-sm text-[#F4F4F5] placeholder:text-zinc-500 outline-none transition-colors';

const SELECT_CLASS =
  'w-full h-10 px-3 pr-8 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-sm text-[#F4F4F5] appearance-none outline-none cursor-pointer transition-colors';

const FICHA_LANGUAGE_OPTIONS = [
  ...LANGUAGE_OPTIONS,
  { value: 'OUTRO', label: 'Outro' },
];

const MANNEQUIN_LETTER_OPTIONS = ['PP', 'P', 'M', 'G', 'GG', 'XG'];
const MANNEQUIN_NUMBER_OPTIONS = [
  '34',
  '36',
  '38',
  '40',
  '42',
  '44',
  '46',
  '48',
  '50',
  '52',
];

const EMERGENCY_RELATION_OPTIONS = [
  'Mãe',
  'Pai',
  'Cônjuge / Parceiro(a)',
  'Irmão / Irmã',
  'Responsável Legal',
  'Amigo(a)',
  'Outro',
];

const PIX_KEY_TYPE_OPTIONS = [
  'CPF / CNPJ',
  'E-mail',
  'Telefone',
  'Chave Aleatória',
];

const BANK_ACCOUNT_TYPE_OPTIONS = ['Conta Corrente', 'Conta Poupança'];

const createEmptyEmergencyContact = (id = 1) => ({
  id,
  relation: '',
  name: '',
  phone: '',
});

const INITIAL_PAYMENT_INFO = {
  method: 'pix',
  keyType: 'CPF / CNPJ',
  pixKey: '',
  pixHolderName: '',
  bankName: '',
  accountType: 'Conta Corrente',
  agency: '',
  accountNumber: '',
  holderName: '',
  holderDocument: '',
};

function formatCpfMask(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(
    6,
    9
  )}-${digits.slice(9, 11)}`;
}

export default function FichaOnline() {
  const [searchParams] = useSearchParams();
  const unit = searchParams.get('unidade')?.trim() || 'ÉVORA MODELS';

  const profileInputRef = useRef(null);
  const streetNumberRef = useRef(null);
  const lastFetchedCepRef = useRef('');
  const cepAbortRef = useRef(null);
  const createdObjectUrlsRef = useRef([]);

  // Dados Pessoais
  const [stageName, setStageName] = useState('');
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState('woman');
  const [ethnicity, setEthnicity] = useState('');
  const [nationality, setNationality] = useState('BR');
  const [languages, setLanguages] = useState([
    { id: 1, language: 'PT', level: 'native' },
  ]);

  // Residência e Endereço
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('Brasil');
  const [stateName, setStateName] = useState('');
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [streetNumber, setStreetNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [complement, setComplement] = useState('');
  const [isFetchingCep, setIsFetchingCep] = useState(false);
  const [cepError, setCepError] = useState('');

  // Contato & Redes
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');

  // Medidas & Características
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bust, setBust] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [mannequinMode, setMannequinMode] = useState('letters');
  const [mannequin, setMannequin] = useState('');
  const [shoes, setShoes] = useState('');
  const [eyes, setEyes] = useState('');
  const [hairColor, setHairColor] = useState('');
  const [hasTattoo, setHasTattoo] = useState('no');
  const [tattooNotes, setTattooNotes] = useState('');
  const [hasPiercing, setHasPiercing] = useState('no');
  const [piercingNotes, setPiercingNotes] = useState('');
  const [hasScar, setHasScar] = useState('no');
  const [scarNotes, setScarNotes] = useState('');
  const [toplessRestriction, setToplessRestriction] = useState('no');
  const [fullNudityRestriction, setFullNudityRestriction] = useState('no');
  const [bodyRestrictions, setBodyRestrictions] = useState('');

  // Informações Administrativas, Termos & DRT (opcionais)
  const [maritalStatus, setMaritalStatus] = useState('');
  const [children, setChildren] = useState('');
  const [rg, setRg] = useState('');
  const [cpf, setCpf] = useState('');
  const [invoicesAsCompany, setInvoicesAsCompany] = useState('');
  const [municipalRegistration, setMunicipalRegistration] = useState('');
  const [bankingDataConsent, setBankingDataConsent] = useState(false);
  const [drtActor, setDrtActor] = useState('');
  const [drtModel, setDrtModel] = useState('');
  const [drtPresenter, setDrtPresenter] = useState('');

  // Contatos de Emergência
  const [emergencyContacts, setEmergencyContacts] = useState(() => [
    createEmptyEmergencyContact(1),
  ]);

  // Dados para Recebimento (Bancário / PIX)
  const [paymentInfo, setPaymentInfo] = useState(INITIAL_PAYMENT_INFO);

  // Mídia
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('');
  const [profileEditorState, setProfileEditorState] = useState({
    isOpen: false,
    imageSrc: '',
    fileName: 'foto-perfil.jpg',
  });

  // Submissão
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({
    stage: 'idle',
    completed: 0,
    total: 0,
  });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const draftData = useMemo(
    () => ({
      stageName,
      fullName,
      birthDate,
      gender,
      ethnicity,
      nationality,
      languages,
      zipCode,
      country,
      stateName,
      city,
      street,
      streetNumber,
      neighborhood,
      complement,
      email,
      phone,
      instagram,
      tiktok,
      portfolioLink,
      height,
      weight,
      bust,
      waist,
      hips,
      mannequinMode,
      mannequin,
      shoes,
      eyes,
      hairColor,
      hasTattoo,
      tattooNotes,
      hasPiercing,
      piercingNotes,
      hasScar,
      scarNotes,
      toplessRestriction,
      fullNudityRestriction,
      bodyRestrictions,
      maritalStatus,
      children,
      rg,
      cpf,
      invoicesAsCompany,
      municipalRegistration,
      drtActor,
      drtModel,
      drtPresenter,
      emergencyContacts,
    }),
    [
      stageName,
      fullName,
      birthDate,
      gender,
      ethnicity,
      nationality,
      languages,
      zipCode,
      country,
      stateName,
      city,
      street,
      streetNumber,
      neighborhood,
      complement,
      email,
      phone,
      instagram,
      tiktok,
      portfolioLink,
      height,
      weight,
      bust,
      waist,
      hips,
      mannequinMode,
      mannequin,
      shoes,
      eyes,
      hairColor,
      hasTattoo,
      tattooNotes,
      hasPiercing,
      piercingNotes,
      hasScar,
      scarNotes,
      toplessRestriction,
      fullNudityRestriction,
      bodyRestrictions,
      maritalStatus,
      children,
      rg,
      cpf,
      invoicesAsCompany,
      municipalRegistration,
      drtActor,
      drtModel,
      drtPresenter,
      emergencyContacts,
    ]
  );

  const applyDraftData = useCallback((restored) => {
    if (!restored || typeof restored !== 'object') return;
    setStageName(restored.stageName ?? '');
    setFullName(restored.fullName ?? '');
    setBirthDate(restored.birthDate ?? '');
    setGender(restored.gender ?? 'woman');
    setEthnicity(restored.ethnicity ?? '');
    setNationality(restored.nationality ?? 'BR');
    setLanguages(
      Array.isArray(restored.languages) && restored.languages.length > 0
        ? restored.languages
        : [{ id: 1, language: 'PT', level: 'native' }]
    );
    const restoredZip = restored.zipCode ?? '';
    setZipCode(restoredZip);
    lastFetchedCepRef.current = String(restoredZip).replace(/\D/g, '');
    setCountry(restored.country ?? 'Brasil');
    setStateName(restored.stateName ?? '');
    setCity(restored.city ?? '');
    setStreet(restored.street ?? '');
    setStreetNumber(restored.streetNumber ?? '');
    setNeighborhood(restored.neighborhood ?? '');
    setComplement(restored.complement ?? '');
    setEmail(restored.email ?? '');
    setPhone(formatPhoneBR(restored.phone ?? ''));
    setInstagram(restored.instagram ?? '');
    setTiktok(restored.tiktok ?? '');
    setPortfolioLink(restored.portfolioLink ?? '');
    setHeight(restored.height ?? '');
    setWeight(restored.weight ?? '');
    setBust(restored.bust ?? '');
    setWaist(restored.waist ?? '');
    setHips(restored.hips ?? '');
    setMannequinMode(restored.mannequinMode ?? 'letters');
    setMannequin(restored.mannequin ?? '');
    setShoes(restored.shoes ?? '');
    setEyes(restored.eyes ?? '');
    setHairColor(restored.hairColor ?? '');
    setHasTattoo(restored.hasTattoo ?? 'no');
    setTattooNotes(restored.tattooNotes ?? '');
    setHasPiercing(restored.hasPiercing ?? 'no');
    setPiercingNotes(restored.piercingNotes ?? '');
    setHasScar(restored.hasScar ?? 'no');
    setScarNotes(restored.scarNotes ?? '');
    setToplessRestriction(restored.toplessRestriction ?? 'no');
    setFullNudityRestriction(restored.fullNudityRestriction ?? 'no');
    setBodyRestrictions(restored.bodyRestrictions ?? '');
    setMaritalStatus(restored.maritalStatus ?? '');
    setChildren(restored.children ?? '');
    setRg(restored.rg ?? '');
    setCpf(restored.cpf ?? '');
    setInvoicesAsCompany(restored.invoicesAsCompany ?? '');
    setMunicipalRegistration(restored.municipalRegistration ?? '');
    setDrtActor(restored.drtActor ?? '');
    setDrtModel(restored.drtModel ?? '');
    setDrtPresenter(restored.drtPresenter ?? '');
    setEmergencyContacts(
      Array.isArray(restored.emergencyContacts) &&
        restored.emergencyContacts.length > 0
        ? restored.emergencyContacts.map((item, idx) => ({
            id: item?.id ?? idx + 1,
            relation: item?.relation ?? '',
            name: item?.name ?? '',
            phone: formatPhoneBR(item?.phone ?? ''),
          }))
        : [createEmptyEmergencyContact(1)]
    );
  }, []);

  const { hasRestoredDraft, lastSavedAt, clearDraft } = useFormDraft(
    'pose_draft_ficha_online',
    draftData,
    applyDraftData,
    { enabled: !isSubmitted, debounceMs: 400 }
  );

  useEffect(() => {
    return () => {
      cepAbortRef.current?.abort();
      createdObjectUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
    };
  }, []);

  const runCepLookup = async (rawCep, { force = false } = {}) => {
    const cleanCep = String(rawCep || '').replace(/\D/g, '');
    if (cleanCep.length !== 8) return;
    if (!force && lastFetchedCepRef.current === cleanCep) return;

    cepAbortRef.current?.abort();
    const controller = new AbortController();
    cepAbortRef.current = controller;

    setIsFetchingCep(true);
    setCepError('');

    try {
      const address = await fetchAddressByCep(cleanCep, controller.signal);
      lastFetchedCepRef.current = cleanCep;
      setCountry(address.country);
      setStateName(address.state);
      setCity(address.city);
      setNeighborhood(address.neighborhood);
      setStreet(address.street);
      setTimeout(() => {
        streetNumberRef.current?.focus();
      }, 0);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setCepError(err?.message || 'CEP não encontrado. Preencha manualmente.');
    } finally {
      if (cepAbortRef.current === controller) {
        setIsFetchingCep(false);
      }
    }
  };

  const handleCepChange = (e) => {
    const masked = formatCepMask(e.target.value);
    const digits = masked.replace(/\D/g, '');
    setZipCode(masked);
    if (cepError) setCepError('');
    if (digits.length < 8) {
      lastFetchedCepRef.current = '';
      return;
    }
    runCepLookup(digits);
  };

  const handleCountryChange = (nextCountry) => {
    setCountry(nextCountry);
    if (nextCountry !== 'Brasil' && country === 'Brasil') {
      setStateName('');
    }
  };

  const handleAddLanguage = () => {
    setLanguages((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), language: 'EN', level: 'intermediary' },
    ]);
  };

  const handleUpdateLanguage = (id, key, value) => {
    setLanguages((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: value } : item))
    );
  };

  const handleRemoveLanguage = (id) => {
    setLanguages((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== id) : prev
    );
  };

  const handleChangeMannequinMode = (nextMode) => {
    if (nextMode === mannequinMode) return;
    setMannequinMode(nextMode);
    setMannequin('');
  };

  const handleAddEmergencyContact = () => {
    setEmergencyContacts((prev) => [
      ...prev,
      createEmptyEmergencyContact(Date.now() + Math.random()),
    ]);
  };

  const handleUpdateEmergencyContact = (id, field, value) => {
    const nextValue = field === 'phone' ? formatPhoneBR(value) : value;
    setEmergencyContacts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: nextValue } : item
      )
    );
  };

  const handleRemoveEmergencyContact = (id) => {
    setEmergencyContacts((prev) =>
      prev.length > 1 ? prev.filter((item) => item.id !== id) : prev
    );
  };

  const updatePaymentField = (field, value) => {
    setPaymentInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSelectProfilePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    createdObjectUrlsRef.current.push(objectUrl);
    setProfileEditorState({
      isOpen: true,
      imageSrc: objectUrl,
      fileName: file.name || 'foto-perfil.jpg',
    });
    e.target.value = '';
  };

  const handleOpenProfileEditor = () => {
    if (!profilePhotoPreview) return;
    setProfileEditorState({
      isOpen: true,
      imageSrc: profilePhotoPreview,
      fileName: profilePhotoFile?.name || 'foto-perfil.jpg',
    });
  };

  const handleApplyProfileCrop = ({ file, previewUrl }) => {
    if (previewUrl) {
      createdObjectUrlsRef.current.push(previewUrl);
    }
    setProfilePhotoFile(file);
    setProfilePhotoPreview(previewUrl);
    setProfileEditorState({
      isOpen: false,
      imageSrc: '',
      fileName: 'foto-perfil.jpg',
    });
  };

  const handleClearProfilePhoto = () => {
    setProfilePhotoFile(null);
    setProfilePhotoPreview('');
  };

  const handleResetForm = () => {
    setStageName('');
    setFullName('');
    setBirthDate('');
    setGender('woman');
    setEthnicity('');
    setNationality('BR');
    setZipCode('');
    setCountry('Brasil');
    setStateName('');
    setCity('');
    setStreet('');
    setStreetNumber('');
    setNeighborhood('');
    setComplement('');
    setIsFetchingCep(false);
    setCepError('');
    lastFetchedCepRef.current = '';
    setLanguages([{ id: 1, language: 'PT', level: 'native' }]);
    setEmail('');
    setPhone('');
    setInstagram('');
    setTiktok('');
    setPortfolioLink('');
    setHeight('');
    setWeight('');
    setBust('');
    setWaist('');
    setHips('');
    setMannequinMode('letters');
    setMannequin('');
    setShoes('');
    setEyes('');
    setHairColor('');
    setHasTattoo('no');
    setTattooNotes('');
    setHasPiercing('no');
    setPiercingNotes('');
    setHasScar('no');
    setScarNotes('');
    setToplessRestriction('no');
    setFullNudityRestriction('no');
    setBodyRestrictions('');
    setMaritalStatus('');
    setChildren('');
    setRg('');
    setCpf('');
    setInvoicesAsCompany('');
    setMunicipalRegistration('');
    setBankingDataConsent(false);
    setDrtActor('');
    setDrtModel('');
    setDrtPresenter('');
    setEmergencyContacts([createEmptyEmergencyContact(1)]);
    setPaymentInfo(INITIAL_PAYMENT_INFO);
    setProfilePhotoFile(null);
    setProfilePhotoPreview('');
    setSubmitError('');
    setUploadProgress({ stage: 'idle', completed: 0, total: 0 });
    setIsSubmitted(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleClearDraft = () => {
    clearDraft();
    handleResetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');

    if (
      !stageName.trim() ||
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !instagram.trim()
    ) {
      setSubmitError(
        'Preencha os campos obrigatórios: Nome Artístico, Nome Completo, E-mail, Telefone / WhatsApp e Instagram.'
      );
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const pixKeyType = String(paymentInfo.keyType || '').trim();
    const pixKeyVal = String(paymentInfo.pixKey || '').trim();
    const pixHolderVal = String(paymentInfo.pixHolderName || '').trim();
    const bankNameVal = String(paymentInfo.bankName || '').trim();
    const bankAccountType = String(paymentInfo.accountType || '').trim();
    const bankAgencyVal = String(paymentInfo.agency || '').trim();
    const bankAccountVal = String(paymentInfo.accountNumber || '').trim();
    const bankHolderVal = String(paymentInfo.holderName || '').trim();
    const bankDocVal = String(paymentInfo.holderDocument || '').trim();

    if (
      !pixKeyType ||
      !pixKeyVal ||
      !pixHolderVal ||
      !bankNameVal ||
      !bankAccountType ||
      !bankAgencyVal ||
      !bankAccountVal ||
      !bankHolderVal ||
      !bankDocVal
    ) {
      setSubmitError(
        'Preencha todos os dados de PIX e Dados Bancários obrigatórios antes de enviar.'
      );
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (!bankingDataConsent) {
      setSubmitError(
        'Você precisa concordar com o termo de consentimento para armazenamento dos dados bancários antes de enviar.'
      );
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const [birthYear = '', birthMonth = '', birthDay = ''] = birthDate
      ? birthDate.split('-')
      : [];

    const genderIdentity =
      gender === 'man' ? 'Male' : gender === 'woman' ? 'Female' : 'NonBinary';

    const cleanedEmergencyContacts = emergencyContacts
      .map((item) => ({
        relation: String(item.relation || '').trim(),
        name: String(item.name || '').trim(),
        phone: formatPhoneBR(item.phone || '').trim(),
      }))
      .filter((item) => item.relation || item.name || item.phone);

    const cleanedPaymentInfo = {
      method: 'both',
      pix: {
        keyType: pixKeyType,
        pixKey: pixKeyVal,
        holderName: pixHolderVal,
      },
      bank: {
        bankName: bankNameVal,
        accountType: bankAccountType,
        agency: bankAgencyVal,
        accountNumber: bankAccountVal,
        holderName: bankHolderVal,
        holderDocument: bankDocVal,
      },
      keyType: pixKeyType,
      pixKey: pixKeyVal,
      pixHolderName: pixHolderVal,
      bankName: bankNameVal,
      accountType: bankAccountType,
      agency: bankAgencyVal,
      accountNumber: bankAccountVal,
      holderName: bankHolderVal,
      holderDocument: bankDocVal,
    };

    const legacyBankAccounts = [
      {
        id: 1,
        bankName: bankNameVal,
        branch: bankAgencyVal,
        accountNumber: bankAccountVal,
        beneficiary: bankHolderVal,
        personType: bankDocVal.replace(/\D/g, '').length > 11 ? 'PJ' : 'PF',
        address: '',
        accountType: bankAccountType,
        notes: `CPF/CNPJ: ${bankDocVal}`,
      },
    ];

    const formData = {
      personal: {
        office: unit.toUpperCase() === 'ÉVORA MODELS' ? '2848' : '0',
        categories: ['1'],
        tag: '0',
        status: '-1',
        gender,
        genderIdentity,
        pronoun: gender === 'man' ? 'ele_dele' : 'ela_dela',
        stageName: stageName.trim(),
        fullName: fullName.trim(),
        birthDay,
        birthMonth,
        birthYear,
        ethnicity,
        nationality,
        birthCity: '',
        languages: languages.map((item, idx) => ({
          id: idx + 1,
          language: item.language,
          level: item.level,
        })),
        country,
        state: stateName.trim(),
        city: city.trim(),
        currentAddress: complement.trim(),
        street: street.trim(),
        streetNumber: streetNumber.trim(),
        neighborhood: neighborhood.trim(),
        zipCode: zipCode.trim(),
        email: email.trim(),
        altEmails: [],
        phones: [
          {
            id: 1,
            type: 'WhatsApp',
            ddi: '+55',
            number: phone.trim(),
            notes: 'Ficha Online',
          },
        ],
        socials: {
          instagram: instagram.trim(),
          tiktok: tiktok.trim(),
          youtube: portfolioLink.trim(),
          facebook: '',
          modelsDotCom: portfolioLink.trim(),
        },
        packageNotes: '',
        relatedContacts: cleanedEmergencyContacts.map((item, idx) => ({
          id: idx + 1,
          relation: item.relation,
          name: item.name,
          ddi: '+55',
          phone: item.phone,
        })),
      },
      measurements: {
        height,
        weight,
        bust,
        waist,
        hips,
        eyes,
        hairColor,
        hairDye: 'natural',
        hairLength: '',
        hairType: '',
        shirt: '',
        mannequin,
        clothingSize: mannequin,
        shoes,
        skinTone: '',
        scars: hasScar === 'yes' ? scarNotes.trim() || 'Sim' : '',
        hasScar,
        scarNotes: hasScar === 'yes' ? scarNotes.trim() : '',
        hasTattoo,
        tattooNotes: hasTattoo === 'yes' ? tattooNotes.trim() : '',
        hasPiercing,
        piercingNotes: hasPiercing === 'yes' ? piercingNotes.trim() : '',
        birthmarks: '',
        bodyRestrictions: bodyRestrictions.trim(),
        hasFoodRestriction: 'no',
        foodRestrictionNotes: '',
        toplessRestriction,
        fullNudityRestriction,
      },
      skills: {
        sport: [],
        drive_pilot: [],
        music: [],
        other_skills: [],
      },
      career: {
        careerNotes: '',
        motherAgency: unit,
        startYear: '',
      },
      admin: {
        maritalStatus,
        children,
        rg: rg.trim(),
        cpf: cpf.trim(),
        invoicesAsCompany,
        municipalRegistration: municipalRegistration.trim(),
        imageRightsAuthorized: 'unknown',
        drtActor: drtActor.trim(),
        drtModel: drtModel.trim(),
        drtPresenter: drtPresenter.trim(),
      },
      bankAccounts: legacyBankAccounts,
      emergencyContacts: cleanedEmergencyContacts,
      paymentInfo: cleanedPaymentInfo,
      bankingDataConsent: true,
      bankingDataConsentAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    try {
      await createPublicTalentFromFichaOnline({
        formData,
        profilePhotoFile,
        galleryItems: [],
        unit,
        onProgress: setUploadProgress,
      });

      clearDraft();
      setIsSubmitted(true);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error('Erro ao enviar ficha online:', err);
      setSubmitError(
        err?.message ||
          'Não foi possível enviar sua ficha no momento. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex items-center justify-center px-4 py-12 relative">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>
        <div className="max-w-lg w-full bg-[#141417] border border-[#27272A] ring-1 ring-inset ring-white/[0.06] rounded-2xl p-8 sm:p-10 text-center space-y-5 shadow-2xl animate-content-fade">
          <img
            src="/Management.svg"
            alt="Pose Manager"
            className="w-[150px] h-auto mx-auto select-none"
          />

          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#F4F4F5] tracking-tight">
              Ficha enviada com sucesso!
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
              Recebemos seus dados, medidas e foto de perfil. A equipe de{' '}
              <span className="text-[#F4F4F5] font-medium">{unit}</span> fará a
              análise do seu perfil e entrará em contato em breve.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleResetForm}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
            >
              Enviar outra ficha
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent =
    uploadProgress.total > 0
      ? Math.round((uploadProgress.completed / uploadProgress.total) * 100)
      : uploadProgress.stage === 'saving'
      ? 100
      : 0;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] px-4 py-8 sm:py-12">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>

        {/* Editorial Header */}
        <header className="text-center space-y-2 pb-2">
          <img
            src="/Management.svg"
            alt="Pose Manager"
            className="w-[160px] h-auto mx-auto mb-3 select-none"
          />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141417] border border-[#27272A] text-[11px] font-medium uppercase tracking-widest text-[#A1A1AA]">
            <Sparkles className="w-3 h-3 text-[#F4F4F5]" />
            <span>{unit}</span>
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#F4F4F5] tracking-tight pt-1">
            Ficha de Cadastro de Talento
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
            Preencha suas informações, medidas e envie sua foto de perfil para
            avaliação da agência.
          </p>
        </header>

        {(hasRestoredDraft || lastSavedAt) && (
          <div className="bg-[#141417] border border-[#27272A] rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[#F4F4F5] font-medium">
                {hasRestoredDraft
                  ? 'Rascunho restaurado automaticamente'
                  : `Rascunho salvo às ${formatDraftTime(lastSavedAt)}`}
              </span>
              {hasRestoredDraft && lastSavedAt && (
                <span className="text-[#71717A] hidden sm:inline">
                  • salvo às {formatDraftTime(lastSavedAt)}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleClearDraft}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#27272A] bg-[#09090B] hover:bg-[#1C1C21] text-[11px] font-medium text-[#F4F4F5] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar</span>
            </button>
          </div>
        )}

        {submitError && (
          <div className="bg-[#141417] border border-red-500/30 rounded-2xl p-4 flex items-start gap-3 text-xs text-red-400 animate-content-fade">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Card 1: Dados Pessoais */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A]">
              <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                Dados Pessoais
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Identificação básica e idiomas falados
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Nome Artístico <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                    placeholder="Como deseja ser chamado(a)"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Nome Completo <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nome civil completo"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Data de Nascimento
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className={`${INPUT_CLASS} h-10 [color-scheme:dark]`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Gênero
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {GENDER_OPTIONS.map((opt) => {
                      const active = gender === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setGender(opt.value)}
                          className={`h-10 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#27272A] text-white border-zinc-500'
                              : 'bg-[#09090B] text-zinc-400 border-[#27272A] hover:text-[#F4F4F5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Etnia
                  </label>
                  <div className="relative">
                    <select
                      value={ethnicity}
                      onChange={(e) => setEthnicity(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      <option value="">Selecione</option>
                      {ETHNICITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Nacionalidade
                  </label>
                  <div className="relative">
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      {NATIONALITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-zinc-400">
                    Idiomas &amp; Nível de fluência
                  </label>
                  <button
                    type="button"
                    onClick={handleAddLanguage}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-transparent border border-[#27272A] hover:border-zinc-500 hover:bg-[#27272A]/40 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar idioma</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {languages.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2.5 items-center"
                    >
                      <div className="col-span-6 relative">
                        <select
                          value={item.language}
                          onChange={(e) =>
                            handleUpdateLanguage(item.id, 'language', e.target.value)
                          }
                          aria-label="Idioma"
                          className={SELECT_CLASS}
                        >
                          {FICHA_LANGUAGE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      <div className="col-span-5 relative">
                        <select
                          value={item.level}
                          onChange={(e) =>
                            handleUpdateLanguage(item.id, 'level', e.target.value)
                          }
                          aria-label="Nível de fluência"
                          className={SELECT_CLASS}
                        >
                          {LANGUAGE_LEVEL_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      <div className="col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveLanguage(item.id)}
                          disabled={languages.length <= 1}
                          aria-label="Remover idioma"
                          className="h-10 w-10 rounded-lg bg-[#09090B] border border-[#27272A] hover:border-red-500/30 hover:text-red-400 text-[#A1A1AA] disabled:opacity-35 disabled:hover:border-[#27272A] disabled:hover:text-[#A1A1AA] disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Card: Residência e Endereço */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#F4F4F5] shrink-0" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  Residência e Endereço
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Informe o CEP para preenchimento automático do endereço no Brasil
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Linha 1: CEP + País */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    CEP
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={9}
                      value={zipCode}
                      onChange={handleCepChange}
                      onBlur={() => runCepLookup(zipCode)}
                      placeholder="00000-000"
                      className={`${INPUT_CLASS} pr-9 tabular-nums`}
                    />
                    {isFetchingCep && (
                      <Loader2 className="w-4 h-4 text-[#A1A1AA] animate-spin absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    )}
                  </div>
                  {cepError && (
                    <p className="text-xs text-red-400 mt-1.5">{cepError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    País
                  </label>
                  <div className="relative">
                    <select
                      value={country}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className={SELECT_CLASS}
                    >
                      {COUNTRIES.map((countryName) => (
                        <option key={countryName} value={countryName}>
                          {countryName}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Linha 2: Estado + Cidade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Estado
                  </label>
                  {country === 'Brasil' ? (
                    <div className="relative">
                      <select
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className={SELECT_CLASS}
                      >
                        <option value="">Selecione o estado</option>
                        {BRAZILIAN_STATES.map((st) => (
                          <option key={st.uf} value={st.name}>
                            {st.name} ({st.uf})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Estado / Província / Região"
                      className={INPUT_CLASS}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: São Paulo"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Linha 3: Rua / Logradouro + Número */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-9">
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Rua / Logradouro
                  </label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Rua, Avenida, Praça..."
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Número
                  </label>
                  <input
                    ref={streetNumberRef}
                    type="text"
                    value={streetNumber}
                    onChange={(e) => setStreetNumber(e.target.value)}
                    placeholder="Ex: 120"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Linha 4: Bairro + Complemento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex: Jardins"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Complemento / Referência
                  </label>
                  <input
                    type="text"
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    placeholder="Apto, bloco, ponto de referência..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Contato & Redes */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A]">
              <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                Contato &amp; Redes Sociais
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Canais para retorno de castings e trabalhos
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    E-mail <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Telefone / WhatsApp <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    required
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneBR(e.target.value))}
                    placeholder="(11) 99999-9999"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Instagram <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@usuario"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    TikTok (opcional)
                  </label>
                  <input
                    type="text"
                    value={tiktok}
                    onChange={(e) => setTiktok(e.target.value)}
                    placeholder="@usuario"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Portfólio / Links (opcional)
                </label>
                <input
                  type="text"
                  value={portfolioLink}
                  onChange={(e) => setPortfolioLink(e.target.value)}
                  placeholder="https://models.com/... ou link do portfólio"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* Card: Contatos de Emergência */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#F4F4F5] shrink-0 mt-1" />
                <div>
                  <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                    Contatos de Emergência
                  </h2>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">
                    Pessoas próximas ou responsáveis caso a agência precise falar
                    com urgência
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddEmergencyContact}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#09090B] border border-[#27272A] hover:border-zinc-500 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar contato</span>
              </button>
            </div>

            <div className="space-y-3">
              {emergencyContacts.map((contact, idx) => (
                <div
                  key={contact.id}
                  className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      Contato #{idx + 1}
                    </span>
                    {emergencyContacts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveEmergencyContact(contact.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                        Relação
                      </label>
                      <div className="relative">
                        <select
                          value={contact.relation}
                          onChange={(e) =>
                            handleUpdateEmergencyContact(
                              contact.id,
                              'relation',
                              e.target.value
                            )
                          }
                          className={SELECT_CLASS}
                        >
                          <option value="">Selecione</option>
                          {EMERGENCY_RELATION_OPTIONS.map((rel) => (
                            <option key={rel} value={rel}>
                              {rel}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#A1A1AA] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                        Nome
                      </label>
                      <input
                        type="text"
                        value={contact.name}
                        onChange={(e) =>
                          handleUpdateEmergencyContact(
                            contact.id,
                            'name',
                            e.target.value
                          )
                        }
                        placeholder="Nome completo do contato"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                        Telefone
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={15}
                        value={contact.phone}
                        onChange={(e) =>
                          handleUpdateEmergencyContact(
                            contact.id,
                            'phone',
                            e.target.value
                          )
                        }
                        placeholder="(11) 99999-9999"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Card 3: Medidas & Características */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A]">
              <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                Medidas &amp; Características
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Medidas atualizadas e observações corporais
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Altura
                </label>
                <div className="relative">
                  <select
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {HEIGHT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Peso
                </label>
                <div className="relative">
                  <select
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {WEIGHT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Busto / Tórax
                </label>
                <div className="relative">
                  <select
                    value={bust}
                    onChange={(e) => setBust(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {BUST_WAIST_HIPS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Cintura
                </label>
                <div className="relative">
                  <select
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {BUST_WAIST_HIPS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Quadril
                </label>
                <div className="relative">
                  <select
                    value={hips}
                    onChange={(e) => setHips(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {BUST_WAIST_HIPS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-medium text-zinc-400">
                    Manequim
                  </label>
                  <div className="inline-flex rounded-md bg-[#09090B] border border-[#27272A] p-0.5">
                    {[
                      { value: 'letters', label: 'Letras' },
                      { value: 'numbers', label: 'Números' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleChangeMannequinMode(opt.value)}
                        className={`px-2 py-0.5 rounded-[5px] text-[10px] font-medium transition-colors cursor-pointer ${
                          mannequinMode === opt.value
                            ? 'bg-[#27272A] text-white'
                            : 'text-zinc-400 hover:text-[#F4F4F5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <select
                    value={mannequin}
                    onChange={(e) => setMannequin(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {(mannequinMode === 'letters'
                      ? MANNEQUIN_LETTER_OPTIONS
                      : MANNEQUIN_NUMBER_OPTIONS
                    ).map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Sapato
                </label>
                <div className="relative">
                  <select
                    value={shoes}
                    onChange={(e) => setShoes(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {SHOES_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Olhos
                </label>
                <div className="relative">
                  <select
                    value={eyes}
                    onChange={(e) => setEyes(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {EYES_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Cabelo
                </label>
                <div className="relative">
                  <select
                    value={hairColor}
                    onChange={(e) => setHairColor(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {HAIR_COLOR_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Tatuagem, Piercing & Cicatriz */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#27272A]">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">
                  Possui tatuagem?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'no', label: 'Não' },
                    { value: 'yes', label: 'Sim' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setHasTattoo(opt.value)}
                      className={`h-9 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        hasTattoo === opt.value
                          ? 'bg-[#27272A] text-white border-zinc-500'
                          : 'bg-[#09090B] text-zinc-400 border-[#27272A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {hasTattoo === 'yes' && (
                  <input
                    type="text"
                    value={tattooNotes}
                    onChange={(e) => setTattooNotes(e.target.value)}
                    placeholder="Locais e tamanho aproximado"
                    className={INPUT_CLASS}
                  />
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">
                  Possui piercing?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'no', label: 'Não' },
                    { value: 'yes', label: 'Sim' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setHasPiercing(opt.value)}
                      className={`h-9 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        hasPiercing === opt.value
                          ? 'bg-[#27272A] text-white border-zinc-500'
                          : 'bg-[#09090B] text-zinc-400 border-[#27272A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {hasPiercing === 'yes' && (
                  <input
                    type="text"
                    value={piercingNotes}
                    onChange={(e) => setPiercingNotes(e.target.value)}
                    placeholder="Locais"
                    className={INPUT_CLASS}
                  />
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-zinc-400">
                  Possui cicatriz?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'no', label: 'Não' },
                    { value: 'yes', label: 'Sim' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setHasScar(opt.value)}
                      className={`h-9 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        hasScar === opt.value
                          ? 'bg-[#27272A] text-white border-zinc-500'
                          : 'bg-[#09090B] text-zinc-400 border-[#27272A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {hasScar === 'yes' && (
                  <input
                    type="text"
                    value={scarNotes}
                    onChange={(e) => setScarNotes(e.target.value)}
                    placeholder="Descreva a cicatriz (localização, tamanho, visibilidade)..."
                    className={INPUT_CLASS}
                  />
                )}
              </div>
            </div>

            {/* Restrições Fotográficas */}
            <div className="space-y-3 pt-2 border-t border-[#27272A]">
              <p className="text-xs font-medium text-zinc-400">
                Restrições para sessão fotográfica
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center justify-between gap-3 bg-[#09090B] border border-[#27272A] rounded-xl px-3.5 py-2.5">
                  <span className="text-xs text-[#F4F4F5]">Topless</span>
                  <div className="inline-flex gap-1.5">
                    {[
                      { value: 'no', label: 'Não' },
                      { value: 'yes', label: 'Sim' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setToplessRestriction(opt.value)}
                        className={`px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer ${
                          toplessRestriction === opt.value
                            ? 'bg-[#27272A] text-white border-zinc-500 font-medium'
                            : 'bg-transparent text-zinc-400 border-[#27272A]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 bg-[#09090B] border border-[#27272A] rounded-xl px-3.5 py-2.5">
                  <span className="text-xs text-[#F4F4F5]">Nudez total</span>
                  <div className="inline-flex gap-1.5">
                    {[
                      { value: 'no', label: 'Não' },
                      { value: 'yes', label: 'Sim' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFullNudityRestriction(opt.value)}
                        className={`px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer ${
                          fullNudityRestriction === opt.value
                            ? 'bg-[#27272A] text-white border-zinc-500 font-medium'
                            : 'bg-transparent text-zinc-400 border-[#27272A]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <input
                type="text"
                value={bodyRestrictions}
                onChange={(e) => setBodyRestrictions(e.target.value)}
                placeholder="Outras restrições (ex: lingerie, biquíni, marcas específicas)..."
                className={INPUT_CLASS}
              />
            </div>
          </section>

          {/* Card: Informações Administrativas */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-start gap-2.5">
              <FileSpreadsheet className="w-4 h-4 text-[#F4F4F5] shrink-0 mt-1" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  Informações Administrativas
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Dados pessoais e fiscais utilizados em contratos, pagamentos e
                  obrigações legais.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Estado Civil
                </label>
                <div className="relative">
                  <select
                    value={maritalStatus}
                    onChange={(e) => setMaritalStatus(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {MARITAL_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Filhos — Possui filhos?
                </label>
                <div className="relative">
                  <select
                    value={children}
                    onChange={(e) => setChildren(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    {CHILDREN_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  RG
                </label>
                <input
                  type="text"
                  value={rg}
                  onChange={(e) => setRg(e.target.value)}
                  placeholder="Número do RG"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  CPF
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={14}
                  value={cpf}
                  onChange={(e) => setCpf(formatCpfMask(e.target.value))}
                  placeholder="000.000.000-00"
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Fatura Como Empresa
                </label>
                <div className="relative">
                  <select
                    value={invoicesAsCompany}
                    onChange={(e) => setInvoicesAsCompany(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Selecione</option>
                    <option value="yes">Sim (Possui CNPJ)</option>
                    <option value="no">Não (Pessoa Física)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <p className="text-[11px] text-[#A1A1AA] mt-1">
                  Emite nota fiscal como pessoa jurídica?
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Inscrição Municipal
                </label>
                <input
                  type="text"
                  value={municipalRegistration}
                  onChange={(e) => setMunicipalRegistration(e.target.value)}
                  placeholder="Número da inscrição municipal (se houver)"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* Card: Dados para Recebimento (PIX & Dados Bancários) */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-start gap-2.5">
              <CreditCard className="w-4 h-4 text-[#F4F4F5] shrink-0 mt-1" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  Dados para Recebimento (PIX &amp; Dados Bancários)
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Preencha sua chave PIX e sua conta bancária para repasses de
                  cachês e trabalhos.
                </p>
              </div>
            </div>

            {/* Subseção: Chave PIX */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
                  Chave PIX
                </h3>
                <span className="text-[11px] text-[#71717A]">
                  Obrigatório
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Tipo de Chave <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={paymentInfo.keyType}
                      onChange={(e) =>
                        updatePaymentField('keyType', e.target.value)
                      }
                      className={SELECT_CLASS}
                    >
                      {PIX_KEY_TYPE_OPTIONS.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#A1A1AA] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Chave PIX <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentInfo.pixKey}
                    onChange={(e) =>
                      updatePaymentField('pixKey', e.target.value)
                    }
                    placeholder="Informe sua chave PIX"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Nome do Recebedor (Titular do PIX){' '}
                  <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={paymentInfo.pixHolderName}
                  onChange={(e) =>
                    updatePaymentField('pixHolderName', e.target.value)
                  }
                  placeholder="Nome completo do titular que receberá o PIX"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Subseção: Dados Bancários */}
            <div className="border-t border-[#27272A] pt-5 mt-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
                  Dados Bancários
                </h3>
                <span className="text-[11px] text-[#71717A]">
                  Obrigatório
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Banco <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentInfo.bankName}
                    onChange={(e) =>
                      updatePaymentField('bankName', e.target.value)
                    }
                    placeholder="Ex: Nubank, Itaú, Bradesco..."
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Tipo de Conta <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={paymentInfo.accountType}
                      onChange={(e) =>
                        updatePaymentField('accountType', e.target.value)
                      }
                      className={SELECT_CLASS}
                    >
                      {BANK_ACCOUNT_TYPE_OPTIONS.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#A1A1AA] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Agência <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentInfo.agency}
                    onChange={(e) =>
                      updatePaymentField('agency', e.target.value)
                    }
                    placeholder="Ex: 0001"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Conta (com dígito) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentInfo.accountNumber}
                    onChange={(e) =>
                      updatePaymentField('accountNumber', e.target.value)
                    }
                    placeholder="Ex: 123456-7"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Nome do Titular <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentInfo.holderName}
                    onChange={(e) =>
                      updatePaymentField('holderName', e.target.value)
                    }
                    placeholder="Nome completo do titular da conta"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    CPF / CNPJ do Titular{' '}
                    <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentInfo.holderDocument}
                    onChange={(e) =>
                      updatePaymentField('holderDocument', e.target.value)
                    }
                    placeholder="000.000.000-00 ou CNPJ"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Card: Termos */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-[#F4F4F5] shrink-0 mt-1" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  Termos
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Autorizações e consentimentos do talento.
                </p>
              </div>
            </div>

            <label className="bg-[#09090B] border border-[#27272A] hover:border-zinc-500 rounded-xl p-4 flex items-start gap-3 cursor-pointer transition-colors">
              <input
                type="checkbox"
                required
                checked={bankingDataConsent}
                onChange={(e) => setBankingDataConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-[#FAFAFA] cursor-pointer shrink-0"
              />
              <div className="space-y-1">
                <span className="block text-xs font-medium text-[#F4F4F5]">
                  Consentimento para Armazenamento de Dados Bancários{' '}
                  <span className="text-red-400">*</span>
                </span>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Autorizo a Évora Models a armazenar meus dados cadastrais,
                  chave PIX e informações bancárias de forma segura,
                  exclusivamente para fins de agenciamento, faturamento e
                  repasse de cachês, em conformidade com a LGPD.
                </p>
              </div>
            </label>
          </section>

          {/* Card: DRT (Opcional) */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-start gap-2.5">
              <BadgeCheck className="w-4 h-4 text-[#F4F4F5] shrink-0 mt-1" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  DRT (Opcional)
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Registros profissionais do talento (SATED / DRT), se possuir.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Ator
                </label>
                <input
                  type="text"
                  value={drtActor}
                  onChange={(e) => setDrtActor(e.target.value)}
                  placeholder="Nº Registro DRT de ator"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Modelo
                </label>
                <input
                  type="text"
                  value={drtModel}
                  onChange={(e) => setDrtModel(e.target.value)}
                  placeholder="Nº Registro SATED / DRT de modelo"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Apresentador
                </label>
                <input
                  type="text"
                  value={drtPresenter}
                  onChange={(e) => setDrtPresenter(e.target.value)}
                  placeholder="Nº Registro DRT de apresentador"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </section>

          {/* Card 4: Foto de Perfil */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A]">
              <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                Foto de Perfil
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Prefira uma foto nítida, bem iluminada e natural do seu rosto
              </p>
            </div>

            {/* Foto de Perfil */}
            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-zinc-400">
                Foto de Perfil Principal
              </label>
              <input
                ref={profileInputRef}
                type="file"
                accept="image/*"
                onChange={handleSelectProfilePhoto}
                className="hidden"
              />

              {profilePhotoPreview ? (
                <div className="flex items-center gap-4 bg-[#09090B] border border-[#27272A] rounded-xl p-3">
                  <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden border border-[#27272A] shrink-0">
                    <img
                      src={profilePhotoPreview}
                      alt="Prévia da foto de perfil"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <p className="text-xs font-medium text-[#F4F4F5] truncate">
                      {profilePhotoFile?.name || 'Foto selecionada'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleOpenProfileEditor}
                        className="h-9 px-3 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <Crop className="w-4 h-4 shrink-0" />
                        <span>Ajustar foto</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => profileInputRef.current?.click()}
                        className="h-9 px-3 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <Camera className="w-4 h-4 shrink-0 text-[#A1A1AA]" />
                        <span>Trocar foto</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleClearProfilePhoto}
                        className="h-9 px-3 rounded-lg bg-transparent border border-[#27272A] hover:border-red-500/30 hover:text-red-400 text-xs font-medium text-[#A1A1AA] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4 shrink-0" />
                        <span>Remover</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => profileInputRef.current?.click()}
                  className="w-full bg-[#09090B] border border-dashed border-[#27272A] hover:border-zinc-500 rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
                >
                  <Camera className="w-6 h-6 text-[#A1A1AA]" />
                  <span className="text-xs font-medium text-[#F4F4F5]">
                    Selecionar foto de perfil
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    Proporção 3:4 recomendada • JPG, PNG ou WEBP
                  </span>
                </button>
              )}
            </div>
          </section>

          {/* Upload Progress + Submit Button */}
          <div className="space-y-3 pt-1">
            {isSubmitting && (
              <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#F4F4F5] font-medium">
                    {uploadProgress.stage === 'uploading' &&
                    uploadProgress.total > 0
                      ? 'Enviando foto de perfil...'
                      : 'Salvando ficha na agência...'}
                  </span>
                  <span className="text-[#A1A1AA] tabular-nums">
                    {progressPercent}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#09090B] overflow-hidden">
                  <div
                    className="h-full bg-[#FAFAFA] transition-all duration-300"
                    style={{ width: `${Math.max(8, progressPercent)}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-xl bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-60 text-[#09090B] text-xs sm:text-sm font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>ENVIANDO FICHA...</span>
                </>
              ) : (
                <span>ENVIAR FICHA PARA AVALIAÇÃO</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Editor Interativo de Foto de Perfil (3:4) */}
      <ProfilePhotoEditorModal
        isOpen={profileEditorState.isOpen}
        imageSrc={profileEditorState.imageSrc}
        fileName={profileEditorState.fileName}
        onCancel={() =>
          setProfileEditorState({
            isOpen: false,
            imageSrc: '',
            fileName: 'foto-perfil.jpg',
          })
        }
        onApply={handleApplyProfileCrop}
        onError={(msg) => setSubmitError(msg)}
      />
    </div>
  );
}
