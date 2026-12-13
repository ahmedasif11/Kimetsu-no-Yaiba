import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant py-12 px-margin-mobile md:px-margin-desktop">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8">
        <Link
          href="/"
          className="font-display-xl text-2xl font-black opacity-50 hover:opacity-80 transition-opacity"
          style={{ color: 'var(--primary-color)' }}
        >
          KIMETSU NO GAKUSHA
        </Link>
        <div className="flex gap-8 text-label-sm font-label-sm">
          <a href="#" className="transition-colors" style={{ color: 'var(--primary-color)' }}>TWITTER</a>
          <a href="#" className="transition-colors" style={{ color: 'var(--primary-color)' }}>DISCORD</a>
          <a href="#" className="transition-colors" style={{ color: 'var(--primary-color)' }}>PRIVACY</a>
          <a href="#" className="transition-colors" style={{ color: 'var(--primary-color)' }}>TERMS</a>
        </div>
        <div className="font-label-sm text-[10px]" style={{ color: 'var(--primary-color)', opacity: 0.4 }}>
          © 2024 KIMETSU ACADEMY. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  )
}
