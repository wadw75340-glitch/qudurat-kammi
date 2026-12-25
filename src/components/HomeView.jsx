import {
  Users,
  Eye,
  BookOpen,
  Timer,
  Trophy,
  Sparkles,
  LogIn,
  ArrowLeft,
  Flame,
  Target,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import mascotImg from '../assets/mascot.jpg';
import { formatCountArabic, formatPercentArabic, toArabicDigits } from '../utils/arabic';
import { SectionIcon } from './BrandIcons';

export function HomeView({
  visitsCount,
  onlineCount,
  user,
  progress,
  sectionStats,
  questionCount,
  onOpenAuth,
  onGuestDrill,
  onOpenGuide,
  onStartExamHub,
  onOpenLegends,
  onTrainSection,
  onExplore,
}) {
  const overallAccuracy =
    progress.totalAttempted > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100)
      : 0;

  return (
    <div className="hero-stack view-enter">
      {/* Main Hero Card */}
      <section className="card hero-card" aria-labelledby="hero-headline">
        <div className="hero-grid">
          <div className="hero-copy">
            {/* Live Visit & Online Pill */}
            <div className="live-stats-strip" aria-label="إحصائيات الزيارات والمتدربين">
              <span className="live-stat-item">
                <span className="live-indicator" aria-hidden="true" />
                <Users size={15} color="#0f766e" />
                <span>الآن: {toArabicDigits(onlineCount)} متدرب</span>
              </span>
              <span className="stat-divider" aria-hidden="true" />
              <span className="live-stat-item">
                <Eye size={15} color="#0f766e" />
                <span>الزيارات: {formatCountArabic(visitsCount)}</span>
              </span>
            </div>

            <h1 id="hero-headline" className="hero-title">
              نافس بذاتك في <span className="accent-word">القدرات الكمي</span>
            </h1>

            <p className="hero-desc">
              منصة تدريبية متكاملة تضم {toArabicDigits(questionCount)} سؤالاً كمياً مصنفاً في ٦ أقسام، مع شروحات{' '}
              <strong>«الحل الذهني السريع»</strong> ورسوم بيانية تفاعلية واختبارات محاكية بمؤقت تنازلي.
            </p>

            <div className="hero-cta-row">
              {user && !user.isGuest ? (
                <button
                  id="hero-continue-btn"
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={onExplore}
                >
                  <Sparkles size={20} />
                  <span>تابع تدريبك يا {user.name.split(' ')[0]}</span>
                </button>
              ) : (
                <button
                  id="hero-auth-btn"
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={onOpenAuth}
                >
                  <LogIn size={20} />
                  <span>تسجيل الدخول / إنشاء حساب</span>
                </button>
              )}

              <button
                id="hero-guest-btn"
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={onGuestDrill}
              >
                <Sparkles size={19} />
                <span>جرّب كزائر</span>
              </button>
            </div>
          </div>

          {/* Mascot Badge */}
          <div className="mascot-stage">
            <div className="mascot-bubble">أهلاً بك يا بطلنا 🌟</div>
            <div className="mascot-frame">
              <img src={mascotImg} alt="شخصية منصة القدرات الكمي الترحيبية" />
            </div>
          </div>
        </div>
      </section>

      {/* Orange & Gold Action Buttons */}
      <div className="action-duo">
        <button
          id="hero-mock-exam-btn"
          type="button"
          className="btn btn-orange btn-lg"
          onClick={onStartExamHub}
        >
          <Timer size={21} strokeWidth={2.4} />
          <span>ابدأ الاختبار المحاكي</span>
        </button>

        <button
          id="hero-legends-btn"
          type="button"
          className="btn btn-gold btn-lg"
          onClick={onOpenLegends}
        >
          <Trophy size={21} strokeWidth={2.4} />
          <span>قاعة الأساطير والأوسمة</span>
        </button>
      </div>

      {/* Guide Card (دليل التدريب الكمي) */}
      <section className="card guide-card" aria-label="دليل التدريب الكمي">
        <div className="guide-card-info">
          <div className="guide-icon-box">
            <BookOpen size={25} strokeWidth={2.3} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: 2 }}>دليل التدريب الكمي</h2>
            <p className="text-muted" style={{ color: '#713f12' }}>
              أهم القوانين الذهبية، اختصارات الحساب والهندسة (نق)، واستراتيجيات الحل في ٦٠ ثانية.
            </p>
          </div>
        </div>
        <button id="open-guide-btn" type="button" className="btn btn-primary btn-sm" onClick={onOpenGuide}>
          <span>تصفّح الدليل</span>
          <ArrowLeft size={16} />
        </button>
      </section>

      {/* Live Learner Progress Strip */}
      <section aria-label="ملخص إنجازاتك">
        <div className="progress-summary-grid">
          <div className="mini-stat-card">
            <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CheckCircle2 size={14} color="#0d9488" /> الأسئلة المحلولة
            </span>
            <span className="mini-stat-value tabular">{toArabicDigits(progress.totalAttempted)}</span>
          </div>
          <div className="mini-stat-card">
            <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Target size={14} color="#0284c7" /> نسبة الدقة
            </span>
            <span className="mini-stat-value tabular">{formatPercentArabic(overallAccuracy)}</span>
          </div>
          <div className="mini-stat-card">
            <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Flame size={14} color="#f97316" /> السلسلة المتواصلة
            </span>
            <span className="mini-stat-value tabular" style={{ color: '#ea580c' }}>
              {toArabicDigits(progress.streak)}
            </span>
          </div>
          <div className="mini-stat-card">
            <span className="mini-stat-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Bookmark size={14} color="#ca8a04" /> أسئلة محفوظة
            </span>
            <span className="mini-stat-value tabular" style={{ color: '#b45309' }}>
              {toArabicDigits(progress.bookmarks?.length || 0)}
            </span>
          </div>
        </div>
      </section>

      {/* 6 Quantitative Sections Preview */}
      <section aria-labelledby="sections-home-title">
        <div className="section-header-row">
          <h2 id="sections-home-title" className="section-heading">
            أقسام الكمي الستة
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onExplore}>
            عرض الكل والتصفية
            <ArrowLeft size={15} />
          </button>
        </div>

        <div className="sections-grid">
          {sectionStats.map((sec) => (
            <button
              key={sec.id}
              id={`home-section-${sec.id}`}
              type="button"
              className="section-tile"
              onClick={() => onTrainSection(sec.id)}
            >
              <div className="section-tile-top">
                <div className="section-icon" style={{ background: sec.color }}>
                  <SectionIcon name={sec.icon} size={22} />
                </div>
                <span
                  className={`chip ${sec.isWeak ? 'chip-danger' : 'chip-teal'}`}
                >
                  {sec.attempted > 0 ? formatPercentArabic(sec.accuracy) : 'جديد'}
                </span>
              </div>
              <div>
                <h3>{sec.title}</h3>
                <p>{sec.description}</p>
              </div>
              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill" style={{ width: `${sec.attempted > 0 ? sec.accuracy : 0}%` }} />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
