const steps = [
  {
    n: '01',
    title: 'Enroll',
    body: 'Choose flame, water, or sun. That choice sets your colors and the style you study.',
  },
  {
    n: '02',
    title: 'Drill',
    body: 'Breathing, sword, and focus are separate lessons. Each card shows a study note, then asks you to use it.',
  },
  {
    n: '03',
    title: 'Prove it',
    body: 'A boss fight uses the same forms. The server scores every answer, and only a real win moves your rank.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 px-margin-mobile md:px-margin-desktop bg-surface-container-lowest border-y border-outline-variant">
      <div className="max-w-6xl mx-auto">
        <p className="font-label-sm text-[11px] uppercase tracking-[0.35em] text-primary mb-3">
          What this is
        </p>
        <h2 className="font-display-xl text-4xl text-on-surface mb-10">
          A dojo, then a duel.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <article key={step.n} className="border border-outline-variant/40 p-6 bg-surface-dim/40">
              <p className="font-label-sm text-secondary tracking-widest mb-3">{step.n}</p>
              <h3 className="font-headline-lg text-xl text-on-surface mb-3 uppercase">{step.title}</h3>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
