import { useState, useEffect, useRef } from 'react';
import { Timer, Flag, ArrowRight, ArrowLeft, CheckSquare, Zap, AlertCircle, Play } from 'lucide-react';
import { SECTIONS, SECTION_BY_ID } from '../data/sections';
import { OPTION_LETTERS, formatTimerArabic, toArabicDigits } from '../utils/arabic';
import { evaluateExamAttempt } from '../utils/scoring';
import { DiagramRenderer } from './DiagramRenderer';

const EXAM_PRESETS = [
  {
    id: 'quick',
    title: 'تدريب سريع',
    questionsCount: 10,
    minutes: 10,
    description: 'مثالي للإحماء اليومي ومراجعة شاملة سريعة من جميع الأقسام.',
    badge: 'موصى به يومياً',
  },
  {
    id: 'half',
    title: 'نصف اختبار محاكي',
    questionsCount: 20,
    minutes: 22,
    description: 'اختبار متوسط الزمن يختبر سرعة البديهة والدقة تحت ضغط المؤقت.',
    badge: 'الأكثر اختياراً',
    featured: true,
  },
  {
    id: 'full',
    title: 'اختبار شامل كامل',
    questionsCount: 36,
    minutes: 40,
    description: 'محاكاة واقعية لاختبار القدرات الكمي تشمل جميع المهارات والمقارنات.',
    badge: 'تحدي الأبطال',
  },
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MockExamView({ questions, onFinishExam, onBack }) {
  const [phase, setPhase] = useState('setup'); // 'setup' | 'running'
  const [customSection, setCustomSection] = useState('all');
  const [customCount, setCustomCount] = useState(12);
  const [examQuestions, setExamQuestions] = useState([]);
  const [examLabel, setExamLabel] = useState('');
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(600);
  const [remainingSeconds, setRemainingSeconds] = useState(600);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const submittedRef = useRef(false);

  const startExam = ({ count, minutes, label, sectionFilter = 'all' }) => {
    const pool =
      sectionFilter === 'all' ? questions : questions.filter((q) => q.sectionId === sectionFilter);
    const chosen = shuffleArray(pool).slice(0, Math.min(count, pool.length));
    if (chosen.length === 0) return;

    const totalSec = Math.max(60, Math.round(minutes * 60));
    submittedRef.current = false;
    setExamQuestions(chosen);
    setExamLabel(label);
    setTimeLimitSeconds(totalSec);
    setRemainingSeconds(totalSec);
    setAnswers({});
    setFlagged({});
    setCurrentIndex(0);
    setPhase('running');
  };

  const finalizeExam = (autoSubmitted = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const elapsed = Math.max(1, timeLimitSeconds - remainingSeconds);
    const result = evaluateExamAttempt({
      questions: examQuestions,
      answers,
      durationSeconds: elapsed,
      timeLimitSeconds,
      modeLabel: autoSubmitted ? `${examLabel} (إرسال تلقائي)` : examLabel,
    });
    onFinishExam(result, examQuestions);
  };

  useEffect(() => {
    if (phase !== 'running') return undefined;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase === 'running' && remainingSeconds === 0 && !submittedRef.current) {
      finalizeExam(true);
    }
  });

  if (phase === 'setup') {
    const availableInCustom =
      customSection === 'all'
        ? questions.length
        : questions.filter((q) => q.sectionId === customSection).length;

    return (
      <div className="stack-lg view-enter">
        <div className="card card-elevated">
          <div className="row-between" style={{ marginBottom: 14 }}>
            <div>
              <h1 style={{ fontSize: '1.45rem', fontWeight: 900 }}>الاختبار المحاكي بمؤقت تنازلي</h1>
              <p className="text-muted">
                اختر نموذج الاختبار المناسب لك. يتم التصحيح وحساب الدقة ومتوسط الزمن تلقائياً فور الانتهاء.
              </p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
              <ArrowRight size={16} />
              <span>الرئيسية</span>
            </button>
          </div>

          <div className="preset-grid">
            {EXAM_PRESETS.map((preset) => {
              const actualCount = Math.min(preset.questionsCount, questions.length);
              return (
                <div key={preset.id} className={`preset-card ${preset.featured ? 'featured' : ''}`}>
                  <span className={`chip ${preset.featured ? 'chip-orange' : 'chip-teal'}`} style={{ alignSelf: 'flex-start' }}>
                    {preset.badge}
                  </span>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>{preset.title}</h2>
                  <p className="text-muted">{preset.description}</p>
                  <div className="row-wrap" style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--teal-800)' }}>
                    <span>
                      📝 {toArabicDigits(actualCount)} {actualCount <= 10 ? 'أسئلة' : 'سؤالاً'}
                    </span>
                    <span>•</span>
                    <span>
                      ⏱ {toArabicDigits(preset.minutes)} {preset.minutes <= 10 ? 'دقائق' : 'دقيقة'}
                    </span>
                  </div>
                  <button
                    id={`start-preset-${preset.id}`}
                    type="button"
                    className={`btn ${preset.featured ? 'btn-orange' : 'btn-primary'} btn-block`}
                    style={{ marginTop: 'auto' }}
                    onClick={() =>
                      startExam({
                        count: actualCount,
                        minutes: preset.minutes,
                        label: preset.title,
                      })
                    }
                  >
                    <Play size={17} />
                    <span>ابدأ الآن</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Exam Builder */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: 12 }}>
            أو خصّص اختبارك بنفسك
          </h2>
          <div className="form-row-2" style={{ marginBottom: 14 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="custom-exam-section">
                اختر القسم
              </label>
              <select
                id="custom-exam-section"
                className="form-select"
                value={customSection}
                onChange={(e) => setCustomSection(e.target.value)}
              >
                <option value="all">جميع الأقسام ({toArabicDigits(questions.length)} سؤال)</option>
                {SECTIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="custom-exam-count">
                عدد الأسئلة: {toArabicDigits(customCount)} (المتاح: {toArabicDigits(availableInCustom)})
              </label>
              <input
                id="custom-exam-count"
                className="form-input"
                type="number"
                min={3}
                max={Math.max(3, availableInCustom)}
                value={customCount}
                onChange={(e) => setCustomCount(Number(e.target.value) || 5)}
              />
            </div>
          </div>

          <button
            id="start-custom-exam-btn"
            type="button"
            className="btn btn-gold"
            onClick={() => {
              const safeCount = Math.min(Math.max(1, customCount), availableInCustom);
              const label =
                customSection === 'all'
                  ? `اختبار مخصّص (${toArabicDigits(safeCount)} أسئلة)`
                  : `اختبار ${SECTION_BY_ID[customSection]?.shortTitle}`;
              startExam({
                count: safeCount,
                minutes: Math.max(4, Math.ceil(safeCount * 1.1)),
                label,
                sectionFilter: customSection,
              });
            }}
          >
            <Zap size={18} />
            <span>انطلق في الاختبار المخصّص</span>
          </button>
        </div>
      </div>
    );
  }

  // Running Mock Exam Interface
  const currentQ = examQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isUrgent = remainingSeconds <= 60;

  return (
    <div className="stack-md view-enter">
      {/* Sticky Exam Status Strip */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div className="exam-topbar">
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.02rem' }}>
              {examLabel}
            </div>
            <div className="text-muted" style={{ fontSize: '0.82rem' }}>
              أجبت: {toArabicDigits(answeredCount)} من {toArabicDigits(examQuestions.length)} • معلّمة للمراجعة:{' '}
              {toArabicDigits(flaggedCount)}
            </div>
          </div>

          <div className="row-wrap" style={{ gap: 8 }}>
            <div className={`timer-pill tabular ${isUrgent ? 'urgent' : ''}`} role="timer" aria-live="off">
              <Timer size={18} />
              <span>{formatTimerArabic(remainingSeconds)}</span>
            </div>
            <button
              id="finish-exam-btn"
              type="button"
              className="btn btn-orange btn-sm"
              onClick={() => finalizeExam(false)}
            >
              <CheckSquare size={16} />
              <span>إنهاء وتسليم</span>
            </button>
          </div>
        </div>

        {/* Question Palette Navigator */}
        <div className="palette-grid" aria-label="لوحة التنقل بين الأسئلة">
          {examQuestions.map((q, idx) => {
            const cls = [
              'palette-dot',
              answers[q.id] !== undefined ? 'answered' : '',
              flagged[q.id] ? 'flagged' : '',
              idx === currentIndex ? 'current' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={q.id}
                type="button"
                className={cls}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`الانتقال إلى السؤال ${toArabicDigits(idx + 1)}`}
              >
                {toArabicDigits(idx + 1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      {currentQ && (
        <article className="card card-elevated">
          <div className="question-meta-row">
            <div className="row-wrap" style={{ gap: 7 }}>
              <span className="chip chip-teal">
                السؤال {toArabicDigits(currentIndex + 1)} / {toArabicDigits(examQuestions.length)}
              </span>
              <span className="chip chip-gold">
                {SECTION_BY_ID[currentQ.sectionId]?.shortTitle || currentQ.sectionId}
              </span>
            </div>

            <button
              id="exam-flag-btn"
              type="button"
              className={`btn btn-sm ${flagged[currentQ.id] ? 'btn-orange' : 'btn-ghost'}`}
              onClick={() => setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
              aria-pressed={Boolean(flagged[currentQ.id])}
            >
              <Flag size={16} />
              <span>{flagged[currentQ.id] ? 'معلّم للمراجعة' : 'تعليم للمراجعة'}</span>
            </button>
          </div>

          <h2 className="question-prompt">{currentQ.text}</h2>

          {currentQ.comparison && (
            <div className="comparison-grid">
              <div className="comparison-box">
                <div className="comparison-box-label">القيمة الأولى</div>
                <div className="comparison-box-value">{currentQ.comparison.first}</div>
              </div>
              <div className="comparison-box">
                <div className="comparison-box-label">القيمة الثانية</div>
                <div className="comparison-box-value">{currentQ.comparison.second}</div>
              </div>
            </div>
          )}

          {currentQ.diagram && <DiagramRenderer diagram={currentQ.diagram} />}

          <div className="options-grid">
            {currentQ.options.map((opt, idx) => {
              const selected = answers[currentQ.id] === idx;
              return (
                <button
                  key={`${currentQ.id}-exam-opt-${idx}`}
                  type="button"
                  className={`option-btn ${selected ? 'selected' : ''}`}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                >
                  <span className="option-letter">{OPTION_LETTERS[idx]}</span>
                  <span style={{ flex: 1 }}>{opt}</span>
                </button>
              );
            })}
          </div>

          {isUrgent && (
            <div className="alert-banner alert-error" style={{ marginTop: 14 }}>
              <AlertCircle size={17} />
              <span>تبقّت أقل من دقيقة واحدة! سيتم تسليم الاختبار تلقائياً عند انتهاء المؤقت.</span>
            </div>
          )}

          <div className="row-between" style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
            >
              <ArrowRight size={17} />
              <span>السابق</span>
            </button>

            {currentIndex < examQuestions.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setCurrentIndex((i) => Math.min(examQuestions.length - 1, i + 1))}
              >
                <span>التالي</span>
                <ArrowLeft size={17} />
              </button>
            ) : (
              <button type="button" className="btn btn-orange btn-sm" onClick={() => finalizeExam(false)}>
                <CheckSquare size={17} />
                <span>تسليم وعرض النتيجة</span>
              </button>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
