import React, { useState } from 'react';

// ⚠️ استبدل هذا بالرابط اللي هتاخده بعد عمل Deploy لـ Code.gs كـ Web App
const API_URL = 'https://script.google.com/macros/s/AKfycbx4xknh5el3Bj7fjMdIdtKSuKXxUeAnA-n48SwUrnCBq0y1aWMF02kqaWeChVQXeZSw/exec';

// التسجيل مخصص للأولاد فقط ومجاني
const CHILD_GENDER = 'ولد';

export default function RegistrationForm() {
  const [form, setForm] = useState({
    parentName: '', parentEmail: '', parentPhone: '',
    childName: '', childAge: '', childGender: CHILD_GENDER
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { referenceCode } on success
  const [submitError, setSubmitError] = useState('');

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const err = {};
    if (!form.parentName.trim()) err.parentName = 'الاسم مطلوب / Name ist erforderlich';
    if (!/^\S+@\S+\.\S+$/.test(form.parentEmail)) err.parentEmail = 'بريد إلكتروني غير صحيح / Ungültige E-Mail-Adresse';
    if (!form.parentPhone.trim()) err.parentPhone = 'رقم الهاتف مطلوب / Telefonnummer ist erforderlich';
    if (!form.childName.trim()) err.childName = 'اسم الشاب مطلوب / Name des Jugendlichen ist erforderlich';
    const age = parseInt(form.childAge, 10);
    if (isNaN(age) || age < 10 || age > 20) err.childAge = 'العمر يجب أن يكون بين 10 و 20 سنة / Das Alter muss zwischen 10 und 20 Jahren liegen';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // يتجنب مشكلة CORS preflight مع Apps Script
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.success) {
        setResult(data);
      } else {
        setSubmitError(data.error || 'حدث خطأ، حاول مرة أخرى. / Ein Fehler ist aufgetreten, bitte erneut versuchen.');
      }
    } catch (err) {
      setSubmitError('تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت وحاول مرة أخرى. / Keine Verbindung zum Server. Bitte Internetverbindung prüfen und erneut versuchen.');
    } finally {
      setSubmitting(false);
    }
  };


  // ---------- شاشة النجاح ----------
  if (result) {
    return (
      <div style={styles.page} dir="rtl">
        <div style={styles.card}>
          <div style={styles.successIcon}>✅</div>
          <h2 style={styles.title}>تم التسجيل في مخيم شباب الفجر الشتوي بنجاح!</h2>
          <p style={styles.titleDe}>Die Anmeldung zum Wintercamp der Fajr-Jugend war erfolgreich!</p>

          {result.referenceCode && (
            <div style={styles.refBox}>
              <div style={styles.refLabel}>رقم التسجيل / Anmeldenummer</div>
              <div style={styles.refCode}>{result.referenceCode}</div>
            </div>
          )}

          <div style={styles.noticeBox}>
            <p style={styles.noticeAr}>
              التسجيل في مخيم شباب الفجر الشتوي <strong>مجاني</strong> ولا يتطلب أي دفع.
              يرجى الاحتفاظ برقم التسجيل، وسنتواصل معكم بالتفاصيل قريبًا إن شاء الله.
            </p>
            <hr style={styles.divider} />
            <p style={styles.noticeDe}>
              Die Teilnahme am Wintercamp ist <strong>kostenlos</strong>. Bitte bewahren Sie Ihre
              Anmeldenummer auf – wir melden uns in Kürze mit weiteren Details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---------- شاشة الفورم ----------
  return (
    <div style={styles.page} dir="rtl">
      <div style={styles.card}>
        <h1 style={styles.title}>مخيم شباب الفجر الشتوي</h1>
        <p style={styles.titleDe}>Wintercamp der Fajr-Jugend</p>
        <p style={styles.subtitle}>IGB Berlin — للشباب من 10 إلى 20 سنة — التسجيل مجاني</p>
        <p style={styles.subtitleDe}>IGB Berlin — für Jugendliche von 10 bis 20 Jahren — Teilnahme kostenlos</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <h3 style={styles.sectionTitle}>بيانات ولي الأمر <span style={styles.de}>/ Angaben der Erziehungsberechtigten</span></h3>
          <Field label="الاسم الكامل" labelDe="Vollständiger Name" error={errors.parentName}>
            <input style={styles.input} value={form.parentName} onChange={update('parentName')} />
          </Field>
          <Field label="البريد الإلكتروني" labelDe="E-Mail" error={errors.parentEmail}>
            <input style={styles.input} type="email" value={form.parentEmail} onChange={update('parentEmail')} />
          </Field>
          <Field label="رقم الهاتف" labelDe="Telefonnummer" error={errors.parentPhone}>
            <input style={styles.input} value={form.parentPhone} onChange={update('parentPhone')} />
          </Field>

          <h3 style={styles.sectionTitle}>بيانات الشاب <span style={styles.de}>/ Angaben des Jugendlichen</span></h3>
          <Field label="اسم الشاب" labelDe="Name des Jugendlichen" error={errors.childName}>
            <input style={styles.input} value={form.childName} onChange={update('childName')} />
          </Field>
          <Field label="العمر (10-20 سنة)" labelDe="Alter (10–20 Jahre)" error={errors.childAge}>
            <input style={styles.input} type="number" min={10} max={20} value={form.childAge} onChange={update('childAge')} />
          </Field>
          {submitError && <p style={styles.errorBanner}>{submitError}</p>}

          <button type="submit" disabled={submitting} style={styles.submitButton}>
            {submitting ? 'جارٍ التسجيل... / Wird gesendet...' : 'تسجيل الشاب / Jetzt anmelden'}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, labelDe, error, children }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}{labelDe && <span style={styles.de}> / {labelDe}</span>}</label>
      {children}
      {error && <span style={styles.fieldError}>{error}</span>}
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#F7F3EC', padding: '32px 16px', fontFamily: "'Segoe UI', Tahoma, sans-serif" },
  card: { maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  title: { fontSize: 24, color: '#1F4B3F', marginBottom: 4, textAlign: 'center' },
  titleDe: { textAlign: 'center', color: '#1F4B3F', fontSize: 16, marginTop: 0, marginBottom: 10, direction: 'ltr' },
  subtitleDe: { textAlign: 'center', color: '#6b7280', marginTop: -14, marginBottom: 20, fontSize: 13, direction: 'ltr' },
  de: { fontWeight: 400, color: '#6b7280' },
  subtitle: { textAlign: 'center', color: '#6b7280', marginBottom: 20, fontSize: 14 },
  sectionTitle: { fontSize: 15, color: '#1F4B3F', marginTop: 18, marginBottom: 10, borderBottom: '2px solid #EFF7F2', paddingBottom: 6 },
  form: { display: 'flex', flexDirection: 'column' },
  field: { marginBottom: 14, display: 'flex', flexDirection: 'column' },
  label: { fontSize: 13, color: '#374151', marginBottom: 5, fontWeight: 600 },
  input: { padding: '10px 12px', borderRadius: 8, border: '1px solid #D1D5DB', fontSize: 14, fontFamily: 'inherit' },
  fieldError: { color: '#DC2626', fontSize: 12, marginTop: 4 },
  errorBanner: { background: '#FEF2F2', color: '#B91C1C', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 12, textAlign: 'center' },
  submitButton: { marginTop: 8, padding: '13px', borderRadius: 10, border: 'none', background: '#1F4B3F', color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer' },
  successIcon: { fontSize: 42, textAlign: 'center', marginBottom: 8 },
  refBox: { background: '#EFF7F2', borderRadius: 10, padding: '14px 16px', textAlign: 'center', margin: '16px 0' },
  refLabel: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  refCode: { fontSize: 18, fontWeight: 700, color: '#1F4B3F', direction: 'ltr' },
  noticeBox: { background: '#FFF8E6', border: '1px solid #F5D97A', borderRadius: 10, padding: '16px', margin: '16px 0' },
  noticeAr: { fontSize: 14, lineHeight: 1.7, color: '#4b3c0a', margin: 0 },
  noticeDe: { fontSize: 13, lineHeight: 1.6, color: '#4b3c0a', margin: 0, direction: 'ltr', textAlign: 'left' },
  divider: { border: 'none', borderTop: '1px dashed #E0C767', margin: '12px 0' },
  payButton: { display: 'block', textAlign: 'center', background: '#1F4B3F', color: '#fff', padding: '14px', borderRadius: 10, fontWeight: 700, textDecoration: 'none', fontSize: 15 }
};
