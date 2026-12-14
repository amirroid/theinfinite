import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PLATES } from '../data/archiveManifest';
import { MuseumPlate } from '../components/MuseumPlate';
import { EpistemicBadge } from '../components/EpistemicBadge';
import { MathFormula } from '../components/MathFormula';
import { RelativityExplorer } from '../components/simulations/RelativityExplorer';
import { EinsteinFieldExplorer } from '../components/simulations/EinsteinFieldExplorer';

const CHAPTERS = [
  { id: 'biography', label: '01. Life & 1905 Miracle Year' },
  { id: 'special-relativity', label: '02. Special Relativity' },
  { id: 'general-relativity', label: '03. General Relativity' },
  { id: 'evidence', label: '04. Experimental Proof' },
  { id: 'unanswered', label: '05. Unanswered Questions' },
];

const MIRABILIS_PAPERS = [
  {
    date: 'March 1905',
    title: 'On a Heuristic Viewpoint Concerning the Production and Transformation of Light',
    domain: 'Quantum Theory & Photoelectric Effect',
    essence:
      'Proposed that light energy is exchanged in discrete quanta (E = hν), explaining why electron emission depends on frequency rather than intensity. Cited specifically in Einstein’s 1921 Nobel Prize.',
  },
  {
    date: 'May 1905',
    title: 'On the Motion of Small Particles Suspended in Liquids at Rest',
    domain: 'Statistical Mechanics & Brownian Motion',
    essence:
      'Derived quantitative predictions for the random jitter of pollen grains from thermal molecular collisions—enabling Jean Perrin to verify the physical existence of atoms.',
  },
  {
    date: 'June 1905',
    title: 'On the Electrodynamics of Moving Bodies',
    domain: 'Special Theory of Relativity',
    essence:
      'Reconciled mechanics with Maxwell’s electromagnetism by abandoning absolute time and establishing the invariant speed of light c across all inertial frames.',
  },
  {
    date: 'September 1905',
    title: 'Does the Inertia of a Body Depend Upon Its Energy Content?',
    domain: 'Mass–Energy Equivalence',
    essence:
      'Showed that radiating energy ΔE reduces a body’s inertial mass by ΔE/c², yielding the universal equivalence E = mc² for rest mass.',
  },
];

const EXPERIMENTAL_TESTS = [
  {
    year: '1859 / 1915',
    test: 'Anomalous Perihelion Precession of Mercury',
    measurement: '43.0 arcseconds / century',
    detail:
      'Urbain Le Verrier noticed Mercury’s orbit precessed faster than Newtonian planetary perturbations could explain. Einstein’s 1915 General Relativity predicted the missing 42.98″/century exactly with zero adjustable parameters.',
  },
  {
    year: 'May 29, 1919',
    test: 'Solar Eclipse Light Deflection (Eddington & Dyson)',
    measurement: '1.75 arcseconds at solar limb',
    detail:
      'Expeditions to Príncipe and Sobral photographed stars near the eclipsed Sun, confirming relativistic spacetime curvature bends starlight twice as much as Newtonian gravity.',
  },
  {
    year: '1959',
    test: 'Gravitational Redshift (Pound–Rebka Experiment)',
    measurement: 'Δf / f ≈ 2.5 × 10⁻¹⁵ across 22.5 m',
    detail:
      'Using the Mössbauer effect in Harvard’s Jefferson Tower, Robert Pound and Glen Rebka measured gamma-ray frequency shifts ascending and descending Earth’s gravitational potential.',
  },
  {
    year: '1971 & Daily',
    test: 'Atomic Clocks & Global Positioning System (GPS)',
    measurement: '+38.7 microseconds / day net offset',
    detail:
      'Hafele and Keating flew cesium clocks aboard commercial airliners; today, GPS satellites run ~45.9 μs/day faster due to weaker gravity at 20,200 km altitude and ~7.2 μs/day slower from orbital speed. Without Einstein’s equations, GPS navigation would drift ~11 km per day.',
  },
  {
    year: '1979–Present',
    test: 'Gravitational Lensing & Einstein Rings',
    measurement: 'Multiple quasar images & deep-field arcs',
    detail:
      'Galaxy clusters act as cosmic telescopes, bending background light into arcs and Einstein rings—routinely imaged by Hubble and JWST.',
  },
  {
    year: 'Sept 14, 2015',
    test: 'Direct Gravitational Wave Detection (LIGO GW150914)',
    measurement: 'Strain h ≈ 10⁻²¹ (~10⁻¹⁸ m mirror shift)',
    detail:
      'Twin LIGO interferometers in Hanford and Livingston recorded spacetime ripples from two inspiraling black holes 1.3 billion light-years away, matching GR numerical templates.',
  },
];

