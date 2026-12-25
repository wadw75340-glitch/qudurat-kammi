import { AlertTriangle, Bookmark, Sparkles, Timer, Play } from 'lucide-react';
import { DIFFICULTIES } from '../data/sections';
import { formatPercentArabic, toArabicDigits } from '../utils/arabic';
import { SectionIcon } from './BrandIcons';

export function ExploreView({
  questions,
  sectionStats,
  bookmarksCount,
  wrongIdsCount,
  onStartTraining,
  onOpenExam,
}) {
  const countBySection = {};
  questions.forEach((q) => {
    countBySection[q.sectionId] = (countBySection[q.sectionId] || 0) + 1;
  });

  const weakSectionsCount = sectionStats.filter((s) => s.isWeak).length;

  return (
    <div className="stack-lg view-enter">
      <div className="card card-elevated">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 900 }}>اكتشف أقسام القدرات الكمي</h1>
            <p className="text-muted">
              اختر قسماً محدداً، أو ابدأ تدريباً مركزاً على نقاط الضعف والأسئلة المحفوظة.
            </p>
          </div>
          <span className="chip chip-teal">إجمالي البنك: {toArabicDigits(questions.length)} سؤال</span>
        </div>

        {/* Smart Focus Quick Launchers */}
        <div className="action-duo">
          <button
            id="explore-weak-btn"
            type="button"
            className="btn btn-orange"
            onClick={() => onStartTraining({ mode: 'weak' })}
          >
            <AlertTriangle size={19} />
            <span>
              تدريب نقاط الضعف ({toArabicDigits(wrongIdsCount > 0 ? wrongIdsCount : weakSectionsCount)})
            </span>
          </button>

          <button
            id="explore-bookmarks-btn"
            type="button"
            className="btn btn-secondary"
            onClick={() => onStartTraining({ mode: 'bookmarks' })}
          >
            <Bookmark size={18} />
            <span>الأسئلة المحفوظة ({toArabicDigits(bookmarksCount)})</span>
          </button>
        </div>

        {/* Difficulty Quick Filter */}
        <div className="row-wrap" style={{ marginTop: 14 }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--ink-700)' }}>
            تصفية سريعة بالمستوى:
          </span>
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              type="button"
              className="filter-pill"
              onClick={() => onStartTraining({ sectionId: 'all', difficulty: diff })}
            >
              <Sparkles size={13} style={{ display: 'inline', marginLeft: 4 }} />
              {diff}
            </button>
          ))}
          <button
            type="button"
            className="filter-pill active"
            onClick={() => onStartTraining({ sectionId: 'all', difficulty: 'all' })}
          >
            كل المستويات
          </button>
        </div>
      </div>

      {/* 6 Section Cards */}
      <div className="sections-grid">
        {sectionStats.map((sec) => {
          const totalQ = countBySection[sec.id] || 0;
          return (
            <article key={sec.id} className="section-tile" style={{ justifyContent: 'space-between' }}>
              <div className="stack-sm">
                <div className="section-tile-top">
                  <div className="section-icon" style={{ background: sec.color }}>
                    <SectionIcon name={sec.icon} size={23} />
                  </div>
                  <div className="row-wrap" style={{ gap: 6 }}>
                    <span className="chip chip-gold">{toArabicDigits(totalQ)} أسئلة</span>
                    {sec.isWeak && <span className="chip chip-danger">يحتاج مراجعة</span>}
                  </div>
                </div>

                <div>
                  <h3>{sec.title}</h3>
                  <p>{sec.description}</p>
                </div>

                <div
                  style={{
                    background: 'var(--surface-soft)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 12,
                    padding: '9px 11px',
                    fontSize: '0.8rem',
                    color: 'var(--teal-800)',
                    fontWeight: 700,
                  }}
                >
                  💡 نصيحة سريعة: {sec.quickTip}
                </div>
              </div>

              <div className="stack-sm" style={{ marginTop: 6 }}>
                <div className="row-between" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                  <span className="text-muted">محلول: {toArabicDigits(sec.attempted)}</span>
                  <span style={{ color: 'var(--teal-700)' }}>
                    الدقة: {sec.attempted > 0 ? formatPercentArabic(sec.accuracy) : '—'}
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${sec.attempted > 0 ? sec.accuracy : 0}%` }} />
                </div>
                <button
                  id={`explore-train-${sec.id}`}
                  type="button"
                  className="btn btn-primary btn-sm btn-block"
                  onClick={() => onStartTraining({ sectionId: sec.id, difficulty: 'all' })}
                >
                  <Play size={15} />
                  <span>ابدأ التدريب</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* CTA to Mock Exam */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        <div>
          <h2 style={{ fontSize: '1.12rem', fontWeight: 900 }}>هل أنت مستعد لقياس مستواك بالزمن الفعلي؟</h2>
          <p className="text-muted">انتقل إلى الاختبار المحاكي مع مؤقت تنازلي ولوحة تنقل بين الأسئلة وتقرير مفصّل.</p>
        </div>
        <button type="button" className="btn btn-orange" onClick={onOpenExam}>
          <Timer size={19} />
          <span>الاختبار المحاكي</span>
        </button>
      </div>
    </div>
  );
}
