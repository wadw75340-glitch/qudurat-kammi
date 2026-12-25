import {
  Timer,
  BookOpen,
  Database,
  Bookmark,
  AlertTriangle,
  MessageCircle,
  Phone,
  ChevronLeft,
  UserRound,
} from 'lucide-react';
import { toArabicDigits } from '../utils/arabic';

export function MoreView({
  questionsCount,
  bookmarksCount,
  wrongCount,
  onOpenExam,
  onOpenGuide,
  onOpenQuestionManager,
  onOpenBookmarks,
  onOpenWeakAreas,
  onOpenAccount,
}) {
  const items = [
    {
      id: 'more-exam',
      title: 'الاختبار المحاكي بمؤقت تنازلي',
      subtitle: 'نماذج سريع / نصف اختبار / شامل مع تقرير أداء كامل',
      icon: Timer,
      bg: '#ffedd5',
      color: '#ea580c',
      onClick: onOpenExam,
    },
    {
      id: 'more-guide',
      title: 'دليل التدريب الكمي والقوانين الذهبية',
      subtitle: 'ملخصات الحساب والجبر والهندسة (نق) واستراتيجيات الـ ٦٠ ثانية',
      icon: BookOpen,
      bg: '#fef9c3',
      color: '#b45309',
      onClick: onOpenGuide,
    },
    {
      id: 'more-manager',
      title: 'إدارة بنك الأسئلة والتجميعات',
      subtitle: `إضافة سؤال جديد، استيراد وتصدير JSON (متاح: ${toArabicDigits(questionsCount)} سؤالاً)`,
      icon: Database,
      bg: '#ccfbf1',
      color: '#0f766e',
      onClick: onOpenQuestionManager,
    },
    {
      id: 'more-bookmarks',
      title: 'الأسئلة المحفوظة للمراجعة',
      subtitle: `لديك ${toArabicDigits(bookmarksCount)} سؤالاً محفوظاً في مفضلتك`,
      icon: Bookmark,
      bg: '#e0f2fe',
      color: '#0369a1',
      onClick: onOpenBookmarks,
    },
    {
      id: 'more-weak',
      title: 'مراجعة الأخطاء ونقاط الضعف',
      subtitle: `ركز على الأسئلة التي تحتاج تثبيتاً (${toArabicDigits(wrongCount)})`,
      icon: AlertTriangle,
      bg: '#fee2e2',
      color: '#b91c1c',
      onClick: onOpenWeakAreas,
    },
    {
      id: 'more-account',
      title: 'حسابي وسجل الإنجازات',
      subtitle: 'عرض التقدم الشخصي والأوسمة وسجل الاختبارات السابقة',
      icon: UserRound,
      bg: '#ede9fe',
      color: '#6d28d9',
      onClick: onOpenAccount,
    },
  ];

  return (
    <div className="stack-lg view-enter">
      <div className="card card-elevated">
        <h1 style={{ fontSize: '1.45rem', fontWeight: 900, marginBottom: 4 }}>المزيد والأدوات التعليمية</h1>
        <p className="text-muted">جميع أدوات التدريب وإدارة التجميعات والتواصل المباشر مع المدرب في مكان واحد.</p>
      </div>

      <div className="menu-list">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              id={item.id}
              type="button"
              className="menu-item-btn"
              onClick={item.onClick}
            >
              <div className="row-wrap" style={{ gap: 12 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    background: item.bg,
                    color: item.color,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={21} strokeWidth={2.3} />
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.98rem' }}>
                    {item.title}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {item.subtitle}
                  </div>
                </div>
              </div>
              <ChevronLeft size={20} color="#64748b" />
            </button>
          );
        })}
      </div>

      {/* Contact Coach Card */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)', borderColor: '#5eead4' }}>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 900, marginBottom: 4 }}>
          التواصل مع المدرب أحمد العسيلي
        </h2>
        <p className="text-muted" style={{ marginBottom: 12 }}>
          للاستفسارات التدريبية، الدورات المكثفة، وتحديثات تجميعات القدرات الكمي | جوال: 0552803890
        </p>
        <div className="row-wrap">
          <a
            href="https://wa.me/966552803890"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
            style={{ background: '#16a34a', boxShadow: '0 3px 0 #15803d' }}
          >
            <MessageCircle size={17} />
            <span>محادثة واتساب مباشرة</span>
          </a>
          <a href="tel:0552803890" className="btn btn-secondary btn-sm">
            <Phone size={16} />
            <span>اتصال: 0552803890</span>
          </a>
        </div>
      </div>
    </div>
  );
}
