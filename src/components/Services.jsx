import React, { useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../utils/supabase';
import './Services.css';

const DEFAULT_COLORS = [
  '#FF5722',
  '#EA580C',
  '#0284C7',
  '#6366F1',
  '#D97706',
  '#06B6D4',
  '#1E3A8A',
  '#10B981',
  '#2563EB',
  '#14B8A6',
  '#F59E0B',
  '#8B5CF6',
];

const DEFAULT_ICONS = ['🧹', '👩‍🍳', '👶', '👵', '🏠', '⏱️', '🛌', '✨', '🛠️', '❄️', '⚡', '🔧'];

function formatPrice(service, language) {
  if (service.starting_price == null) {
    return language === 'hi' ? 'कस्टम दरें' : 'Custom Pricing';
  }
  const currency = service.currency_symbol || '₹';
  const formattedAmount = Number(service.starting_price).toLocaleString('en-IN');
  const period = service.billing_period ? `/${service.billing_period.replace(/^\//, '')}` : '';
  return language === 'hi'
    ? `${currency}${formattedAmount}${period} से शुरू`
    : `Starts ${currency}${formattedAmount}${period}`;
}

function Services({ onSelectCategory }) {
  const { language, t } = useLanguage();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchServices() {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (!isMounted) return;

      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      setServices(data || []);
      setLoading(false);
    }

    fetchServices();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="services-section-grid" id="services">
      <div className="services-container-wrap">
        {/* Section Header */}
        <div className="services-header-center">
          <span className="section-pill-tag">
            {t('Verified Doorstep Services', 'सत्यापित घरेलू सेवाएं')}
          </span>
          <h2 className="services-heading-title">
            {language === 'hi' ? (
              <>हमारी सभी सेवाएं <span className="hindi-title-bracket">(Delhi-NCR)</span></>
            ) : (
              <>Our Verified Services <span className="hindi-title-bracket">(Delhi-NCR)</span></>
            )}
          </h2>
          <p className="services-heading-desc">
            {t(
              'Book verified house maids, cooks, nannies, elderly care, and maintenance technicians with police verification and quality assurance.',
              'विश्वसनीय घरेलू सहायिका, रसोइया, नैनी, बुजुर्ग देखभाल और घर की मरम्मत के लिए सत्यापित विशेषज्ञों को आसानी से बुक करें।'
            )}
          </p>
        </div>

        {/* Loading / Error / Empty States */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
            {t('Loading services...', 'सेवाएं लोड हो रही हैं...')}
          </div>
        )}

        {!loading && error && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#dc2626' }}>
            {t('Failed to load services: ', 'सेवाएं लोड करने में त्रुटि: ')}
            {error}
          </div>
        )}

        {!loading && !error && services.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
            {t('No active services found.', 'कोई सक्रिय सेवा उपलब्ध नहीं है।')}
          </div>
        )}

        {/* Categories Grid */}
        {!loading && !error && services.length > 0 && (
          <div className="category-cards-grid">
            {services.map((svc, idx) => {
              const title = svc.title || '';
              const desc = svc.description || '';
              const features = Array.isArray(svc.features) ? svc.features : [];
              const price = formatPrice(svc, language);
              const icon = svc.icon || DEFAULT_ICONS[idx % DEFAULT_ICONS.length];
              const color = svc.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];
              const badge = svc.badge || (idx === 0 ? t('Popular', 'लोकप्रिय') : null);

              return (
                <div
                  key={svc.id}
                  className={`cat-card ${idx === 0 ? 'cat-featured' : ''}`}
                >
                  <div className="cat-card-top">
                    <div
                      className="cat-icon-container"
                      style={{ backgroundColor: color }}
                    >
                      <span className="cat-emoji-symbol">{icon}</span>
                    </div>
                    {badge && <span className="cat-pill-badge">{badge}</span>}
                  </div>

                  <div className="cat-name-block">
                    <h3 className="cat-name-en">{title}</h3>
                  </div>

                  <p className="cat-desc-text">{desc}</p>

                  <div className="cat-features-mini-list">
                    {features.map((feat, i) => (
                      <div key={i} className="feat-chip">
                        <Check size={12} color="#10b981" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="cat-card-footer">
                    <span className="cat-price-tag">{price}</span>
                    <a
                      href="#contact"
                      className="cat-book-btn"
                      onClick={() => onSelectCategory && onSelectCategory(title)}
                    >
                      <span>{t('Book Now', 'अभी बुक करें')}</span>
                      <ArrowRight size={13} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default Services;
