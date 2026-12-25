import { useState, useRef, useEffect } from 'react';
import { X, Plus, Download, Upload, RotateCcw, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { SECTIONS, DIFFICULTIES, COMPARISON_OPTIONS, SECTION_BY_ID } from '../data/sections';
import { questionService } from '../services/questionService';
import { OPTION_LETTERS, toArabicDigits } from '../utils/arabic';

export function QuestionManagerModal({ questions, onQuestionsChange, onClose }) {
  const [tab, setTab] = useState('add'); // 'add' | 'list' | 'io'
  const [sectionId, setSectionId] = useState('arithmetic');
  const [difficulty, setDifficulty] = useState('متوسط');
  const [text, setText] = useState('');
  const [firstVal, setFirstVal] = useState('');
  const [secondVal, setSecondVal] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [shortcut, setShortcut] = useState('');
  const [feedback, setFeedback] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSectionChange = (nextSec) => {
    setSectionId(nextSec);
    if (nextSec === 'comparisons') {
      setOptions([...COMPARISON_OPTIONS]);
    } else if (options.join('|') === COMPARISON_OPTIONS.join('|')) {
      setOptions(['', '', '', '']);
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    setFeedback(null);
    const res = questionService.addQuestion({
      sectionId,
      difficulty,
      text,
      options,
      correctIndex,
      shortcut,
      comparison: sectionId === 'comparisons' ? { first: firstVal, second: secondVal } : undefined,
    });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onQuestionsChange(res.questions);
    setText('');
    setFirstVal('');
    setSecondVal('');
    setOptions(sectionId === 'comparisons' ? [...COMPARISON_OPTIONS] : ['', '', '', '']);
    setShortcut('');
    setCorrectIndex(0);
    setFeedback({ type: 'success', text: 'تمت إضافة السؤال إلى بنك التجميعات بنجاح!' });
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = questionService.importFromJsonText(String(reader.result || ''), 'merge');
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error });
      } else {
        onQuestionsChange(res.questions);
        setFeedback({
          type: 'success',
          text: `تم استيراد ${toArabicDigits(res.count)} سؤال جديد ودمجه مع البنك الحالي بنجاح!`,
        });
      }
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleReset = () => {
    const resetList = questionService.resetToSeed();
    onQuestionsChange(resetList);
    setFeedback({ type: 'success', text: 'تمت استعادة الأسئلة الأساسية الـ ٤٨ بنجاح.' });
  };

  const customQuestions = questions.filter((q) => q.isCustom);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="qm-title" onClick={onClose}>
      <div className="modal-panel modal-panel-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="qm-title" style={{ fontSize: '1.2rem', fontWeight: 900 }}>
              إدارة بنك الأسئلة والتجميعات
            </h2>
            <p className="text-muted">
              لوحة خاصة للمدرب أحمد العسيلي لتوسيع التجميعات محلياً (إجمالي البنك: {toArabicDigits(questions.length)})
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="إغلاق النافذة">
            <X size={20} />
          </button>
        </div>

        <div className="tab-switch" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
          <button
            type="button"
            className={`tab-switch-btn ${tab === 'add' ? 'active' : ''}`}
            onClick={() => {
              setTab('add');
              setFeedback(null);
            }}
          >
            إضافة سؤال
          </button>
          <button
            type="button"
            className={`tab-switch-btn ${tab === 'io' ? 'active' : ''}`}
            onClick={() => {
              setTab('io');
              setFeedback(null);
            }}
          >
            استيراد / تصدير
          </button>
          <button
            type="button"
            className={`tab-switch-btn ${tab === 'list' ? 'active' : ''}`}
            onClick={() => {
              setTab('list');
              setFeedback(null);
            }}
          >
            المضافة ({toArabicDigits(customQuestions.length)})
          </button>
        </div>

        {feedback && (
          <div
            className={`alert-banner ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
            style={{ marginBottom: 14 }}
            role="status"
          >
            {feedback.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
            <span>{feedback.text}</span>
          </div>
        )}

        {tab === 'add' && (
          <form className="form-stack" onSubmit={handleAdd}>
            <div className="form-row-2">
              <div className="form-field">
                <label className="form-label" htmlFor="qm-section">
                  القسم
                </label>
                <select
                  id="qm-section"
                  className="form-select"
                  value={sectionId}
                  onChange={(e) => handleSectionChange(e.target.value)}
                >
                  {SECTIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="qm-diff">
                  مستوى الصعوبة
                </label>
                <select
                  id="qm-diff"
                  className="form-select"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="qm-text">
                نص السؤال
              </label>
              <textarea
                id="qm-text"
                className="form-textarea"
                rows={2}
                placeholder="اكتب السؤال باستخدام الرموز العربية (س، ص، ق، نق) والأرقام العربية..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
              />
            </div>

            {sectionId === 'comparisons' && (
              <div className="form-row-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="qm-first">
                    القيمة الأولى
                  </label>
                  <input
                    id="qm-first"
                    className="form-input"
                    value={firstVal}
                    onChange={(e) => setFirstVal(e.target.value)}
                    placeholder="مثال: نصف العدد ٨٠"
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="qm-second">
                    القيمة الثانية
                  </label>
                  <input
                    id="qm-second"
                    className="form-input"
                    value={secondVal}
                    onChange={(e) => setSecondVal(e.target.value)}
                    placeholder="مثال: ٥ × ٨"
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-row-2">
              {options.map((opt, idx) => (
                <div key={idx} className="form-field">
                  <label className="form-label" htmlFor={`qm-opt-${idx}`}>
                    الخيار ({OPTION_LETTERS[idx]})
                  </label>
                  <input
                    id={`qm-opt-${idx}`}
                    className="form-input"
                    value={opt}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = e.target.value;
                      setOptions(next);
                    }}
                    required
                  />
                </div>
              ))}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="qm-correct">
                الإجابة الصحيحة
              </label>
              <select
                id="qm-correct"
                className="form-select"
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
              >
                {OPTION_LETTERS.map((ltr, idx) => (
                  <option key={ltr} value={idx}>
                    ({ltr}) {options[idx] ? `— ${options[idx]}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="qm-shortcut">
                شرح «الحل الذهني السريع»
              </label>
              <textarea
                id="qm-shortcut"
                className="form-textarea"
                rows={2}
                placeholder="اكتب خطوات الحل المختصرة لتظهر للطالب بعد الإجابة..."
                value={shortcut}
                onChange={(e) => setShortcut(e.target.value)}
              />
            </div>

            <button id="qm-save-btn" type="submit" className="btn btn-primary btn-block">
              <Plus size={18} />
              <span>حفظ السؤال في البنك</span>
            </button>
          </form>
        )}

        {tab === 'io' && (
          <div className="stack-md">
            <div className="card-soft stack-sm">
              <h3 style={{ fontSize: '1rem', fontWeight: 900 }}>تصدير بنك الأسئلة (JSON)</h3>
              <p className="text-muted">حمّل نسخة احتياطية كاملة من جميع الأسئلة لمشاركتها أو تعديلها.</p>
              <button
                id="qm-export-btn"
                type="button"
                className="btn btn-primary btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => questionService.exportAsJson()}
              >
                <Download size={16} />
                <span>تصدير JSON ({toArabicDigits(questions.length)} سؤال)</span>
              </button>
            </div>

            <div className="card-soft stack-sm">
              <h3 style={{ fontSize: '1rem', fontWeight: 900 }}>استيراد أسئلة من ملف JSON</h3>
              <p className="text-muted">
                يدعم مصفوفة أسئلة تحتوي على: <code>text</code>، <code>sectionId</code>، <code>difficulty</code>،{' '}
                <code>options</code> (٤ خيارات)، <code>correctIndex</code> (٠–٣)، <code>shortcut</code>.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleImportFile}
              />
              <button
                id="qm-import-btn"
                type="button"
                className="btn btn-orange btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} />
                <span>اختيار ملف JSON للدمج</span>
              </button>
            </div>

            <div className="card-soft stack-sm">
              <h3 style={{ fontSize: '1rem', fontWeight: 900 }}>استعادة الأسئلة الأساسية</h3>
              <p className="text-muted">إعادة البنك إلى الـ ٤٨ سؤالاً النموذجية الافتراضية.</p>
              <button
                id="qm-reset-btn"
                type="button"
                className="btn btn-danger btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                <span>استعادة البيانات الافتراضية</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'list' && (
          <div className="stack-sm">
            {customQuestions.length === 0 ? (
              <p className="text-muted text-center" style={{ padding: 20 }}>
                لم تقم بإضافة أسئلة مخصصة بعد. استخدم تبويب «إضافة سؤال» أو «استيراد JSON».
              </p>
            ) : (
              customQuestions.map((q) => (
                <div key={q.id} className="leader-row" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                      <span className="chip chip-teal">{SECTION_BY_ID[q.sectionId]?.shortTitle}</span>
                      <span className="chip chip-gold">{q.difficulty}</span>
                    </div>
                    <strong style={{ fontSize: '0.92rem' }}>{q.text}</strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      const updated = questionService.deleteQuestion(q.id);
                      onQuestionsChange(updated);
                      setFeedback({ type: 'success', text: 'تم حذف السؤال المخصص.' });
                    }}
                    aria-label="حذف السؤال"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
