import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { Button } from '../ui/controls'
import { useText } from '../preferences'

type Toggle = { active: boolean; toggle: () => void }
type Settings = { theme: Toggle; language: Toggle }
function ThemeToggle({ active, toggle }: Toggle) {
  const t = useText()
  return (
    <Button onClick={toggle} aria-label={t('Mode sombre', 'Dark mode')} aria-pressed={active}>
      {active ? <Sun /> : <Moon />}
    </Button>
  )
}
function LanguageToggle({ active, toggle }: Toggle) {
  return (
    <Button
      onClick={toggle}
      lang={active ? 'fr' : 'en'}
      aria-label={active ? 'EN — Passer au français' : 'FR — Switch to English'}
      className="gap-1"
    >
      <svg aria-hidden="true" width="16" height="12" viewBox="0 0 60 36">
        {active ? (
          <>
            <rect width="60" height="36" fill="#012169" />
            <path d="M0 0L60 36M60 0L0 36" stroke="white" strokeWidth="7" />
            <path d="M0 0L60 36M60 0L0 36" stroke="#c8102e" strokeWidth="3" />
            <path d="M30 0V36M0 18H60" stroke="white" strokeWidth="12" />
            <path d="M30 0V36M0 18H60" stroke="#c8102e" strokeWidth="7" />
          </>
        ) : (
          <>
            <rect width="60" height="36" fill="white" />
            <rect width="20" height="36" fill="#002395" />
            <rect x="40" width="20" height="36" fill="#ed2939" />
          </>
        )}
      </svg>
      {active ? 'EN' : 'FR'}
    </Button>
  )
}
export function Preferences({ theme, language }: Settings) {
  return (
    <>
      <LanguageToggle {...language} />
      <ThemeToggle {...theme} />
    </>
  )
}
function Navigation({ expanded = false }: { expanded?: boolean }) {
  const { pathname } = useLocation()
  const inCatalog = pathname === '/catalogue' || pathname.startsWith('/calculateurs/')
  const t = useText()
  const links = [
    ['/', t('Calculateurs', 'Calculators')],
    ['/favoris', t('Favoris', 'Favorites')],
    ['/historique', t('Historique', 'History')],
  ]
  if (expanded)
    links.push(
      ['/parametres', t('Paramètres', 'Settings')],
      ['/confidentialite', t('Confidentialité', 'Privacy')],
      ['/a-propos', t('À propos', 'About')],
    )
  return (
    <nav
      aria-label={expanded ? 'Menu' : t('Principal', 'Main')}
      className={expanded ? 'grid' : 'hidden gap-5 lg:flex'}
    >
      {links.map(([path, label]) => (
        <NavLink
          key={path}
          to={path}
          className={`rounded px-1 py-3 hover:underline aria-[current=page]:font-semibold ${path === '/' && inCatalog ? 'font-semibold' : ''}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
function MobileMenu() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <Button
        ref={trigger}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </Button>
      <div
        id="navigation"
        hidden={!open}
        onClick={() => setOpen(false)}
        className="absolute right-0 z-10 w-56 rounded-lg border bg-paper p-3 shadow-lg dark:bg-ink"
      >
        <Navigation expanded />
      </div>
    </div>
  )
}
function Header(props: Settings) {
  const location = useLocation()
  return (
    <header className="flex items-center justify-between border-b border-current/30 py-8 text-sm md:pt-[62px] md:pb-[30px] md:text-base lg:pr-5">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold min-[370px]:text-2xl">
        <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-brand text-navy">
          M
        </span>
        MedCalc
      </Link>
      <Navigation />
      <div className="flex items-center min-[370px]:gap-2 [&_.lucide]:size-5">
        <Preferences {...props} />
        <MobileMenu key={location.key} />
      </div>
    </header>
  )
}
function Footer() {
  const t = useText()
  return (
    <footer className="mt-6 flex flex-wrap gap-4 border-t border-current/30 py-5 text-xs">
      <Link to="/confidentialite">
        {t(
          'Confidentialité · calcul local dans votre navigateur',
          'Privacy · calculations run in your browser',
        )}
      </Link>
      <Link to="/a-propos">{t('À propos', 'About')}</Link>
    </footer>
  )
}
export function AppLayout(props: Settings) {
  const t = useText()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    main.current?.focus({ preventScroll: true })
    document.documentElement.scrollTop = 0
  }, [pathname])
  return (
    <div className="mx-auto max-w-[1440px] px-5 text-navy md:px-12 dark:text-paper">
      <a href="#main" className="sr-only focus:not-sr-only">
        {t('Aller au contenu', 'Skip to content')}
      </a>
      <Header {...props} />
      <main
        ref={main}
        tabIndex={-1}
        id="main"
        className={
          'py-4 focus:outline-none max-md:min-h-[calc(100svh-108px)] md:pt-7 ' +
          (pathname.startsWith('/calculateurs/')
            ? 'md:min-h-[calc(100vh-228px)]'
            : 'md:min-h-[calc(100vh-140px)]')
        }
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
