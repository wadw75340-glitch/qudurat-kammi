import { useEffect } from 'react';
import { X, BookOpen, CheckCircle2 } from 'lucide-react';
import { TRAINING_GUIDE_MODULES } from '../data/guide';

export function GuideModal({ onClose, onStartTraining }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="guide-modal-title" onClick={onClose}>
      <div className="modal-panel modal-panel-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="row-wrap" style={{ gap: 10 }}>
            <div className="guide-icon-box" style={{ width: 42, height: 42 }}>
              <BookOpen size={21} />
            </div>
            <div>
              <h2 id="guide-modal-title" style={{ fontSize: '1.2rem', fontWeight: 900 }}>
                دليل التدريب الكمي
              </h2>
              <p className="text-muted">خلاصة القوانين الذهبية والمهارات السريعة — إعداد أ. أحمد العسيلي</p>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="إغلاق الدليل">
            <X size={20} />
          </button>
        </div>

        <div className="stack-md">
          {TRAINING_GUIDE_MODULES.map((mod) => (
            <section key={mod.id} className="card-soft">
              <div className="row-between" style={{ marginBottom: 8 }}>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 900 }}>{mod.title}</h3>
                <span className="chip chip-teal">{mod.badge}</span>
              </div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
                {mod.points.map((pt, i) => (
                  <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.9rem', color: 'var(--ink-700)' }}>
                    <CheckCircle2 size={16} color="#0d9488" style={{ flexShrink: 0, marginTop: 4 }} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="row-between" style={{ marginTop: 18 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            إغلاق
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              onClose();
              onStartTraining();
            }}
          >
            طبّق القوانين في التدريب الآن
          </button>
        </div>
      </div>
    </div>
  );
}
