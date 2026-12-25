import { LogOut, UserPlus, Flame, Target, Award, History, ArrowLeft, Printer } from 'lucide-react';
import { computeBadges } from '../utils/scoring';
import { formatPercentArabic, toArabicDigits, formatDateArabic, formatCountArabic } from '../utils/arabic';

export function ProfileView({
  user,
  progress,
  sectionStats,
  onLogout,
  onOpenAuth,
  onTrainSection,
  onViewExamAttempt,
}) {
  const badges = computeBadges(progress);
  const unlockedBadges = badges.filter((b) => b.unlocked);
  const overallAccuracy =
    progress.totalAttempted > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100)
      : 0;

  return (
    <div className="stack-lg view-enter">
      {/* Identity Card */}
      <section className="card card-elevated">
        <div className="row-between">
          <div className="row-wrap" style={{ gap: 14 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 20,
                background: user?.isGuest
                  ? 'linear-gradient(135deg, #0d9488, #0f766e)'
                  : 'linear-gradient(135deg, #f97316, #ea580c)',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                fontWeight: 900,
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.16)',
              }}
            >
              {(user?.name || 'ز')[0]}
            </div>
            <div>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 900 }}>{user?.name || 'زائر بطل'}</h1>
              <p className="text-muted">
                {user?.isGuest
                  ? 'وضع الزائر — سجّل حساباً مجانياً لتحفظ تقدمك باسمك دائماً'
                  : `${user.grade} • المسار ${user.track} • ${user.identifier}`}
              </p>
            </div>
          </div>

          <div className="row-wrap" style={{ gap: 8 }}>
            {user?.isGuest ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenAuth('signup')}>
                <UserPlus size={16} />
                <span>إنشاء حساب</span>
              </button>
            ) : (
              <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
                <LogOut size={16} />
                <span>تسجيل الخروج</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* KPIs */}
      <div className="progress-summary-grid">
        <div className="mini-stat-card">
          <span className="mini-stat-label">النقاط</span>
          <span className="mini-stat-value tabular">{formatCountArabic(progress.points || 0)}</span>
        </div>
        <div className="mini-stat-card">
          <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Target size={13} color="#0d9488" /> الدقة العامة
          </span>
          <span className="mini-stat-value tabular">{formatPercentArabic(overallAccuracy)}</span>
        </div>
        <div className="mini-stat-card">
          <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Flame size={13} color="#f97316" /> أفضل سلسلة
          </span>
          <span className="mini-stat-value tabular" style={{ color: '#ea580c' }}>
            {toArabicDigits(progress.bestStreak || progress.streak || 0)}
          </span>
        </div>
        <div className="mini-stat-card">
          <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Award size={13} color="#ca8a04" /> الأوسمة المفتوحة
          </span>
          <span className="mini-stat-value tabular" style={{ color: '#b45309' }}>
            {toArabicDigits(unlockedBadges.length)}
          </span>
        </div>
      </div>

      {/* Accuracy per Section */}
      <section className="card">
        <h2 style={{ fontSize: '1.12rem', fontWeight: 900, marginBottom: 12 }}>دقة الأداء في كل قسم</h2>
        <div className="stack-sm">
          {sectionStats.map((sec) => (
            <div key={sec.id} className="card-soft" style={{ padding: '12px 14px' }}>
              <div className="row-between" style={{ marginBottom: 6 }}>
                <div className="row-wrap" style={{ gap: 8 }}>
                  <strong>{sec.title}</strong>
                  <span className="text-muted">
                    ({toArabicDigits(sec.correct)}/{toArabicDigits(sec.attempted)})
                  </span>
                </div>
                <div className="row-wrap" style={{ gap: 8 }}>
                  <span style={{ fontWeight: 900, color: 'var(--teal-700)' }}>
                    {sec.attempted > 0 ? formatPercentArabic(sec.accuracy) : 'لم يُجرَّب'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                    onClick={() => onTrainSection(sec.id)}
                  >
                    تدرّب
                    <ArrowLeft size={13} />
                  </button>
                </div>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${sec.attempted > 0 ? sec.accuracy : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mock Exam History */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <h2 style={{ fontSize: '1.12rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 7 }}>
            <History size={19} color="#0d9488" />
            سجل الاختبارات المحاكية
          </h2>
          {progress.examHistory?.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
              <Printer size={15} />
              <span>طباعة السجل</span>
            </button>
          )}
        </div>

        {!progress.examHistory || progress.examHistory.length === 0 ? (
          <p className="text-muted">لم تُكمل أي اختبار محاكي بعد. ابدأ باختبار «تدريب سريع» لعرض تقريرك هنا.</p>
        ) : (
          <div className="stack-sm">
            {progress.examHistory.map((exam) => (
              <div key={exam.id} className="leader-row">
                <div>
                  <strong>{exam.modeLabel}</strong>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                    {formatDateArabic(exam.completedAt)} • {toArabicDigits(exam.correct)}/{toArabicDigits(exam.total)} صحيحة
                  </div>
                </div>
                <div className="row-wrap" style={{ gap: 8 }}>
                  <span className={`chip ${exam.accuracy >= 75 ? 'chip-success' : 'chip-orange'}`}>
                    {formatPercentArabic(exam.accuracy)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                    onClick={() => onViewExamAttempt(exam)}
                  >
                    عرض التقرير
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
