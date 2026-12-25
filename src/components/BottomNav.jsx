import { Home, Compass, Trophy, Menu, UserRound, LogIn } from 'lucide-react';

export function BottomNav({ activeView, user, onNavigate, onAccountClick }) {
  const isLoggedInStudent = Boolean(user && !user.isGuest);

  return (
    <div className="bottom-nav-wrapper no-print">
      <nav className="bottom-nav" aria-label="التنقل الرئيسي">
        <button
          id="nav-home-btn"
          type="button"
          className={`nav-item ${activeView === 'home' ? 'active' : ''}`}
          onClick={() => onNavigate('home')}
          aria-current={activeView === 'home' ? 'page' : undefined}
        >
          <span className="nav-icon-wrap">
            <Home size={20} strokeWidth={2.3} />
          </span>
          <span>الرئيسية</span>
        </button>

        <button
          id="nav-explore-btn"
          type="button"
          className={`nav-item ${activeView === 'explore' || activeView === 'training' ? 'active' : ''}`}
          onClick={() => onNavigate('explore')}
          aria-current={activeView === 'explore' ? 'page' : undefined}
        >
          <span className="nav-icon-wrap">
            <Compass size={20} strokeWidth={2.3} />
          </span>
          <span>اكتشف</span>
        </button>

        <div className="nav-center-slot">
          <button
            id="nav-center-account-btn"
            type="button"
            className={`nav-center-fab ${isLoggedInStudent ? 'is-logged-in' : ''}`}
            onClick={onAccountClick}
            aria-label={isLoggedInStudent ? 'فتح حسابي' : 'تسجيل الدخول أو إنشاء حساب'}
          >
            {isLoggedInStudent ? <UserRound size={26} strokeWidth={2.4} /> : <LogIn size={25} strokeWidth={2.4} />}
          </button>
          <span className="nav-center-label">{user ? 'حسابي' : 'دخول'}</span>
        </div>

        <button
          id="nav-legends-btn"
          type="button"
          className={`nav-item ${activeView === 'legends' ? 'active' : ''}`}
          onClick={() => onNavigate('legends')}
          aria-current={activeView === 'legends' ? 'page' : undefined}
        >
          <span className="nav-icon-wrap">
            <Trophy size={20} strokeWidth={2.3} />
          </span>
          <span>الأساطير</span>
        </button>

        <button
          id="nav-more-btn"
          type="button"
          className={`nav-item ${activeView === 'more' || activeView === 'exam' ? 'active' : ''}`}
          onClick={() => onNavigate('more')}
          aria-current={activeView === 'more' ? 'page' : undefined}
        >
          <span className="nav-icon-wrap">
            <Menu size={20} strokeWidth={2.3} />
          </span>
          <span>المزيد</span>
        </button>
      </nav>
    </div>
  );
}
