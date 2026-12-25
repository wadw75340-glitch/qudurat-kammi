import { Phone, MessageCircle } from 'lucide-react';

export function TopAttributionBar() {
  return (
    <div className="top-attribution-bar" role="banner" aria-label="بطاقة المصمم والمدرب">
      <div className="top-attribution-inner">
        <span className="attribution-text">
          <span className="attribution-dot" aria-hidden="true" />
          <span>هذا التصميم بواسطة أحمد العسيلي - مدرب القدرات | جوال: 0552803890</span>
        </span>
        <div className="attribution-actions">
          <a
            id="top-whatsapp-link"
            href="https://wa.me/966552803890"
            target="_blank"
            rel="noopener noreferrer"
            className="attr-chip attr-chip-whatsapp"
            aria-label="تواصل عبر واتساب مع أحمد العسيلي"
          >
            <MessageCircle size={14} strokeWidth={2.4} />
            <span>واتساب</span>
          </a>
          <a
            id="top-call-link"
            href="tel:0552803890"
            className="attr-chip attr-chip-call"
            aria-label="اتصال مباشر بالرقم 0552803890"
          >
            <Phone size={13} strokeWidth={2.4} />
            <span>اتصال</span>
          </a>
        </div>
      </div>
    </div>
  );
}
