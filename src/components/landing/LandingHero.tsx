import { Link } from 'react-router-dom'
import { useTranslation } from '../../context/LanguageContext'
import { DIVISION_SHAPES } from './divisionShapes'

export function LandingHero() {
  const { t } = useTranslation()

  // "5 Divisions · 218 Field Polygons" -> headline figure and supporting line
  const [divisionCount, plotCount] = t('landing.about.badgeSubtitle').split('·').map((part) => part.trim())

  return (
    <section className="hero-section">
      <div className="hero-cover">
        <img
          src="/images/hero_right.jpg"
          alt={t('landing.hero.mountainSlopesAlt')}
          className="hero-cover__img"
          fetchPriority="high"
        />

        <div className="hero-container hero-cover__content">
          <h1 className="hero-title">{t('landing.hero.title')}</h1>

          <div className="hero-lede">
            <p className="hero-subtitle">{t('landing.hero.subtitle')}</p>
            <div className="hero-actions">
              <Link to="/map" className="btn hero-btn hero-btn--primary">
                <span>{t('landing.hero.exploreMap')}</span>
              </Link>
              <a href="#offerings" className="btn hero-btn hero-btn--outline">
                {t('landing.services')}
              </a>
            </div>
          </div>
        </div>

        {/* The estate's five divisions, each drawn from its surveyed boundary */}
        <div className="hero-divisions">
          <div className="hero-container hero-divisions__grid">
            <p className="hero-divisions__lead">
              <strong>{divisionCount}</strong>
              <span>{plotCount}</span>
            </p>
            {DIVISION_SHAPES.map(({ key, acres, path }) => (
              <Link key={key} to="/map" className="hero-division">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <path d={path} />
                </svg>
                <span className="hero-division__text">
                  <strong>{t(`layers.${key}`)}</strong>
                  <span>
                    {acres} {t('featureDetail.acres')}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="hero-container">
        <div className="hero-story">
          <article className="hero-feature">
            <img src="/images/hero_left.jpg" alt="" className="hero-feature__img" />
            <div className="hero-feature__body">
              <h2>{t('landing.hero.cardLeftTitle')}</h2>
              <p>{t('landing.hero.cardLeftDesc')}</p>
              <Link to="/map" className="hero-feature__link">
                <span>{t('landing.hero.learnMore')}</span>
              </Link>
            </div>
          </article>

          <div className="hero-notes">
            <article className="hero-note">
              <img src="/images/hero_center.jpg" alt={t('landing.hero.macroShootAlt')} />
              <div>
                <h2>{t('landing.hero.naturalFarmingTitle')}</h2>
                <p>{t('landing.hero.naturalFarmingDesc')}</p>
              </div>
            </article>
            <article className="hero-note">
              <img src="/images/feature_harvest.jpg" alt="" />
              <div>
                <h2>{t('landing.hero.qualityProductsTitle')}</h2>
                <p>{t('landing.hero.qualityProductsDesc')}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
