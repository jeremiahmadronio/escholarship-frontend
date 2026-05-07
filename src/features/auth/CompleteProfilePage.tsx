import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from './components/AuthLayout';
import AutocompleteInput from '../../components/ui/AutocompleteInput';
import {
  METRO_MANILA_SCHOOLS,
  PHILIPPINE_COURSES,
} from './data/phEducationData';
import { studentApi } from '../../config/api/student.api';
import { useAuth } from '../../hooks/useAuth';

const YEAR_LEVELS = [
  'Incoming Freshman',
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
];

const LIMITS = {
  SCHOOL: 150,
  COURSE: 120,
  CITY: 80,
  PROVINCE: 80,
  BARANGAY: 80,
  STREET: 150,
  ZIP: 4,
  MOBILE: 10,
} as const;

const inputClass =
  'w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:opacity-60 transition-all';

const CompleteProfilePage = () => {
  const navigate = useNavigate();
  const { markProfileCompleted } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 (Required)
  const [birthdate, setBirthdate] = useState('');
  const [mobileDigits, setMobileDigits] = useState('');
  const [school, setSchool] = useState('');
  const [course, setCourse] = useState('');
  const [yearLevel, setYearLevel] = useState('1st Year');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('Metro Manila');

  // Step 2 (Optional)
  const [gpa, setGpa] = useState('');
  const [barangay, setBarangay] = useState('');
  const [street, setStreet] = useState('');
  const [zipCode, setZipCode] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleNextStep = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!/^9\d{9}$/.test(mobileDigits)) {
      setError(
        'Enter a valid 10-digit Philippine mobile number starting with 9 (e.g. +63 9171234567).'
      );
      return;
    }

    if (!school.trim()) {
      setError('Please enter or select your current school.');
      return;
    }

    if (!course.trim()) {
      setError('Please enter or select your course or program.');
      return;
    }

    setStep(2);
  };

  const submitProfile = async (includeOptional: boolean) => {
    setError('');

    let parsedGpa: number | undefined;
    if (includeOptional && gpa.trim()) {
      parsedGpa = Number(gpa);
      if (Number.isNaN(parsedGpa) || parsedGpa < 1.0 || parsedGpa > 5.0) {
        setError('GWA must be between 1.00 and 5.00.');
        return;
      }
    }

    if (includeOptional && zipCode.trim() && !/^\d{4}$/.test(zipCode.trim())) {
      setError('Philippine ZIP code must be exactly 4 digits.');
      return;
    }

    setIsSaving(true);
    try {
      await studentApi.completeSetup({
        birthdate,
        contactNo: `+63${mobileDigits}`,
        school: school.trim(),
        course: course.trim(),
        yearLevel,
        city: city.trim(),
        province: province.trim(),
        gpa: includeOptional ? parsedGpa : undefined,
        street: includeOptional ? street.trim() || undefined : undefined,
        barangay: includeOptional ? barangay.trim() || undefined : undefined,
        zipCode: includeOptional ? zipCode.trim() || undefined : undefined,
      });

      markProfileCompleted();
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save profile setup.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinalSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitProfile(true);
  };

  return (
    <AuthLayout
      title="Continue Setup"
      subtitle={
        step === 1
          ? 'Step 1 of 2 — Academic and residency details'
          : 'Step 2 of 2 — Optional GWA and complete address'
      }
      maxWidthClass="max-w-[540px]"
    >
      {/* Compact 2-Step Progress Bar */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="h-1 rounded-full bg-primary" />
        <div
          className={`h-1 rounded-full transition-colors ${
            step === 2 ? 'bg-primary' : 'bg-slate-200'
          }`}
        />
      </div>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleNextStep} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Birthday <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            {/* Philippine Mobile Number (+63 + 10 digits) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {mobileDigits.length}/{LIMITS.MOBILE}
                </span>
              </div>
              <div className="flex items-stretch rounded-lg border border-slate-300 bg-slate-50 overflow-hidden focus-within:bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-all">
                <span className="px-2.5 flex items-center text-xs font-semibold text-slate-600 bg-slate-100 border-r border-slate-300 select-none">
                  +63
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={LIMITS.MOBILE}
                  placeholder="9171234567"
                  value={mobileDigits}
                  onChange={(e) =>
                    setMobileDigits(
                      e.target.value.replace(/\D/g, '').slice(0, LIMITS.MOBILE)
                    )
                  }
                  required
                  className="w-full px-3 py-1.5 text-sm bg-transparent border-0 outline-none text-slate-900 placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          <AutocompleteInput
            label="Current School"
            required
            value={school}
            onChange={setSchool}
            options={METRO_MANILA_SCHOOLS}
            placeholder="Type or select your school (e.g. PUP, STI College — Cubao)"
            maxLength={LIMITS.SCHOOL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8">
              <AutocompleteInput
                label="Course / Program"
                required
                value={course}
                onChange={setCourse}
                options={PHILIPPINE_COURSES}
                placeholder="Type or select course (e.g. BS Computer Science)"
                maxLength={LIMITS.COURSE}
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Year Level <span className="text-red-500">*</span>
              </label>
              <select
                value={yearLevel}
                onChange={(e) => setYearLevel(e.target.value)}
                required
                className={inputClass}
              >
                {YEAR_LEVELS.map((yl) => (
                  <option key={yl} value={yl}>
                    {yl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  City / Municipality <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {city.length}/{LIMITS.CITY}
                </span>
              </div>
              <input
                type="text"
                placeholder="e.g. Quezon City"
                maxLength={LIMITS.CITY}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Province / Region <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {province.length}/{LIMITS.PROVINCE}
                </span>
              </div>
              <input
                type="text"
                placeholder="e.g. Metro Manila"
                maxLength={LIMITS.PROVINCE}
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                required
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 px-4 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors mt-2"
          >
            Next
          </button>
        </form>
      ) : (
        <form onSubmit={handleFinalSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Current GWA{' '}
                  <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <span className="text-[11px] text-slate-400">1.00 – 5.00</span>
              </div>
              <input
                type="number"
                step="0.01"
                min="1.00"
                max="5.00"
                placeholder="e.g. 1.75"
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                disabled={isSaving}
                className={inputClass}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Barangay{' '}
                  <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {barangay.length}/{LIMITS.BARANGAY}
                </span>
              </div>
              <input
                type="text"
                placeholder="Barangay"
                maxLength={LIMITS.BARANGAY}
                value={barangay}
                onChange={(e) => setBarangay(e.target.value)}
                disabled={isSaving}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Street / House No.{' '}
                  <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {street.length}/{LIMITS.STREET}
                </span>
              </div>
              <input
                type="text"
                placeholder="House No., Street"
                maxLength={LIMITS.STREET}
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                disabled={isSaving}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-4">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  ZIP Code{' '}
                  <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {zipCode.length}/{LIMITS.ZIP}
                </span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={LIMITS.ZIP}
                placeholder="1100"
                value={zipCode}
                onChange={(e) =>
                  setZipCode(
                    e.target.value.replace(/\D/g, '').slice(0, LIMITS.ZIP)
                  )
                }
                disabled={isSaving}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setError('');
                setStep(1);
              }}
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-60 transition-colors"
            >
              Back
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void submitProfile(false)}
                className="text-xs font-semibold text-slate-500 hover:text-primary disabled:opacity-60 transition-colors"
              >
                Skip &amp; Finish
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover disabled:opacity-60 transition-colors"
              >
                {isSaving ? 'Saving...' : 'Complete Setup'}
              </button>
            </div>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

export default CompleteProfilePage;
