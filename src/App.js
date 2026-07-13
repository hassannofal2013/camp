import React, { useState, useEffect } from 'react';

// ⚠️ استبدل هذا بالرابط اللي هتاخده بعد عمل Deploy لـ Code.gs كـ Web App
const API_URL = 'https://script.google.com/macros/s/AKfycbx4xknh5el3Bj7fjMdIdtKSuKXxUeAnA-n48SwUrnCBq0y1aWMF02kqaWeChVQXeZSw/exec';

const DONATION_URL = 'https://igberlin.de/index.php/spenden/?tw_e=5D0E3&etitel=spendenaktion-zum-kauf-und-bau-der-al-badr-moschee';
const FEE = 20;

export default function RegistrationForm() {
  const [seats, setSeats] = useState(null);
  const [loadingSeats, setLoadingSeats] = useState(true);
  const [form, setForm] = useState({
    parentName: '', parentEmail: '', parentPhone: '',
    childName: '', childAge: '', childGender: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { referenceCode } on success
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    fetch(API_URL)
      .then(r => r.json())
      .then(d => { if (d.success) setSeats(d); })
      .catch(() => {})
      .finally(() => setLoadingSeats(false));
  }, []);

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const err = {};
    if (!form.parentName.trim()) err.parentName = 'الاسم مطلوب';
    if (!/^\S+@\S+\.\S+$/.test(form.parentEmail)) err.parentEmail = 'بريد إلكتروني غير صحيح';
    if (!form.parentPhone.trim()) err.parentPhone = 'رقم الهاتف مطلوب';
    if (!form.childName.trim()) err.childName = 'اسم الطفل مطلوب';
    const age = parseInt(form.childAge, 10);
    if (isNaN(age) || age < 7 || age > 10) err.childAge = 'العمر يجب أن يكون بين 7 و 10 سنوات';
    if (!form.childGender) err.childGender = 'المرجو تحديد الجنس';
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
        setSubmitError(data.error || 'حدث خطأ، حاول مرة أخرى.');
      }
    } catch (err) {
      setSubmitError('تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const seatsFull = form.childGender === 'ولد'
    ? seats && seats.boysRemaining <= 0
    : form.childGender === 'بنت'
      ? seats && seats.girlsRemaining <= 0
      : false;

  // ---------- شاشة النجاح ----------
  if (result) {
    const donationLink = `${DONATION_URL}`;
    return (
      <div style={styles.page} dir="rtl">
        <div style={styles.card}>
          <div style={styles.successIcon}>✅</div>
          <h2 style={styles.title}>تم تسجيل طفلك بنجاح!</h2>

          <div style={styles.refBox}>
            <div style={styles.refLabel}>الرمز المرجعي للدفع</div>
            <div style={styles.refCode}>{result.referenceCode}</div>
          </div>

          <div style={styles.noticeBox}>
            <p style={styles.noticeAr}>
              <strong>⏰ تنبيه هام:</strong> يجب دفع رسوم المعسكر البالغة <strong>{FEE} يورو</strong> إلكترونيًا
              خلال <strong>24 ساعة</strong> من الآن عبر الرابط أدناه، مع كتابة
              <strong> "{result.referenceCode}" </strong> في خانة سبب التبرع (Verwendungszweck)،
              وإلا سيُعتبر التسجيل ملغيًا تلقائيًا ويُفسح المكان لطفل آخر.
            </p>
            <hr style={styles.divider} />
            <p style={styles.noticeDe}>
              <strong>⏰ Wichtiger Hinweis:</strong> Die Teilnahmegebühr von <strong>{FEE} €</strong> muss
              innerhalb von <strong>24 Stunden</strong> online über den untenstehenden Link bezahlt werden.
              Bitte geben Sie <strong>"{result.referenceCode}"</strong> als Verwendungszweck an.
              Andernfalls wird die Anmeldung automatisch storniert und der Platz an ein anderes Kind vergeben.
            </p>
          </div>

          <a href={donationLink} target="_blank" rel="noopener noreferrer" style={styles.payButton}>
            الانتقال إلى صفحة الدفع ← Zur Zahlungsseite
          </a>
        </div>
      </div>
    );
  }

  // ---------- شاشة الفورم ----------
  return (
    <div style={styles.page} dir="rtl">
      <div style={styles.card}>
        <h1 style={styles.title}>تسجيل معسكر الأطفال الصيفي</h1>
        <p style={styles.subtitle}>IGB Berlin — للأعمار من 7 إلى 10 سنوات — رسوم {FEE} يورو</p>

        {!loadingSeats && seats && (
          <div style={styles.seatsRow}>
            <span style={styles.seatBadge}>👦 مقاعد الأولاد المتبقية: {seats.boysRemaining} / {seats.maxBoys}</span>
            <span style={styles.seatBadge}>👧 مقاعد البنات المتبقية: {seats.girlsRemaining} / {seats.maxGirls}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <h3 style={styles.sectionTitle}>بيانات ولي الأمر</h3>
          <Field label="الاسم الكامل" error={errors.parentName}>
            <input style={styles.input} value={form.parentName} onChange={update('parentName')} />
          </Field>
          <Field label="البريد الإلكتروني" error={errors.parentEmail}>
            <input style={styles.input} type="email" value={form.parentEmail} onChange={update('parentEmail')} />
          </Field>
          <Field label="رقم الهاتف" error={errors.parentPhone}>
            <input style={styles.input} value={form.parentPhone} onChange={update('parentPhone')} />
          </Field>

          <h3 style={styles.sectionTitle}>بيانات الطفل</h3>
          <Field label="اسم الطفل" error={errors.childName}>
            <input style={styles.input} value={form.childName} onChange={update('childName')} />
          </Field>
          <Field label="العمر (7-10 سنوات)" error={errors.childAge}>
            <input style={styles.input} type="number" min={7} max={10} value={form.childAge} onChange={update('childAge')} />
          </Field>
          <Field label="الجنس" error={errors.childGender}>
            <div style={styles.genderRow}>
              <label style={styles.radioLabel}>
                <input type="radio" name="gender" value="ولد" checked={form.childGender === 'ولد'} onChange={update('childGender')} />
                {' '}👦 ولد
              </label>
              <label style={styles.radioLabel}>
                <input type="radio" name="gender" value="بنت" checked={form.childGender === 'بنت'} onChange={update('childGender')} />
                {' '}👧 بنت
              </label>
            </div>
          </Field>

          {seatsFull && (
            <p style={styles.errorBanner}>عذرًا، اكتملت المقاعد المخصصة لهذه الفئة.</p>
          )}
          {submitError && <p style={styles.errorBanner}>{submitError}</p>}

          <button type="submit" disabled={submitting || seatsFull} style={styles.submitButton}>
            {submitting ? 'جارٍ التسجيل...' : 'تسجيل الطفل'}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      {children}
      {error && <span style={styles.fieldError}>{error}</span>}
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#F7F3EC', padding: '32px 16px', fontFamily: "'Segoe UI', Tahoma, sans-serif" },
  card: { maxWidth: 520, margin: '0 auto', background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  title: { fontSize: 24, color: '#1F4B3F', marginBottom: 4, textAlign: 'center' },
  subtitle: { textAlign: 'center', color: '#6b7280', marginBottom: 20, fontSize: 14 },
  seatsRow: { display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' },
  seatBadge: { background: '#EFF7F2', color: '#1F4B3F', padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600 },
  sectionTitle: { fontSize: 15, color: '#1F4B3F', marginTop: 18, marginBottom: 10, borderBottom: '2px solid #EFF7F2', paddingBottom: 6 },
  form: { display: 'flex', flexDirection: 'column' },
  field: { marginBottom: 14, display: 'flex', flexDirection: 'column' },
  label: { fontSize: 13, color: '#374151', marginBottom: 5, fontWeight: 600 },
  input: { padding: '10px 12px', borderRadius: 8, border: '1px solid #D1D5DB', fontSize: 14, fontFamily: 'inherit' },
  fieldError: { color: '#DC2626', fontSize: 12, marginTop: 4 },
  genderRow: { display: 'flex', gap: 20 },
  radioLabel: { fontSize: 14, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' },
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
