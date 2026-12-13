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
        <p className="font-label-sm text-[10px] max-w-sm text-center uppercase tracking-widest" style={{ color: 'var(--primary-color)', opacity: 0.7 }}>
          A fan-made study project. Not affiliated with the Demon Slayer rights holders.
        </p>
        <div className="font-label-sm text-[10px]" style={{ color: 'var(--primary-color)', opacity: 0.4 }}>
          KIMETSU NO GAKUSHA
        </div>
      </div>
    </footer>
  )
}
