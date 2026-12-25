import { useState, useEffect } from 'react';
import { X, LogIn, UserPlus, Sparkles, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';

const GRADES = ['أول ثانوي', 'ثاني ثانوي', 'ثالث ثانوي', 'خريج'];
const TRACKS = ['علمي', 'نظري', 'عام / مسارات'];

export function AuthModal({ initialMode = 'login', onClose, onAuthSuccess, onGuestMode }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('ثالث ثانوي');
  const [track, setTrack] = useState('علمي');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup') {
      const res = authService.register({ name, grade, track, identifier, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthSuccess(res.user, 'تم إنشاء حسابك وحفظ تقدمك محلياً بنجاح!');
    } else {
      const res = authService.login({ identifier, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthSuccess(res.user, `أهلاً بعودتك يا ${res.user.name}!`);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="auth-modal-title" style={{ fontSize: '1.2rem', fontWeight: 900 }}>
              {mode === 'signup' ? 'إنشاء حساب طالب جديد' : 'تسجيل الدخول إلى حسابك'}
            </h2>
            <p className="text-muted">احفظ نتائجك وأوسمتك وتابع نقاط ضعفك عبر جميع الأقسام</p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="إغلاق النافذة">
            <X size={20} />
          </button>
        </div>

        <div className="tab-switch" role="tablist">
          <button
            id="auth-tab-login"
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`tab-switch-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            تسجيل الدخول
          </button>
          <button
            id="auth-tab-signup"
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`tab-switch-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            إنشاء حساب جديد
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && (
            <div className="alert-banner alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div className="form-field">
                <label className="form-label" htmlFor="auth-name">
                  الاسم الكامل
                </label>
                <input
                  id="auth-name"
                  className="form-input"
                  type="text"
                  placeholder="مثال: فهد العتيبي"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="auth-grade">
                    الصف الدراسي
                  </label>
                  <select
                    id="auth-grade"
                    className="form-select"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="auth-track">
                    المسار
                  </label>
                  <select
                    id="auth-track"
                    className="form-select"
                    value={track}
                    onChange={(e) => setTrack(e.target.value)}
                  >
                    {TRACKS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="auth-identifier">
              رقم الجوال أو البريد الإلكتروني
            </label>
            <input
              id="auth-identifier"
              className="form-input"
              type="text"
              placeholder="مثال: 05XXXXXXXX أو name@email.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="auth-password">
              كلمة المرور
            </label>
            <input
              id="auth-password"
              className="form-input"
              type="password"
              placeholder="٤ أحرف أو أرقام على الأقل"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button id="auth-submit-btn" type="submit" className="btn btn-primary btn-block">
            {mode === 'signup' ? <UserPlus size={19} /> : <LogIn size={19} />}
            <span>{mode === 'signup' ? 'إنشاء الحساب والبدء الآن' : 'دخول إلى المنصة'}</span>
          </button>

          <button
            id="auth-guest-btn"
            type="button"
            className="btn btn-secondary btn-block"
            onClick={onGuestMode}
          >
            <Sparkles size={18} />
            <span>جرّب كزائر فوراً بدون تسجيل</span>
          </button>
        </form>

        <p className="text-muted text-center" style={{ marginTop: 12, fontSize: '0.78rem' }}>
          تُحفظ البيانات حالياً على جهازك بأمان عبر طبقة مستودع قابلة للربط الفوري مع Supabase أو Firebase.
        </p>
      </div>
    </div>
  );
}
