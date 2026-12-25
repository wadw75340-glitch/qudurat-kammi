import { Trophy, Sparkles, Lock, CheckCircle2 } from 'lucide-react';
import { computeBadges } from '../utils/scoring';
import { toArabicDigits, formatCountArabic } from '../utils/arabic';
import { SectionIcon } from './BrandIcons';

const SAMPLE_PEERS = [
  { id: 'peer-1', name: 'سعود القحطاني', grade: 'ثالث ثانوي', points: 480 },
  { id: 'peer-2', name: 'لين الحربي', grade: 'ثالث ثانوي', points: 420 },
  { id: 'peer-3', name: 'عمر الزهراني', grade: 'ثاني ثانوي', points: 340 },
  { id: 'peer-4', name: 'نورة الدوسري', grade: 'خريجة', points: 260 },
  { id: 'peer-5', name: 'يزيد الشمري', grade: 'أول ثانوي', points: 140 },
];

export function LegendsView({ user, progress, onStartTraining }) {
  const badges = computeBadges(progress);
  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const myPoints = progress.points || 0;

  const leaderboard = [
    ...SAMPLE_PEERS,
    {
      id: 'me',
      name: user?.name || 'أنت (زائر)',
      grade: user?.grade || 'ضيف',
      points: myPoints,
      isMe: true,
    },
  ].sort((a, b) => b.points - a.points);

  const myRank = leaderboard.findIndex((item) => item.isMe) + 1;

  return (
    <div className="stack-lg view-enter">
      <section className="card card-elevated" style={{ background: 'linear-gradient(135deg, #fffdf4 0%, #fef9c3 55%, #ecfdf5 100%)', borderColor: '#fde047' }}>
        <div className="row-between">
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 9 }}>
              <Trophy size={26} color="#ca8a04" />
              قاعة الأساطير والأوسمة
            </h1>
            <p className="text-muted" style={{ color: '#713f12' }}>
              اجمع النقاط مع كل إجابة صحيحة واختبار محاكي لفتح الأوسمة الذهبية والصعود في الترتيب!
            </p>
          </div>
          <div className="chip chip-gold" style={{ fontSize: '0.9rem', padding: '7px 14px' }}>
            ترتيبك: {toArabicDigits(myRank)} | نقاطك: {formatCountArabic(myPoints)}
          </div>
        </div>
      </section>

      {/* Badges Grid */}
      <section className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>
            أوسمة الإنجاز ({toArabicDigits(unlockedCount)} / {toArabicDigits(badges.length)})
          </h2>
          <button type="button" className="btn btn-primary btn-sm" onClick={onStartTraining}>
            <Sparkles size={16} />
            <span>اكسب نقاطاً الآن</span>
          </button>
        </div>

        <div className="badges-grid">
          {badges.map((badge) => (
            <div key={badge.id} className={`badge-card ${badge.unlocked ? 'unlocked' : 'locked'}`}>
              <div className="badge-icon-circle" style={{ background: badge.color }}>
                <SectionIcon name={badge.icon} size={23} />
              </div>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.92rem' }}>{badge.title}</strong>
              <p className="text-muted" style={{ fontSize: '0.76rem', lineHeight: 1.45 }}>
                {badge.description}
              </p>
              <span className={`chip ${badge.unlocked ? 'chip-success' : 'chip-teal'}`} style={{ marginTop: 'auto' }}>
                {badge.unlocked ? (
                  <>
                    <CheckCircle2 size={12} /> مكتسب
                  </>
                ) : (
                  <>
                    <Lock size={11} /> {badge.progressLabel}
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Leaderboard */}
      <section className="card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 900, marginBottom: 4 }}>لوحة الشرف التحفيزية</h2>
        <p className="text-muted" style={{ marginBottom: 12, fontSize: '0.8rem' }}>
          قائمة محاكية تحفيزية تقارن نقاطك المحلية بأبطال متميزين في التدريب.
        </p>
        <div className="stack-sm">
          {leaderboard.map((row, idx) => (
            <div key={row.id} className={`leader-row ${row.isMe ? 'is-me' : ''}`}>
              <div className="row-wrap" style={{ gap: 10 }}>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 900,
                    fontSize: '0.9rem',
                    background:
                      idx === 0 ? '#eab308' : idx === 1 ? '#94a3b8' : idx === 2 ? '#f97316' : 'var(--surface-muted)',
                    color: idx < 3 ? '#ffffff' : 'var(--ink-700)',
                  }}
                >
                  {toArabicDigits(idx + 1)}
                </span>
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>
                    {row.name} {row.isMe ? '⭐' : ''}
                  </strong>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    {row.grade}
                  </div>
                </div>
              </div>
              <span className="chip chip-teal" style={{ fontSize: '0.84rem' }}>
                {formatCountArabic(row.points)} نقطة
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
