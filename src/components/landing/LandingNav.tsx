import { useEffect, useId, useRef, useState } from 'react'
import { LogOut, Menu, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from '../../context/LanguageContext'
import { LanguageSwitcher } from '../common/LanguageSwitcher'
import { LoginModal } from '../navigation/LoginModal'
import { CropLensBrand } from '../navigation/CropLensBrand'
import type { UserRole } from '../../types/auth'

const NAV_ITEMS = [
  { id: 'about', labelKey: 'landing.aboutUs' },
  { id: 'offerings', labelKey: 'landing.services' },
  { id: 'operations', labelKey: 'landing.operationsNav' },
]

export function LandingNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const drawerRef = useRef<HTMLDialogElement>(null)
  const drawerId = useId()
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const { currentUser, isAuthenticated, logout, getRoleDefaultTab } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()

  // Native modal <dialog>: the browser supplies Escape, inert background and focus return.
  const openMobileMenu = () => {
    drawerRef.current?.showModal()
    setMobileMenuOpen(true)
  }
  const closeMobileMenu = () => drawerRef.current?.close()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Mark the link whose section crosses the middle of the viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          setActiveSection((prev) => (isIntersecting ? target.id : prev === target.id ? null : prev))
        })
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    NAV_ITEMS.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [])

  // The drawer only exists below lg; never leave it open behind the desktop nav
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const handleChange = () => {
      if (desktop.matches) drawerRef.current?.close()
    }
    desktop.addEventListener('change', handleChange)
    return () => desktop.removeEventListener('change', handleChange)
  }, [])

  const handleLogout = async () => {
    await logout()
  }

  const getRoleDestinationLabel = (role: UserRole) => {
    switch (role) {
      case 'super_admin':
        return 'Estate Overview'
      case 'division_manager':
        return 'Harvest Analytics'
      case 'field_officer':
        return 'Task Dispatch'
      case 'worker':
        return 'Workforce Portal'
      default:
        return 'Workspace'
    }
  }

  const userTargetTab = currentUser ? (currentUser.defaultTab || getRoleDefaultTab(currentUser.role)) : 'map'
  const userPlantationParam = (currentUser?.plantationScope || '').toLowerCase() === 'watawala' ? 'watawala' : 'agalawatte'
  const userMapUrl = `/map?plantation=${userPlantationParam}`

  const renderNavLinks = (className: string, onClick?: () => void) =>
    NAV_ITEMS.map(({ id, labelKey }) => (
      <a
        key={id}
        href={`#${id}`}
        className={className}
        aria-current={activeSection === id ? 'location' : undefined}
        onClick={onClick}
      >
        {t(labelKey)}
      </a>
    ))

  return (
    <>
      <header className={`site-header ${isScrolled ? 'site-header--scrolled' : ''}`}>
        <div className="site-header__container">
          <Link to="/" className="nav-brand" title="Spatio Agri - Plantation Management">
            <CropLensBrand theme={isScrolled ? 'dark' : 'light'} />
          </Link>

          <nav className="nav-menu" aria-label="Main Navigation">
            {renderNavLinks('nav-link')}
          </nav>

          <div className="nav-actions">
            <LanguageSwitcher className="nav-lang" />

            {/* Authenticated: account, GIS Map button and logout */}
            {isAuthenticated && currentUser ? (
              <div className="nav-user-cluster">
                <div className="nav-user">
                  <strong>{currentUser.name}</strong>
                  <span>{currentUser.roleTitle}</span>
                </div>

                <Link
                  to={userMapUrl}
                  className="btn btn--nav"
                  title={`Open GIS Map (${getRoleDestinationLabel(currentUser.role)})`}
                >
                  {t('landing.gisMap')}
                </Link>

                <button
                  type="button"
                  className="btn-icon-logout"
                  onClick={handleLogout}
                  title={`Logged in as ${currentUser.name} (${currentUser.roleTitle}). Click to sign out.`}
                  aria-label="Sign Out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              /* Unauthenticated: Show only simple Login button */
              <button
                type="button"
                className="btn btn--nav"
                onClick={() => setIsLoginModalOpen(true)}
                title="Sign In to Spatio Agri PM Portal"
              >
                {t('landing.login')}
              </button>
            )}

            <button
              type="button"
              className="nav-mobile-toggle"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-expanded={mobileMenuOpen}
              aria-controls={drawerId}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer: outside <header>, whose backdrop-filter would trap fixed children */}
      <dialog
        ref={drawerRef}
        id={drawerId}
        className="nav-drawer"
        aria-label="Navigation menu"
        onClose={() => setMobileMenuOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMobileMenu()
        }}
      >
        <div className="nav-drawer__panel">
          <div className="nav-drawer__top">
            <LanguageSwitcher />
            <button
              type="button"
              className="nav-drawer__close"
              onClick={closeMobileMenu}
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="nav-drawer__links" aria-label="Mobile Navigation">
            {renderNavLinks('nav-drawer__link', closeMobileMenu)}
          </nav>

          <div className="nav-drawer__account">
            {isAuthenticated && currentUser ? (
              <>
                <div className="nav-user">
                  <strong>{currentUser.name}</strong>
                  <span>{currentUser.roleTitle}</span>
                </div>
                <Link to={userMapUrl} className="btn btn--nav" onClick={closeMobileMenu}>
                  {t('landing.gisMap')}
                </Link>
                <button
                  type="button"
                  className="nav-drawer__logout"
                  onClick={() => {
                    handleLogout()
                    closeMobileMenu()
                  }}
                >
                  <span>{t('landing.signOut')}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn--nav"
                onClick={() => {
                  closeMobileMenu()
                  setIsLoginModalOpen(true)
                }}
              >
                {t('landing.login')}
              </button>
            )}
          </div>
        </div>
      </dialog>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </>
  )
}