export const EinsteinPage: React.FC = () => {
  return (
    <div>
      {/* Monumental Hero */}
      <section
        style={{
          padding: '5.5rem 0 4.5rem',
          borderBottom: '1px solid var(--border-hairline)',
          background:
            'radial-gradient(circle at 75% 30%, rgba(198, 164, 108, 0.09), transparent 52%), var(--bg-void)',
        }}
      >
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'center' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div className="eyebrow" style={{ marginBottom: '0.9rem' }}>
                Gallery 02 · Intellectual Centerpiece
              </div>
              <h1 className="display-hero" style={{ marginBottom: '1.25rem' }}>
                Albert Einstein &amp; The Revolution of Physics
              </h1>
              <p className="editorial-lead" style={{ marginBottom: '1.5rem' }}>
                Between 1905 and 1915, a solitary patent clerk in Bern dismantled Newton’s absolute space and time,
                proved the particulate reality of atoms and light, and reimagined gravity as the dynamic geometry of
                four-dimensional spacetime.
              </p>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <EpistemicBadge status="historical" detail="Einstein Papers Project (1879–1955)" />
                <EpistemicBadge status="established" detail="Relativity Tested to 10⁻¹⁵ Precision" />
              </div>
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <MuseumPlate
                src={PLATES.einstein1921.src}
                alt={PLATES.einstein1921.title}
                title={PLATES.einstein1921.title}
                credit={PLATES.einstein1921.credit}
                year={PLATES.einstein1921.year}
                catalogId={PLATES.einstein1921.catalogId}
                archival
                aspectRatio="4 / 5"
                objectPosition="center top"
                note={PLATES.einstein1921.note}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Chapter Nav */}
      <nav aria-label="Einstein Exhibition Chapters" className="chapter-anchor-nav">
        <div
          className="museum-container"
          style={{ display: 'flex', gap: '1.5rem', overflowX: 'auto', padding: '0.85rem clamp(1.25rem, 4vw, 3rem)' }}
        >
          {CHAPTERS.map((ch) => (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="font-mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--ink-parchment)',
                whiteSpace: 'nowrap',
                letterSpacing: '0.06em',
              }}
            >
              {ch.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Chapter 1: Biography & 1905 Annus Mirabilis */}
      <section id="biography" style={{ padding: '5rem 0' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'start', marginBottom: '3.5rem' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div className="eyebrow" style={{ marginBottom: '0.7rem' }}>
                01 · Historical Chronicle
              </div>
              <h2 className="display-chapter" style={{ marginBottom: '1.35rem' }}>
                The Man Who Changed Our Understanding of Reality
              </h2>
              <div className="editorial-body">
                <p>
                  Born in Ulm, Germany on <strong>March 14, 1879</strong>, Albert Einstein resisted authoritarian rote
                  instruction in Munich, instead cultivating an independent visual intuition. At sixteen, studying in
                  Aarau, Switzerland, he posed a deceptively simple thought experiment: <em>what would an
                  electromagnetic wave look like if an observer chased it at the speed of light?</em> According to
                  Maxwell’s equations, a frozen light wave cannot exist—a paradox that lingered for ten years until it
                  shattered classical kinematics.
                </p>
                <p>
                  After graduating from the Swiss Federal Polytechnic (ETH Zürich) in 1900 without securing an academic
                  post, Einstein entered the <strong>Swiss Federal Office for Intellectual Property</strong> in Bern in
                  1902. Evaluating patent claims sharpened his instinct for stripping physical problems down to
                  operational principles—clocks, measuring rods, and synchronizing signals. In the evenings, with friends
                  Conrad Habicht and Maurice Solovine in the informal <em>Olympia Academy</em>, he read Hume, Mach,
                  Poincaré, and Spinoza.
                </p>
                <p>
                  Then came <strong>1905</strong>—his <em>Annus Mirabilis</em> (Miracle Year). At twenty-six, working
                  eight hours a day as a patent examiner, Einstein published four papers in <em>Annalen der Physik</em>{' '}
                  that transformed three independent branches of physics simultaneously. Two years later, in 1907, a
                  second insight struck him—what he later called <strong>“the happiest thought of my life”</strong>: a
                  person falling freely from a roof feels no gravitational force, revealing the{' '}
                  <strong>Equivalence Principle</strong> linking acceleration and gravity.
                </p>
                <p>
                  In 1922, the Royal Swedish Academy of Sciences awarded Einstein the <strong>1921 Nobel Prize in
                  Physics</strong>—not for relativity, which remained contested in some philosophical circles, but
                  specifically <em>“for his services to Theoretical Physics, and especially for his discovery of the law
                  of the photoelectric effect”</em>, the very 1905 paper that seeded quantum mechanics.
                </p>
              </div>
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <MuseumPlate
                src={PLATES.einsteinPatent.src}
                alt={PLATES.einsteinPatent.title}
                title={PLATES.einsteinPatent.title}
                credit={PLATES.einsteinPatent.credit}
                year={PLATES.einsteinPatent.year}
                catalogId={PLATES.einsteinPatent.catalogId}
                archival
                aspectRatio="4 / 5"
                objectPosition="center top"
                note={PLATES.einsteinPatent.note}
              />
            </div>
          </div>

          {/* 1905 Annus Mirabilis Four Papers — Editorial Ledger */}
          <div style={{ marginBottom: '1rem' }}>
            <div className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-gold)', letterSpacing: '0.18em', marginBottom: '1.25rem' }}>
              THE FOUR 1905 ANNUS MIRABILIS PAPERS · BERN PATENT OFFICE
            </div>
            <div style={{ borderTop: '1px solid var(--border-strong)' }}>
              {MIRABILIS_PAPERS.map((p, idx) => (
                <div
                  key={p.date}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(160px, 220px) 1fr',
                    gap: '1.5rem',
                    padding: '1.65rem 0',
                    borderBottom: '1px solid var(--border-hairline)',
                    alignItems: 'baseline',
                  }}
                >
                  <div>
                    <div className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--accent-gold)' }}>
                      0{idx + 1} · {p.date}
                    </div>
                    <div className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--ink-silver)', marginTop: '0.25rem' }}>
                      {p.domain}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-serif" style={{ fontSize: '1.45rem', margin: '0 0 0.45rem', color: 'var(--ink-ivory)', lineHeight: 1.25 }}>
                      {p.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-parchment)', lineHeight: 1.7, maxWidth: '62ch' }}>
                      {p.essence}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <hr className="museum-rule" />

      {/* Chapter 2: Special Relativity */}
      <section id="special-relativity" style={{ padding: '5rem 0', background: 'var(--bg-charcoal)' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '820px', marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.9rem' }}>
              <EpistemicBadge status="established" detail="Inertial Lorentz Symmetry" />
            </div>
            <h2 className="display-chapter" style={{ marginBottom: '1.25rem' }}>
              Special Relativity: The Union of Space and Time
            </h2>
            <div className="editorial-body">
              <p>
                Special Relativity rests on two deceptively austere postulates: (1) the laws of physics take the identical
                form in every inertial (non-accelerating) reference frame, and (2) the speed of light in vacuum{' '}
                <MathFormula tex="c = 299{,}792{,}458\;\text{m/s}" /> is measured to be identical by every inertial
                observer, regardless of the motion of the light source.
              </p>
              <p>
                For <MathFormula tex="c" /> to remain invariant across moving observers, space and time can no longer be
                separate rigid stages. Two events simultaneous for one observer occur at different times for a moving
                observer (<strong>relativity of simultaneity</strong>); moving clocks run slower (
                <strong>time dilation</strong>, <MathFormula tex="\Delta t = \gamma \Delta \tau" />); and moving objects
                shorten along their direction of motion (<strong>length contraction</strong>,{' '}
                <MathFormula tex="L = L_0 / \gamma" />). In 1908, Hermann Minkowski unified them into a single
                four-dimensional continuum with invariant spacetime interval:
              </p>
              <MathFormula
                tex="ds^2 = -c^2 dt^2 + dx^2 + dy^2 + dz^2,\qquad E^2 = (pc)^2 + (m_0 c^2)^2"
                display
                label="Minkowski spacetime metric interval and the complete relativistic energy–momentum dispersion relation."
              />
            </div>
          </div>

          <RelativityExplorer />
        </div>
      </section>

      <hr className="museum-rule" />

      {/* Chapter 3: General Relativity */}
      <section id="general-relativity" style={{ padding: '5.5rem 0' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '840px', marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.9rem' }}>
              <EpistemicBadge status="established" detail="Classical Theory of Gravitation" />
            </div>
            <h2 className="display-chapter" style={{ marginBottom: '1.25rem' }}>
              General Relativity: Gravity as Geometry
            </h2>
            <div className="editorial-body">
              <p>
                Special Relativity excluded gravity and accelerated frames. Guided by the{' '}
                <strong>Equivalence Principle</strong>—that uniform acceleration is locally indistinguishable from a
                uniform gravitational field—Einstein spent eight grueling years (1907–1915) mastering Riemannian
                differential geometry with mathematician Marcel Grossmann.
              </p>
              <p>
                On November 25, 1915, Einstein presented the final field equations to the Prussian Academy of Sciences.
                In John Archibald Wheeler’s celebrated summary: <em>“Spacetime tells matter how to move; matter tells
                spacetime how to curve.”</em> Free-falling planets and photons do not experience an invisible Newtonian
                tug—they follow <strong>geodesics</strong>, the straightest possible worldlines through curved
                four-dimensional spacetime.
              </p>
              <p>
                Almost immediately, the equations yielded consequences Einstein himself scarcely dared expect: Karl
                Schwarzschild discovered the first exact black hole solution in the trenches of 1916; Einstein predicted
                ripples of spacetime (<strong>gravitational waves</strong>) in 1916–1918; and Alexander Friedmann and
                Georges Lemaître showed that the equations naturally describe a dynamic, expanding universe.
              </p>
            </div>
          </div>

          <EinsteinFieldExplorer />
        </div>
      </section>

      <hr className="museum-rule" />

      {/* Chapter 4: Experimental Evidence */}
      <section id="evidence" style={{ padding: '5rem 0', background: 'var(--bg-charcoal)' }}>
        <div className="museum-container">
          <div style={{ maxWidth: '780px', marginBottom: '2.5rem' }}>
            <EpistemicBadge status="established" detail="Over a Century of Empirical Confirmation" />
            <h2 className="display-chapter" style={{ marginTop: '0.9rem', marginBottom: '1rem' }}>
              Testing Einstein: From Solar Eclipses to LIGO
            </h2>
            <p className="editorial-lead">
              Every prediction of General Relativity—from subtle shifts in Mercury’s orbit to colliding black holes a
              billion light-years away—has survived progressively stricter experimental scrutiny.
            </p>
          </div>

          <div className="grid-editorial-2" style={{ marginBottom: '2.75rem', alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 7', borderTop: '1px solid var(--border-strong)' }}>
              {EXPERIMENTAL_TESTS.map((item) => (
                <div
                  key={item.test}
                  style={{
                    padding: '1.5rem 0',
                    borderBottom: '1px solid var(--border-hairline)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-gold)', letterSpacing: '0.12em' }}>
                      {item.year}
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.68rem', color: 'var(--accent-blue)' }}>
                      {item.measurement}
                    </span>
                  </div>
                  <h3 className="font-serif" style={{ fontSize: '1.45rem', margin: '0 0 0.5rem', color: 'var(--ink-ivory)' }}>
                    {item.test}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-parchment)', lineHeight: 1.7 }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div style={{ gridColumn: 'span 5', display: 'grid', gap: '1.5rem' }}>
              <MuseumPlate
                src={PLATES.eclipse1919.src}
                alt={PLATES.eclipse1919.title}
                title={PLATES.eclipse1919.title}
                credit={PLATES.eclipse1919.credit}
                year={PLATES.eclipse1919.year}
                catalogId={PLATES.eclipse1919.catalogId}
                archival
                note={PLATES.eclipse1919.note}
              />
              <MuseumPlate
                src={PLATES.ligoHanford.src}
                alt={PLATES.ligoHanford.title}
                title={PLATES.ligoHanford.title}
                credit={PLATES.ligoHanford.credit}
                year={PLATES.ligoHanford.year}
                catalogId={PLATES.ligoHanford.catalogId}
                note={PLATES.ligoHanford.note}
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="museum-rule" />

      {/* Chapter 5: Einstein's Unanswered Questions */}
      <section id="unanswered" style={{ padding: '5rem 0' }}>
        <div className="museum-container">
          <div className="grid-editorial-2" style={{ alignItems: 'start' }}>
            <div style={{ gridColumn: 'span 7' }}>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                <EpistemicBadge status="historical" detail="Bohr–Einstein Solvay Debates" />
                <EpistemicBadge status="open" detail="Unification of Gravity & Quantum Theory" />
              </div>
              <h2 className="display-chapter" style={{ marginBottom: '1.35rem' }}>
                Einstein’s Unanswered Questions
              </h2>
              <div className="editorial-body">
                <p>
                  Although Einstein helped launch quantum theory in 1905 and introduced stimulated emission (the basis
                  of lasers) in 1917, he grew deeply troubled by the probabilistic Copenhagen interpretation championed
                  by Niels Bohr and Werner Heisenberg. His famous remark to Max Born—that{' '}
                  <em>“He does not play dice”</em>—was not naive conservatism, but an insistence that physical theories
                  should describe an objective reality independent of observation.
                </p>
                <p>
                  In 1935, with Boris Podolsky and Nathan Rosen, Einstein published the <strong>EPR Paradox</strong>,
                  arguing that quantum mechanics must be incomplete because entangled particles appear to display
                  instantaneous correlations across arbitrary distances (<em>“spooky action at a distance”</em>). Three
                  decades later, John Stewart Bell proved that local hidden-variable theories satisfy strict statistical
                  inequalities violated by quantum mechanics—and subsequent experiments by Clauser, Aspect, and
                  Zeilinger (2022 Nobel Prize) confirmed nature follows quantum entanglement, not local hidden
                  variables.
                </p>
                <p>
                  Einstein spent his final three decades at Princeton’s Institute for Advanced Study seeking a{' '}
                  <strong>unified field theory</strong> merging electromagnetism and gravitation into a single geometric
                  framework. While his classical unification program did not succeed—omitting the strong and weak nuclear
                  forces—the deeper tension he exposed remains physics’ greatest unsolved puzzle: reconciling the smooth
                  curved manifold of General Relativity with the quantized operators of Quantum Field Theory.
                </p>
              </div>
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <MuseumPlate
                src={PLATES.solvay1927.src}
                alt={PLATES.solvay1927.title}
                title={PLATES.solvay1927.title}
                credit={PLATES.solvay1927.credit}
                year={PLATES.solvay1927.year}
                catalogId={PLATES.solvay1927.catalogId}
                archival
                note={PLATES.solvay1927.note}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
              marginTop: '3rem',
              paddingTop: '1.75rem',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-silver)', maxWidth: '640px' }}>
              <strong>Primary Sources:</strong> Collected Papers of Albert Einstein (Princeton University Press /
              Einstein Papers Project); Nobel Prize Physics Archive (1921); LIGO Scientific Collaboration (PRL 2016);
              Royal Society Eclipse Report (1920).
            </div>
            <Link to="/quantum" className="museum-btn">
              <span>Next: The Quantum World</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
