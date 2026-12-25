import { useState } from 'react';
import {
  Printer,
  Download,
  RotateCcw,
  Target,
  Clock,
  CheckCircle2,
  XCircle,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import { OPTION_LETTERS, formatPercentArabic, toArabicDigits, formatTimerArabic, formatDateArabic } from '../utils/arabic';
import { downloadExamCsvReport } from '../utils/scoring';
import { SECTION_BY_ID } from '../data/sections';

export function ExamResultsView({ attempt, questions, studentName, onRetake, onTrainSection }) {
  const [showReview, setShowReview] = useState(true);
  const questionById = Object.fromEntries((questions || []).map((q) => [q.id, q]));

  const encouragement =
    attempt.accuracy >= 85
      ? 'أداء أسطوري! مستواك يؤهلك لدرجة ممتازة جداً بإذن الله.'
      : attempt.accuracy >= 70
        ? 'نتيجة رائعة! ركّز على مراجعة الأقسام الأقل دقة لتصل إلى ٩٥٪+.'
        : 'بداية موفقة! راجع الحل الذهني السريع للأخطاء وأعد المحاولة بعد تدريب قصير.';

  return (
    <div className="stack-lg view-enter">
      {/* Print-Only Header */}
      <div className="print-only-header">
        <h1>تقرير نتيجة الاختبار المحاكي — القدرات الكمي</h1>
        <p>إعداد وتدريب: أحمد العسيلي - مدرب القدرات | 0552803890</p>
        <p>
          الطالب: {studentName || 'زائر'} • التاريخ: {formatDateArabic(attempt.completedAt)} • النسبة:{' '}
          {formatPercentArabic(attempt.accuracy)}
        </p>
      </div>

      {/* Hero Score Banner */}
      <section className="results-hero">
        <div className="score-ring">
          <span className="score-ring-value tabular">{formatPercentArabic(attempt.accuracy)}</span>
          <span className="score-ring-label">الدرجة</span>
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: 6 }}>{attempt.modeLabel}</h2>
        <p style={{ maxWidth: '50ch', margin: '0 auto 16px', opacity: 0.94, fontSize: '0.96rem' }}>
          {encouragement}
        </p>

        <div className="row-wrap" style={{ justifyContent: 'center', gap: 10 }}>
          <button
            id="print-report-btn"
            type="button"
            className="btn btn-gold btn-sm no-print"
            onClick={() => window.print()}
          >
            <Printer size={16} />
            <span>طباعة التقرير</span>
          </button>
          <button
            id="download-csv-btn"
            type="button"
            className="btn btn-secondary btn-sm no-print"
            onClick={() => downloadExamCsvReport(attempt, studentName)}
          >
            <Download size={16} />
            <span>تصدير CSV</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm no-print" onClick={onRetake}>
            <RotateCcw size={16} />
            <span>اختبار جديد</span>
          </button>
        </div>
      </section>

      {/* Summary KPI Grid */}
      <div className="progress-summary-grid">
        <div className="mini-stat-card">
          <span className="mini-stat-label">إجابات صحيحة</span>
          <span className="mini-stat-value" style={{ color: '#047857' }}>
            {toArabicDigits(attempt.correct)} من {toArabicDigits(attempt.total)}
          </span>
        </div>
        <div className="mini-stat-card">
          <span className="mini-stat-label">إجابات خاطئة</span>
          <span className="mini-stat-value" style={{ color: '#b91c1c' }}>
            {toArabicDigits(attempt.wrong)}
          </span>
        </div>
        <div className="mini-stat-card">
          <span className="mini-stat-label">الزمن المستغرق</span>
          <span className="mini-stat-value tabular">{formatTimerArabic(attempt.durationSeconds)}</span>
        </div>
        <div className="mini-stat-card">
          <span className="mini-stat-label">متوسط الزمن / سؤال</span>
          <span className="mini-stat-value tabular">{toArabicDigits(attempt.avgSecondsPerQuestion)} ث</span>
        </div>
      </div>

      {/* Section Accuracy Breakdown */}
      <section className="card">
        <h3 style={{ fontSize: '1.14rem', fontWeight: 900, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Target size={20} color="#0d9488" />
          تحليل الأداء حسب القسم
        </h3>
        <div className="stack-sm">
          {attempt.sectionBreakdown.map((sec) => (
            <div key={sec.sectionId} className="card-soft" style={{ padding: '12px 14px' }}>
              <div className="row-between" style={{ marginBottom: 7 }}>
                <div className="row-wrap" style={{ gap: 8 }}>
                  <strong>{sec.title}</strong>
                  <span className="text-muted">
                    ({toArabicDigits(sec.correct)}/{toArabicDigits(sec.total)})
                  </span>
                  {sec.accuracy < 75 && (
                    <span className="chip chip-danger">
                      <AlertTriangle size={12} /> يُنصح بالمراجعة
                    </span>
                  )}
                </div>
                <div className="row-wrap" style={{ gap: 8 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, color: sec.accuracy < 75 ? '#b91c1c' : '#0f766e' }}>
                    {formatPercentArabic(sec.accuracy)}
                  </span>
                  {sec.accuracy < 75 && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm no-print"
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      onClick={() => onTrainSection(sec.sectionId)}
                    >
                      تدرّب عليه
                    </button>
                  )}
                </div>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${sec.accuracy}%`,
                    background:
                      sec.accuracy < 60
                        ? 'linear-gradient(90deg, #f87171, #dc2626)'
                        : sec.accuracy < 80
                          ? 'linear-gradient(90deg, #fbbf24, #d97706)'
                          : 'linear-gradient(90deg, #2dd4bf, #0f766e)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full Answer Review */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: '1.12rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={19} color="#f97316" />
            مراجعة الإجابات والحل الذهني السريع
          </h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm no-print"
            onClick={() => setShowReview((v) => !v)}
          >
            {showReview ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
          </button>
        </div>

        {showReview && (
          <div className="stack-sm">
            {attempt.details.map((d, idx) => {
              const q = questionById[d.questionId];
              if (!q) return null;
              return (
                <div
                  key={`${attempt.id}-rev-${d.questionId}`}
                  style={{
                    border: `1.5px solid ${d.isCorrect ? '#6ee7b7' : '#fca5a5'}`,
                    background: d.isCorrect ? '#f0fdf4' : '#fef2f2',
                    borderRadius: 14,
                    padding: 14,
                  }}
                >
                  <div className="row-between" style={{ marginBottom: 6 }}>
                    <div className="row-wrap" style={{ gap: 7 }}>
                      {d.isCorrect ? (
                        <CheckCircle2 size={18} color="#047857" />
                      ) : (
                        <XCircle size={18} color="#b91c1c" />
                      )}
                      <strong>سؤال {toArabicDigits(idx + 1)}</strong>
                      <span className="chip chip-teal">
                        {SECTION_BY_ID[q.sectionId]?.shortTitle}
                      </span>
                    </div>
                    <span className={`chip ${d.isCorrect ? 'chip-success' : 'chip-danger'}`}>
                      {d.isCorrect ? 'صحيحة' : d.isAnswered ? 'خاطئة' : 'غير مجابة'}
                    </span>
                  </div>

                  <p style={{ fontWeight: 800, marginBottom: 6 }}>{q.text}</p>
                  {q.comparison && (
                    <div className="comparison-grid" style={{ marginBottom: 8 }}>
                      <div className="comparison-box" style={{ padding: '8px 10px' }}>
                        <div className="comparison-box-label" style={{ fontSize: '0.74rem' }}>القيمة الأولى</div>
                        <div className="comparison-box-value" style={{ fontSize: '0.96rem' }}>{q.comparison.first}</div>
                      </div>
                      <div className="comparison-box" style={{ padding: '8px 10px' }}>
                        <div className="comparison-box-label" style={{ fontSize: '0.74rem' }}>القيمة الثانية</div>
                        <div className="comparison-box-value" style={{ fontSize: '0.96rem' }}>{q.comparison.second}</div>
                      </div>
                    </div>
                  )}
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-700)', marginBottom: 6 }}>
                    إجابتك:{' '}
                    <strong>
                      {d.isAnswered ? `(${OPTION_LETTERS[d.chosenIndex]}) ${q.options[d.chosenIndex]}` : 'لم تُجب'}
                    </strong>{' '}
                    | الإجابة الصحيحة:{' '}
                    <strong style={{ color: '#047857' }}>
                      ({OPTION_LETTERS[q.correctIndex]}) {q.options[q.correctIndex]}
                    </strong>
                  </p>
                  <div style={{ fontSize: '0.85rem', color: 'var(--teal-800)', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                    <Zap size={15} style={{ flexShrink: 0, marginTop: 3 }} color="#ea580c" />
                    <span>{q.shortcut}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
