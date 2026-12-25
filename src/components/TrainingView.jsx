import { useState, useMemo, useEffect } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Zap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { SECTIONS, SECTION_BY_ID, DIFFICULTIES } from '../data/sections';
import { OPTION_LETTERS, toArabicDigits, formatPercentArabic } from '../utils/arabic';
import { DiagramRenderer } from './DiagramRenderer';

export function TrainingView({
  questions,
  initialFilter,
  progress,
  onRecordAnswer,
  onToggleBookmark,
  onBack,
  isGuestQuickDrill = false,
}) {
  const [sectionId, setSectionId] = useState(initialFilter?.sectionId || 'all');
  const [difficulty, setDifficulty] = useState(initialFilter?.difficulty || 'all');
  const [mode, setMode] = useState(initialFilter?.mode || 'all'); // 'all' | 'weak' | 'bookmarks'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMap, setSelectedMap] = useState({});
  const [sessionStats, setSessionStats] = useState({ attempted: 0, correct: 0 });

  const filteredQuestions = useMemo(() => {
    let list = [...questions];

    if (mode === 'bookmarks') {
      const bmSet = new Set(progress.bookmarks || []);
      list = list.filter((q) => bmSet.has(q.id));
    } else if (mode === 'weak') {
      const wrongSet = new Set(progress.wrongIds || []);
      const weakSectionIds = new Set(
        SECTIONS.filter((s) => {
          const st = progress.sectionStats?.[s.id];
          return st && st.attempted >= 2 && st.correct / st.attempted < 0.7;
        }).map((s) => s.id)
      );
      if (wrongSet.size > 0 || weakSectionIds.size > 0) {
        list = list.filter((q) => wrongSet.has(q.id) || weakSectionIds.has(q.sectionId));
      } else {
        // Fallback: surface harder mixed questions to challenge the student
        list = list.filter((q) => q.difficulty !== 'سهل');
      }
    }

    if (sectionId !== 'all') {
      list = list.filter((q) => q.sectionId === sectionId);
    }
    if (difficulty !== 'all') {
      list = list.filter((q) => q.difficulty === difficulty);
    }

    if (isGuestQuickDrill && mode === 'all' && sectionId === 'all' && difficulty === 'all') {
      return list.slice(0, 6);
    }

    return list;
  }, [questions, mode, sectionId, difficulty, progress.bookmarks, progress.wrongIds, progress.sectionStats, isGuestQuickDrill]);

  const safeIndex = Math.min(currentIndex, Math.max(filteredQuestions.length - 1, 0));
  const currentQuestion = filteredQuestions[safeIndex];
  const chosenOption = currentQuestion ? selectedMap[currentQuestion.id] : undefined;
  const isAnswered = chosenOption !== undefined;
  const isBookmarked = currentQuestion ? (progress.bookmarks || []).includes(currentQuestion.id) : false;

  const handleSelectOption = (idx) => {
    if (!currentQuestion || isAnswered) return;
    setSelectedMap((prev) => ({ ...prev, [currentQuestion.id]: idx }));
    const isCorrect = idx === Number(currentQuestion.correctIndex);
    setSessionStats((prev) => ({
      attempted: prev.attempted + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
    }));
    onRecordAnswer(currentQuestion, isCorrect);
  };

  const handlePrev = () => {
    if (safeIndex > 0) setCurrentIndex(safeIndex - 1);
  };

  const handleNext = () => {
    if (safeIndex < filteredQuestions.length - 1) setCurrentIndex(safeIndex + 1);
  };

  const handleResetFilters = () => {
    setMode('all');
    setSectionId('all');
    setDifficulty('all');
    setCurrentIndex(0);
  };

  // Keyboard shortcuts: 1-4 answer, ArrowRight prev, ArrowLeft next
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!currentQuestion) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.key >= '1' && e.key <= '4' && !isAnswered) {
        handleSelectOption(Number(e.key) - 1);
      } else if (e.key === 'ArrowLeft') {
        handleNext();
      } else if (e.key === 'ArrowRight') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const sessionAccuracy =
    sessionStats.attempted > 0 ? Math.round((sessionStats.correct / sessionStats.attempted) * 100) : 0;

  return (
    <div className="stack-md view-enter">
      {/* Header & Session Controls */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
            <ArrowRight size={16} />
            <span>العودة</span>
          </button>

          <div className="row-wrap" style={{ gap: 8 }}>
            {isGuestQuickDrill && (
              <span className="chip chip-orange">
                <Sparkles size={13} /> تدريب تجريبي سريع للزائر
              </span>
            )}
            <span className="chip chip-teal">
              الجلسة: {toArabicDigits(sessionStats.correct)}/{toArabicDigits(sessionStats.attempted)} (
              {formatPercentArabic(sessionAccuracy)})
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="stack-sm">
          <div className="filter-bar" role="group" aria-label="تصفية حسب القسم">
            <button
              type="button"
              className={`filter-pill ${mode === 'all' && sectionId === 'all' ? 'active' : ''}`}
              onClick={() => {
                setMode('all');
                setSectionId('all');
                setCurrentIndex(0);
              }}
            >
              كل الأقسام
            </button>
            <button
              type="button"
              className={`filter-pill ${mode === 'weak' ? 'active' : ''}`}
              onClick={() => {
                setMode('weak');
                setSectionId('all');
                setCurrentIndex(0);
              }}
            >
              نقاط الضعف
            </button>
            <button
              type="button"
              className={`filter-pill ${mode === 'bookmarks' ? 'active' : ''}`}
              onClick={() => {
                setMode('bookmarks');
                setSectionId('all');
                setCurrentIndex(0);
              }}
            >
              المحفوظة ({toArabicDigits(progress.bookmarks?.length || 0)})
            </button>
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`filter-pill ${mode === 'all' && sectionId === s.id ? 'active' : ''}`}
                onClick={() => {
                  setMode('all');
                  setSectionId(s.id);
                  setCurrentIndex(0);
                }}
              >
                {s.shortTitle}
              </button>
            ))}
          </div>

          <div className="filter-bar" role="group" aria-label="تصفية حسب المستوى">
            <span className="text-muted" style={{ fontWeight: 700, fontSize: '0.8rem' }}>
              المستوى:
            </span>
            <button
              type="button"
              className={`filter-pill ${difficulty === 'all' ? 'active' : ''}`}
              style={{ padding: '4px 12px', fontSize: '0.8rem' }}
              onClick={() => {
                setDifficulty('all');
                setCurrentIndex(0);
              }}
            >
              الكل
            </button>
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                className={`filter-pill ${difficulty === diff ? 'active' : ''}`}
                style={{ padding: '4px 12px', fontSize: '0.8rem' }}
                onClick={() => {
                  setDifficulty(diff);
                  setCurrentIndex(0);
                }}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Question Card or Empty State */}
      {!currentQuestion ? (
        <div className="card empty-state">
          <h2 style={{ fontSize: '1.18rem', fontWeight: 900 }}>لا توجد أسئلة مطابقة للتصفية الحالية</h2>
          <p className="text-muted">
            {mode === 'bookmarks'
              ? 'لم تقم بحفظ أي سؤال بعد. اضغط على أيقونة الحفظ أثناء التدريب لتجد أسئلتك الصعبة هنا.'
              : 'جرّب تغيير القسم أو مستوى الصعوبة لعرض جميع الأسئلة المتاحة.'}
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleResetFilters}>
            <RotateCcw size={16} />
            <span>عرض جميع الأسئلة</span>
          </button>
        </div>
      ) : (
        <article className="card card-elevated" aria-live="polite">
          <div className="question-meta-row">
            <div className="row-wrap" style={{ gap: 7 }}>
              <span className="chip chip-teal">
                سؤال {toArabicDigits(safeIndex + 1)} من {toArabicDigits(filteredQuestions.length)}
              </span>
              <span className="chip chip-gold">
                {SECTION_BY_ID[currentQuestion.sectionId]?.title || currentQuestion.sectionId}
              </span>
              <span
                className={`chip ${
                  currentQuestion.difficulty === 'متقدم'
                    ? 'chip-danger'
                    : currentQuestion.difficulty === 'متوسط'
                      ? 'chip-orange'
                      : 'chip-success'
                }`}
              >
                {currentQuestion.difficulty}
              </span>
            </div>

            <button
              id="training-bookmark-btn"
              type="button"
              className={`btn btn-sm ${isBookmarked ? 'btn-gold' : 'btn-ghost'}`}
              onClick={() => onToggleBookmark(currentQuestion.id)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'إزالة السؤال من المفضلة' : 'حفظ السؤال للمراجعة'}
            >
              {isBookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
              <span>{isBookmarked ? 'محفوظ' : 'حفظ'}</span>
            </button>
          </div>

          <div className="progress-track" style={{ marginBottom: 16 }}>
            <div
              className="progress-fill"
              style={{ width: `${((safeIndex + 1) / filteredQuestions.length) * 100}%` }}
            />
          </div>

          <h2 className="question-prompt">{currentQuestion.text}</h2>

          {currentQuestion.comparison && (
            <div className="comparison-grid">
              <div className="comparison-box">
                <div className="comparison-box-label">القيمة الأولى</div>
                <div className="comparison-box-value">{currentQuestion.comparison.first}</div>
              </div>
              <div className="comparison-box">
                <div className="comparison-box-label">القيمة الثانية</div>
                <div className="comparison-box-value">{currentQuestion.comparison.second}</div>
              </div>
            </div>
          )}

          {currentQuestion.diagram && <DiagramRenderer diagram={currentQuestion.diagram} />}

          <div className="options-grid" role="group" aria-label="خيارات الإجابة">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = chosenOption === idx;
              const isCorrectChoice = idx === Number(currentQuestion.correctIndex);
              let stateClass = '';
              if (isAnswered) {
                if (isCorrectChoice) stateClass = 'correct';
                else if (isSelected) stateClass = 'wrong';
              }
              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  id={`training-opt-${idx}`}
                  type="button"
                  className={`option-btn ${stateClass}`}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                >
                  <span className="option-letter">{OPTION_LETTERS[idx]}</span>
                  <span style={{ flex: 1 }}>{opt}</span>
                  {isAnswered && isCorrectChoice && <CheckCircle2 size={20} color="#047857" />}
                  {isAnswered && isSelected && !isCorrectChoice && <XCircle size={20} color="#b91c1c" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="shortcut-box" role="status">
              <div className="shortcut-title">
                <Zap size={18} color="#ea580c" />
                <span>
                  {chosenOption === Number(currentQuestion.correctIndex)
                    ? 'إجابة صحيحة يا بطل! — الحل الذهني السريع:'
                    : `الإجابة الصحيحة هي (${OPTION_LETTERS[currentQuestion.correctIndex]}) — الحل الذهني السريع:`}
                </span>
              </div>
              <p className="shortcut-body">{currentQuestion.shortcut}</p>
            </div>
          )}

          <div className="row-between" style={{ marginTop: 18 }}>
            <button
              id="training-prev-btn"
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handlePrev}
              disabled={safeIndex === 0}
            >
              <ArrowRight size={17} />
              <span>السؤال السابق</span>
            </button>

            <span className="text-muted" style={{ fontSize: '0.78rem' }}>
              اختصار لوحة المفاتيح: الأرقام {toArabicDigits(1)}–{toArabicDigits(4)} للاختيار والأسهم للتنقل
            </span>

            <button
              id="training-next-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleNext}
              disabled={safeIndex >= filteredQuestions.length - 1}
            >
              <span>السؤال التالي</span>
              <ArrowLeft size={17} />
            </button>
          </div>
        </article>
      )}
    </div>
  );
}
