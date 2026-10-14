// Generated from the original index.html body. Pure markup – the cinematic layer attaches to it on the client.
import type { CSSProperties } from "react";

export function SiteMarkup() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div id="preloader" className="pre" role="status" aria-live="polite" aria-label="Loading APEX ONE">
        <div className="pre__center">
          <div className="pre__mark" aria-hidden="true">
            <span>A</span>
            <span>P</span>
            <span>E</span>
            <span>X</span>
          </div>
          <div className="pre__sub mono mono--muted" aria-hidden="true">
            AUTOMOTIVE
          </div>
        </div>
        <div className="pre__foot">
          <div className="pre__status mono">
            <span data-pre-label="">INITIALIZING SYSTEMS</span>
            <span data-pre-pct="">000</span>
          </div>
          <div className="pre__line" aria-hidden="true">
            <i data-pre-bar=""></i>
          </div>
        </div>
      </div>
      <header className="site-header" data-header="">
        <a className="wordmark" href="#hero" aria-label="APEX Automotive — back to top" data-nav-link="">
          <svg viewBox="0 0 32 32" width={22} height={22} aria-hidden="true">
            <path d="M3 29 16 3l13 26h-5.2L16 13.2 8.2 29z" fill="currentColor"></path>
            <path d="M19.2 29l4.6-8.2" stroke="var(--red)" strokeWidth="2.4" fill="none"></path>
          </svg>
          <span>APEX</span>
        </a>
        <nav className="nav" aria-label="Primary">
          <ul>
            <li>
              <a href="#form" data-nav-link="" data-section="form,sequence">
                Vehicle
              </a>
            </li>
            <li>
              <a href="#assembly" data-nav-link="" data-section="assembly,aero,light,electric">
                Engineering
              </a>
            </li>
            <li>
              <a href="#performance" data-nav-link="" data-section="performance,specs">
                Performance
              </a>
            </li>
            <li>
              <a href="#exterior" data-nav-link="" data-section="exterior,interior">
                Discover
              </a>
            </li>
            <li>
              <a href="#final" data-nav-link="" data-open="configurator" data-section="final">
                Configure
              </a>
            </li>
          </ul>
        </nav>
        <div className="head-actions">
          <button className="btn btn--small btn--line head-cta" type="button" data-open="configurator" data-magnetic="">
            <span>Configure</span>
          </button>{" "}
          <button className="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle="">
            <span className="menu-btn__label mono">Menu</span>{" "}
            <span className="menu-btn__bars" aria-hidden="true">
              <i></i>
              <i></i>
            </span>
          </button>
        </div>
        <div className="head-progress" aria-hidden="true">
          <i data-scroll-progress=""></i>
        </div>
      </header>
      <div id="menu" className="menu" hidden aria-label="Site menu" role="dialog" aria-modal="true">
        <div className="menu__inner">
          <p className="menu__eyebrow mono mono--muted">APEX AUTOMOTIVE — APEX ONE</p>
          <ul className="menu__list">
            <li>
              <a href="#form" data-menu-link="">
                <span className="mono mono--muted">01</span>
                <b>Vehicle</b>
              </a>
            </li>
            <li>
              <a href="#assembly" data-menu-link="">
                <span className="mono mono--muted">02</span>
                <b>Engineering</b>
              </a>
            </li>
            <li>
              <a href="#performance" data-menu-link="">
                <span className="mono mono--muted">03</span>
                <b>Performance</b>
              </a>
            </li>
            <li>
              <a href="#exterior" data-menu-link="">
                <span className="mono mono--muted">04</span>
                <b>Discover</b>
              </a>
            </li>
            <li>
              <button type="button" data-menu-link="" data-open="configurator">
                <span className="mono mono--muted">05</span>
                <b>Configure</b>
              </button>
            </li>
          </ul>
          <div className="menu__foot">
            <button type="button" className="link-line mono" data-open="register">
              Register your interest
            </button>{" "}
            <span className="mono mono--muted">Concept vehicle · Fictional brand</span>
          </div>
        </div>
      </div>
      <div className="backdrop" aria-hidden="true">
        <div className="backdrop__light"></div>
        <div className="backdrop__word" data-backdrop-word="">
          <span>A</span>
          <span>P</span>
          <span>E</span>
          <span>X</span>
        </div>
      </div>
      <div className="viewport3d" id="viewport3d" aria-hidden="true">
        <canvas id="stage"></canvas>
      </div>
      <div className="grain" aria-hidden="true"></div>
      <div className="letterbox" aria-hidden="true">
        <i></i>
        <i></i>
      </div>
      <aside className="hud" aria-hidden="true">
        <span className="hud__idx mono" data-hud-idx="">
          00
        </span>{" "}
        <span className="hud__bar"></span>{" "}
        <span className="hud__label mono" data-hud-label="">
          APEX ONE
        </span>
      </aside>
      <main id="main" tabIndex={-1}>
        <section className="chapter chapter--pin" id="hero" data-label="APEX ONE" data-idx="00" data-len="165" aria-labelledby="hero-title">
          <div className="stage hero" data-cursor="drag" data-drag-hero="">
            <figure className="plate">
              <img
                src="/img/plate-hero.jpg"
                width={1920}
                height={1080}
                alt="APEX ONE, a low black electric hypercar, seen from a front three-quarter angle in a dark studio."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="hero__ui" data-hero-ui="">
              <div className="hero__meta mono mono--muted" data-reveal="">
                <span>APEX ONE</span>
                <span>Concept 001</span>
                <span>All-electric · Track-focused</span>
              </div>
              <div className="hero__copy">
                <h1 id="hero-title" className="display hero__title" data-hero-title="">
                  ENGINEERED
                  <br />
                  BEYOND LIMITS.
                </h1>
                <p className="lede hero__lede" data-reveal="">
                  Meet APEX ONE. A new expression of electric performance.
                </p>
                <div className="hero__cta" data-reveal="">
                  <a className="btn btn--primary" href="#brand" data-magnetic="" data-scroll="">
                    <span>Discover the machine</span>
                  </a>{" "}
                  <a className="btn btn--line" href="#performance" data-magnetic="" data-scroll="">
                    <span>Explore performance</span>
                  </a>
                </div>
              </div>
              <a className="scroll-cue" href="#brand" data-scroll="" data-reveal="" aria-label="Scroll to explore">
                <span className="mono">Scroll</span>
                <i aria-hidden="true"></i>
              </a>
              <p className="hero__hint mono mono--muted" data-reveal="" data-hint-drag="">
                <i aria-hidden="true"></i>
                Drag to rotate
              </p>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="brand"
          data-label="Philosophy"
          data-idx="00"
          data-len="210"
          aria-labelledby="brand-title"
        >
          <div className="stage brand">
            <figure className="plate">
              <img
                src="/img/plate-side.jpg"
                width={1920}
                height={1080}
                alt="APEX ONE in pure side profile, showing its long wheelbase and low roofline."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <h2 id="brand-title" className="display brand__title" data-brand-title="">
              PRECISION IS NOT A DETAIL.
              <br />
              IT IS THE ENTIRE PHILOSOPHY.
            </h2>
            <div className="brand__copy">
              <p className="lede" data-brand-copy="">
                An uncompromising expression of speed, precision, and human ambition.
              </p>
              <p className="body" data-brand-copy="">
                APEX ONE began as a single question: what can be removed without losing intent? The answer is a car with nothing left to
                explain.
              </p>
            </div>
            <p className="corner corner--tl mono mono--muted" data-corner="">
              APEX AUTOMOTIVE
              <br />
              Concept 001
            </p>
            <p className="corner corner--tr mono mono--muted" data-corner="">
              Length 4,600 mm
              <br />
              Width 2,080 mm
            </p>
            <p className="corner corner--bl mono mono--muted" data-corner="">
              Wheelbase 2,780 mm
              <br />
              Kerb mass 1,180 kg*
            </p>
            <p className="corner corner--br mono mono--muted" data-corner="">
              *Concept figures
              <br />
              Fictional vehicle
            </p>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="form"
          data-label="01 / Form"
          data-idx="01"
          data-len="380"
          aria-labelledby="form-title"
        >
          <div className="stage formst">
            <figure className="plate">
              <img
                src="/img/plate-rear.jpg"
                width={1920}
                height={1080}
                alt="APEX ONE from the rear three-quarter, with its full-width light bar and carbon diffuser."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="formst__label">
              <p className="mono mono--red" data-form-label="">
                01 / Form
              </p>
              <h2 id="form-title" className="sr-only">
                Form: front, side and rear architecture
              </h2>
            </div>
            <div className="beats">
              <article className="beat" data-beat="0">
                <h3 className="h3">A low, wide stance.</h3>
                <p className="body">
                  Air is split at the nose and steered around the cabin before it ever meets the body. The front is an instrument, not a
                  face.
                </p>
              </article>
              <article className="beat" data-beat="1">
                <h3 className="h3">One channel. Door to diffuser.</h3>
                <p className="body">
                  A single sculpted channel carries air from the door to the rear intake, lighting the flank as it goes.
                </p>
              </article>
              <article className="beat" data-beat="2">
                <h3 className="h3">A rear that speaks last.</h3>
                <p className="body">One uninterrupted light signature above a carbon diffuser that finishes the airflow the body began.</p>
              </article>
              <article className="beat" data-beat="3">
                <h3 className="h3">4.6 metres of surface.</h3>
                <p className="body">Not one line without a reason.</p>
              </article>
            </div>
            <ol className="ticks" aria-hidden="true">
              <li data-tick=""></li>
              <li data-tick=""></li>
              <li data-tick=""></li>
              <li data-tick=""></li>
            </ol>
            <svg className="notes__svg" aria-hidden="true"></svg>
            <div className="notes" aria-hidden="true">
              <div className="note" data-anchor="headlamp" data-dx="150" data-dy="-80" data-at="0.08,0.24,0.3,0.4">
                <span className="note__k mono">A</span>
                <span className="note__t mono">Aerodynamic front architecture</span>
                <span className="note__b">Splitter, lamp blade and nose form a single airflow device.</span>
              </div>
              <div className="note" data-anchor="sideChannel" data-dx="-60" data-dy="-130" data-at="0.42,0.52,0.64,0.72">
                <span className="note__k mono">B</span>
                <span className="note__t mono">Side-body channel</span>
                <span className="note__b">Door-to-rear intake duct. Cooling and downforce in one cut.</span>
              </div>
              <div className="note" data-anchor="tail" data-dx="-170" data-dy="-90" data-at="0.76,0.82,0.92,0.97">
                <span className="note__k mono">C</span>
                <span className="note__t mono">Rear light signature</span>
                <span className="note__b">A single horizontal blade; no housings, no seams.</span>
              </div>
              <div className="note" data-anchor="diffuser" data-dx="160" data-dy="80" data-at="0.78,0.84,0.92,0.97">
                <span className="note__k mono">D</span>
                <span className="note__t mono">Carbon diffuser</span>
                <span className="note__b">Expands underbody flow to generate rear-axle load.</span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="sequence"
          data-label="02 / Motion"
          data-idx="02"
          data-len="520"
          aria-labelledby="sequence-title"
        >
          <div className="stage seq">
            <figure className="plate">
              <img
                src="/img/plate-wide.jpg"
                width={1920}
                height={1080}
                alt="A wide studio shot of APEX ONE on a dark floor."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <h2 id="sequence-title" className="sr-only">
              A camera travels the length of APEX ONE
            </h2>
            <div className="seq__shot mono">
              <span className="mono--red" data-shot-n="">
                01
              </span>
              <span className="mono--muted"> / 08</span> <b data-shot-t="">Light signature</b>
            </div>
            <p className="seq__cap display" data-cap="0" aria-hidden="true">
              Form /
              <br />
              Function
            </p>
            <p className="seq__cap display" data-cap="1" aria-hidden="true">
              Aerodynamic
              <br />
              efficiency
            </p>
            <p className="seq__cap display" data-cap="2" aria-hidden="true">
              Designed to disappear
              <br />
              through air
            </p>
            <ol className="reel" aria-hidden="true">
              <li></li>
              <li></li>
              <li></li>
              <li></li>
              <li></li>
              <li></li>
              <li></li>
              <li></li>
            </ol>
            <p className="seq__sr sr-only">
              Eight camera moves: front light signature, bonnet, side panel, wheel and brake, carbon aerodynamic surface, rear light
              signature, rear three-quarter, and a wide shot of the whole vehicle.
            </p>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="assembly"
          data-label="03 / Assembly"
          data-idx="03"
          data-len="470"
          aria-labelledby="assembly-title"
        >
          <div className="stage assm">
            <figure className="plate">
              <img
                src="/img/plate-exploded.jpg"
                width={1920}
                height={1080}
                alt="APEX ONE separated into its assemblies: body panels, carbon tub, battery, drive units, suspension, wheels and cabin."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="assm__head">
              <p className="mono mono--red" data-assm-k="">
                03 / Assembly
              </p>
              <h2 id="assembly-title" className="h2" data-assm-title="">
                Engineered
                <br />
                as one.
              </h2>
              <p className="body" data-assm-lede="">
                Every assembly is designed to be removed, studied and put back. Watch them part — then return.
              </p>
            </div>
            <dl className="assm__index" data-assm-index="">
              <div>
                <dt className="mono mono--muted">01</dt>
                <dd>
                  Body panels <span>6</span>
                </dd>
              </div>
              <div>
                <dt className="mono mono--muted">02</dt>
                <dd>
                  Carbon monocoque <span>1</span>
                </dd>
              </div>
              <div>
                <dt className="mono mono--muted">03</dt>
                <dd>
                  Structural battery <span>1</span>
                </dd>
              </div>
              <div>
                <dt className="mono mono--muted">04</dt>
                <dd>
                  Drive units <span>2</span>
                </dd>
              </div>
              <div>
                <dt className="mono mono--muted">05</dt>
                <dd>
                  Corner assemblies <span>4</span>
                </dd>
              </div>
              <div>
                <dt className="mono mono--muted">06</dt>
                <dd>
                  Cabin module <span>1</span>
                </dd>
              </div>
            </dl>
            <p className="assm__state mono" aria-hidden="true">
              <i data-assm-bar=""></i>
              <span data-assm-state="">Assembled</span>
            </p>
            <svg className="notes__svg" aria-hidden="true"></svg>
            <div className="notes" aria-hidden="true">
              <div className="note" data-anchor="canopy" data-dx="-30" data-dy="-90" data-at="0.3,0.4,0.74,0.82">
                <span className="note__k mono">01</span>
                <span className="note__t mono">Canopy & body panels</span>
              </div>
              <div className="note" data-anchor="tub" data-dx="170" data-dy="-70" data-at="0.34,0.44,0.74,0.82">
                <span className="note__k mono">02</span>
                <span className="note__t mono">Carbon monocoque</span>
                <span className="note__b">78 kg tub, bonded and bolted crash structures.</span>
              </div>
              <div className="note" data-anchor="battery" data-dx="-150" data-dy="110" data-at="0.4,0.5,0.76,0.84">
                <span className="note__k mono">03</span>
                <span className="note__t mono">Structural battery</span>
                <span className="note__b">118 kWh · 900 V · part of the chassis, not carried by it.</span>
              </div>
              <div className="note" data-anchor="rearDrive" data-dx="-160" data-dy="70" data-at="0.44,0.54,0.76,0.84">
                <span className="note__k mono">04</span>
                <span className="note__t mono">Rear drive unit</span>
                <span className="note__b">2 × 350 kW motors with torque-vectoring.</span>
              </div>
              <div className="note" data-anchor="frontDrive" data-dx="150" data-dy="90" data-at="0.44,0.54,0.76,0.84">
                <span className="note__k mono">05</span>
                <span className="note__t mono">Front drive unit</span>
                <span className="note__b">2 × 250 kW motors.</span>
              </div>
              <div className="note" data-anchor="suspFR" data-dx="140" data-dy="-70" data-at="0.48,0.58,0.76,0.84">
                <span className="note__k mono">06</span>
                <span className="note__t mono">Push-rod double wishbone</span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="aero"
          data-label="04 / Air"
          data-idx="04"
          data-len="230"
          aria-labelledby="aero-title"
        >
          <div className="stage story">
            <figure className="plate">
              <img
                src="/img/plate-aero.jpg"
                width={1920}
                height={1080}
                alt="APEX ONE in profile with airflow streamlines passing over the body."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="story__copy">
              <p className="mono mono--red" data-story-k="">
                04 / Aerodynamics
              </p>
              <h2 id="aero-title" className="h2" data-story-title="">
                Shaped
                <br />
                by the air.
              </h2>
              <p className="lede" data-story-p="">
                The body is not styled and then tested. It is grown from the flow around it.
              </p>
              <p className="mono mono--muted" data-story-p="">
                Illustrative flow visualisation
              </p>
            </div>
            <svg className="notes__svg" aria-hidden="true"></svg>
            <div className="notes" aria-hidden="true">
              <div className="note" data-anchor="splitter" data-dx="-30" data-dy="130" data-at="0.2,0.3,0.78,0.9">
                <span className="note__k mono">A</span>
                <span className="note__t mono">Front splitter</span>
                <span className="note__b">Seals the underbody and sets the stagnation point.</span>
              </div>
              <div className="note" data-anchor="roof" data-dx="40" data-dy="-120" data-at="0.34,0.44,0.78,0.9">
                <span className="note__k mono">B</span>
                <span className="note__t mono">Attached flow</span>
                <span className="note__b">Cd 0.28 · concept figure</span>
              </div>
              <div className="note" data-anchor="wing" data-dx="-80" data-dy="-110" data-at="0.46,0.56,0.8,0.92">
                <span className="note__k mono">C</span>
                <span className="note__t mono">Active rear wing</span>
                <span className="note__b">Up to 340 kg of load at 250 km/h.*</span>
              </div>
              <div className="note" data-anchor="diffuser" data-dx="-110" data-dy="70" data-at="0.56,0.66,0.8,0.92">
                <span className="note__k mono">D</span>
                <span className="note__t mono">Underbody diffuser</span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="light"
          data-label="05 / Mass"
          data-idx="05"
          data-len="230"
          aria-labelledby="light-title"
        >
          <div className="stage story story--right">
            <figure className="plate">
              <img
                src="/img/plate-chassis.jpg"
                width={1920}
                height={1080}
                alt="A translucent APEX ONE with the carbon monocoque and tubular structure highlighted."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="story__copy">
              <p className="mono mono--red" data-story-k="">
                05 / Lightweight architecture
              </p>
              <h2 id="light-title" className="h2" data-story-title="">
                Less mass.
                <br />
                More intent.
              </h2>
              <p className="lede" data-story-p="">
                A carbon monocoque carries the cabin, the battery and the suspension. Everything else is asked to justify its weight.
              </p>
              <ul className="specline" data-story-p="">
                <li>
                  <b>
                    1,180
                    <small> kg</small>
                  </b>
                  <span className="mono mono--muted">Kerb mass*</span>
                </li>
                <li>
                  <b>
                    78
                    <small> kg</small>
                  </b>
                  <span className="mono mono--muted">Monocoque*</span>
                </li>
                <li>
                  <b>
                    62,000
                    <small> Nm/°</small>
                  </b>
                  <span className="mono mono--muted">Torsional rigidity*</span>
                </li>
              </ul>
            </div>
            <svg className="notes__svg" aria-hidden="true"></svg>
            <div className="notes" aria-hidden="true">
              <div className="note" data-anchor="tub" data-dx="-170" data-dy="-90" data-at="0.2,0.3,0.78,0.9">
                <span className="note__k mono">A</span>
                <span className="note__t mono">Carbon tub</span>
                <span className="note__b">Autoclave-cured, 1.3 mm skins over a honeycomb core.</span>
              </div>
              <div className="note" data-anchor="chassis" data-dx="-150" data-dy="-120" data-at="0.34,0.44,0.78,0.9">
                <span className="note__k mono">B</span>
                <span className="note__t mono">Roll structure</span>
                <span className="note__b">Part of the tub, not bolted to it.</span>
              </div>
              <div className="note" data-anchor="suspFR" data-dx="-120" data-dy="100" data-at="0.46,0.56,0.8,0.92">
                <span className="note__k mono">C</span>
                <span className="note__t mono">Titanium hardpoints</span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="electric"
          data-label="06 / Power"
          data-idx="06"
          data-len="260"
          aria-labelledby="electric-title"
        >
          <div className="stage story">
            <figure className="plate">
              <img
                src="/img/plate-power.jpg"
                width={1920}
                height={1080}
                alt="A translucent APEX ONE highlighting the battery, drive units and high-voltage harness."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="story__copy">
              <p className="mono mono--red" data-story-k="">
                06 / Electric performance
              </p>
              <h2 id="electric-title" className="h2" data-story-title="">
                Instant response.
                <br />
                Total control.
              </h2>
              <p className="lede" data-story-p="">
                Four motors, one battery, and a controller that decides torque at every wheel a thousand times a second.
              </p>
              <p className="mono mono--muted" data-story-p="">
                Illustrative power-flow visualisation
              </p>
            </div>
            <svg className="notes__svg" aria-hidden="true"></svg>
            <div className="notes" aria-hidden="true">
              <div className="note" data-anchor="battery" data-dx="160" data-dy="110" data-at="0.18,0.28,0.84,0.92">
                <span className="note__k mono">A</span>
                <span className="note__t mono">118 kWh · 900 V</span>
                <span className="note__b">Structural pack, cooled through the floor.</span>
              </div>
              <div className="note" data-anchor="frontDrive" data-dx="150" data-dy="-80" data-at="0.34,0.44,0.84,0.92">
                <span className="note__k mono">B</span>
                <span className="note__t mono">Front axle · 2 × 250 kW</span>
              </div>
              <div className="note" data-anchor="rearDrive" data-dx="-170" data-dy="-60" data-at="0.46,0.56,0.84,0.92">
                <span className="note__k mono">C</span>
                <span className="note__t mono">Rear axle · 2 × 350 kW</span>
                <span className="note__b">Total 1,200 kW.</span>
              </div>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="performance"
          data-label="07 / Performance"
          data-idx="07"
          data-len="190"
          aria-labelledby="performance-title"
        >
          <div className="stage perf">
            <figure className="plate">
              <img
                src="/img/plate-front.jpg"
                width={1920}
                height={1080}
                alt="APEX ONE seen head-on, low and wide."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="perf__head">
              <p className="mono mono--red" data-perf-k="">
                07 / Performance
              </p>
              <h2 id="performance-title" className="h2" data-perf-title="">
                Numbers,
                <br />
                read like an instrument.
              </h2>
            </div>
            <ul className="metrics">
              <li className="metric" data-metric="" data-value="2.1" data-dec="1">
                <p className="metric__n">
                  <span className="metric__v" data-count="">
                    2.1
                  </span>
                  <small className="metric__u" data-unit="">
                    s
                  </small>
                </p>
                <p className="metric__l mono" data-label="">
                  0–100 km/h
                </p>
                <p className="metric__s mono mono--muted" data-label="">
                  Launch, both axles
                </p>
              </li>
              <li className="metric" data-metric="" data-value="1200" data-dec="0" data-group="1">
                <p className="metric__n">
                  <span className="metric__v" data-count="">
                    1,200
                  </span>
                  <small className="metric__u" data-unit="">
                    kW
                  </small>
                </p>
                <p className="metric__l mono" data-label="">
                  Maximum power
                </p>
                <p className="metric__s mono mono--muted" data-label="">
                  Four motors combined
                </p>
              </li>
              <li className="metric" data-metric="" data-value="350" data-dec="0">
                <p className="metric__n">
                  <span className="metric__v" data-count="">
                    350
                  </span>
                  <small className="metric__u" data-unit="">
                    km/h
                  </small>
                </p>
                <p className="metric__l mono" data-label="">
                  Maximum speed
                </p>
                <p className="metric__s mono mono--muted" data-label="">
                  Electronically limited
                </p>
              </li>
              <li className="metric" data-metric="" data-value="650" data-dec="0">
                <p className="metric__n">
                  <span className="metric__v" data-count="">
                    650
                  </span>
                  <small className="metric__u" data-unit="">
                    km
                  </small>
                </p>
                <p className="metric__l mono" data-label="">
                  Target range
                </p>
                <p className="metric__s mono mono--muted" data-label="">
                  Design target, WLTP-style
                </p>
              </li>
            </ul>
            <div className="perf__foot">
              <span className="perf__rule" data-perf-rule=""></span>
              <p className="mono mono--muted" data-perf-note="">
                Concept specifications. Illustrative figures for a fictional vehicle — not independently verified.
              </p>
            </div>
          </div>
        </section>
        <section className="chapter chapter--hx" id="exterior" data-label="08 / Design" data-idx="08" aria-labelledby="exterior-title">
          <div className="stage hx">
            <div className="hx__head">
              <p className="mono mono--red">08 / Design</p>
              <h2 id="exterior-title" className="h2">
                Four views.
                <br />
                One decision.
              </h2>
              <p className="mono mono--muted hx__hint" aria-hidden="true">
                Keep scrolling →
              </p>
            </div>
            <div className="hx__track" data-hx-track="">
              <article className="panel" data-panel="" data-cursor="explore">
                <div className="panel__img">
                  <img
                    src="/img/ex-front.jpg"
                    width={1600}
                    height={1000}
                    alt="APEX ONE front detail: the lamp blade and low splitter."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="panel__txt">
                  <p className="mono mono--red">Front</p>
                  <h3 className="h3">A lamp blade, not a headlight.</h3>
                  <p className="body">The lighting signature is a 6 mm blade that doubles as the leading edge of the airflow.</p>
                </div>
              </article>
              <article className="panel" data-panel="" data-cursor="explore">
                <div className="panel__img">
                  <img
                    src="/img/ex-side.jpg"
                    width={1600}
                    height={1000}
                    alt="APEX ONE in profile: long wheelbase, short overhangs and the side channel."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="panel__txt">
                  <p className="mono mono--red">Side</p>
                  <h3 className="h3">Proportion is the finish.</h3>
                  <p className="body">
                    A 2,780 mm wheelbase, 255 mm of overhang at each end and a roofline that peaks over the driver's shoulder.
                  </p>
                </div>
              </article>
              <article className="panel" data-panel="" data-cursor="explore">
                <div className="panel__img">
                  <img
                    src="/img/ex-rear.jpg"
                    width={1600}
                    height={1000}
                    alt="APEX ONE rear: full-width light blade, carbon diffuser and wing."
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="panel__txt">
                  <p className="mono mono--red">Rear</p>
                  <h3 className="h3">One line of light.</h3>
                  <p className="body">
                    The tail is a single illuminated element above a diffuser that finishes the airflow the body began.
                  </p>
                </div>
              </article>
              <article className="panel panel--mat" data-panel="" data-cursor="explore">
                <div className="panel__mats">
                  <figure>
                    <img
                      src="/img/mat-carbon.jpg"
                      width={900}
                      height={900}
                      alt="Close-up of woven carbon fibre bodywork."
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="mono mono--muted">Carbon · Twill 2×2</figcaption>
                  </figure>
                  <figure>
                    <img
                      src="/img/mat-wheel.jpg"
                      width={900}
                      height={900}
                      alt="Close-up of a machined APEX ONE wheel and red brake caliper."
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="mono mono--muted">Forged · Machined</figcaption>
                  </figure>
                  <figure>
                    <img
                      src="/img/mat-lamp.jpg"
                      width={900}
                      height={900}
                      alt="Close-up of the LED lamp blade and painted bodywork."
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="mono mono--muted">Paint · Clear-coated</figcaption>
                  </figure>
                </div>
                <div className="panel__txt">
                  <p className="mono mono--red">Materials</p>
                  <h3 className="h3">Surfaces you can read.</h3>
                  <p className="body">
                    Exposed carbon, machined titanium and a lacquer 80 µm deep. Nothing is hidden because nothing needs to be.
                  </p>
                </div>
              </article>
            </div>
            <div className="hx__bar" aria-hidden="true">
              <i data-hx-bar=""></i>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="interior"
          data-label="09 / Cabin"
          data-idx="09"
          data-len="300"
          aria-labelledby="interior-title"
        >
          <div className="stage cabin">
            <figure className="plate">
              <img
                src="/img/plate-cabin.jpg"
                width={1920}
                height={1080}
                alt="The APEX ONE cockpit from the driver's seat: a single display, a carbon steering wheel and warm ambient lighting."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="cabin__copy">
              <p className="mono mono--red" data-cabin-k="">
                09 / Cabin
              </p>
              <h2 id="interior-title" className="h2" data-cabin-title="">
                Inside,
                <br />
                the volume drops.
              </h2>
              <p className="lede" data-cabin-p="">
                A cockpit drawn around one person. One display. Controls machined from billet titanium. Nothing that does not help you
                drive.
              </p>
              <ul className="matlist" data-cabin-p="">
                <li>
                  <span className="mono mono--muted">Tub</span>
                  <b>Exposed carbon</b>
                </li>
                <li>
                  <span className="mono mono--muted">Seats</span>
                  <b>Alcantara & leather</b>
                </li>
                <li>
                  <span className="mono mono--muted">Controls</span>
                  <b>Anodised titanium</b>
                </li>
                <li>
                  <span className="mono mono--muted">Light</span>
                  <b>Warm, indirect</b>
                </li>
              </ul>
            </div>
          </div>
        </section>
        <section className="chapter chapter--flow" id="specs" data-label="10 / Data" data-idx="10" aria-labelledby="specs-title">
          <div className="specs">
            <header className="specs__head">
              <p className="mono mono--red">10 / Performance & engineering</p>
              <h2 id="specs-title" className="h2">
                The full sheet.
              </h2>
              <p className="body">
                Concept specifications for a fictional vehicle. Figures are design targets, illustrative and unverified.
              </p>
            </header>
            <div className="specs__grid">
              <section aria-labelledby="sp-pt">
                <h3 id="sp-pt" className="mono mono--muted">
                  Powertrain
                </h3>
                <dl>
                  <div>
                    <dt>Layout</dt>
                    <dd>Four motors, torque-vectored</dd>
                  </div>
                  <div>
                    <dt>Peak power</dt>
                    <dd>1,200 kW (1,610 hp)</dd>
                  </div>
                  <div>
                    <dt>Peak torque</dt>
                    <dd>2,100 N·m</dd>
                  </div>
                  <div>
                    <dt>Battery</dt>
                    <dd>118 kWh · 900 V structural</dd>
                  </div>
                  <div>
                    <dt>Charging</dt>
                    <dd>Up to 400 kW DC</dd>
                  </div>
                </dl>
              </section>
              <section aria-labelledby="sp-ch">
                <h3 id="sp-ch" className="mono mono--muted">
                  Chassis
                </h3>
                <dl>
                  <div>
                    <dt>Monocoque</dt>
                    <dd>Carbon fibre, 78 kg</dd>
                  </div>
                  <div>
                    <dt>Suspension</dt>
                    <dd>Push-rod double wishbone</dd>
                  </div>
                  <div>
                    <dt>Brakes</dt>
                    <dd>Carbon-ceramic, 410 mm</dd>
                  </div>
                  <div>
                    <dt>Wheels</dt>
                    <dd>F 20″ · R 21″ forged</dd>
                  </div>
                  <div>
                    <dt>Kerb mass</dt>
                    <dd>1,180 kg</dd>
                  </div>
                </dl>
              </section>
              <section aria-labelledby="sp-ae">
                <h3 id="sp-ae" className="mono mono--muted">
                  Aerodynamics
                </h3>
                <dl>
                  <div>
                    <dt>Drag coefficient</dt>
                    <dd>0.28 Cd</dd>
                  </div>
                  <div>
                    <dt>Downforce</dt>
                    <dd>340 kg @ 250 km/h</dd>
                  </div>
                  <div>
                    <dt>Rear wing</dt>
                    <dd>Active, three modes</dd>
                  </div>
                  <div>
                    <dt>Underbody</dt>
                    <dd>Sealed floor, diffuser</dd>
                  </div>
                </dl>
              </section>
              <section aria-labelledby="sp-dm">
                <h3 id="sp-dm" className="mono mono--muted">
                  Dimensions
                </h3>
                <dl>
                  <div>
                    <dt>Length</dt>
                    <dd>4,600 mm</dd>
                  </div>
                  <div>
                    <dt>Width</dt>
                    <dd>2,080 mm</dd>
                  </div>
                  <div>
                    <dt>Height</dt>
                    <dd>1,030 mm</dd>
                  </div>
                  <div>
                    <dt>Wheelbase</dt>
                    <dd>2,780 mm</dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>
        </section>
        <section
          className="chapter chapter--pin"
          id="intermission"
          data-label="—"
          data-idx="11"
          data-len="150"
          aria-labelledby="inter-title"
        >
          <div className="stage inter">
            <figure className="plate">
              <img
                src="/img/plate-tail.jpg"
                width={1920}
                height={1080}
                alt="Only the red light blade of APEX ONE glows in a nearly black studio."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <h2 id="inter-title" className="display inter__title" data-inter-title="">
              EVERYTHING ELSE
              <br />
              IS NOISE.
            </h2>
          </div>
        </section>
        <section
          className="chapter chapter--pin chapter--lap"
          id="final"
          data-label="11 / Future"
          data-idx="11"
          data-len="230"
          aria-labelledby="final-title"
        >
          <div className="stage final">
            <figure className="plate">
              <img
                src="/img/plate-final.jpg"
                width={1920}
                height={1080}
                alt="APEX ONE in a dramatic three-quarter studio composition."
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="final__copy">
              <h2 id="final-title" className="display final__title" data-final-title="">
                THE NEXT LIMIT
                <br />
                IS YOURS TO DEFINE.
              </h2>
              <p className="lede" data-final-p="">
                Discover a new standard of electric performance.
              </p>
              <div className="final__cta" data-final-cta="">
                <button className="btn btn--primary" type="button" data-open="configurator" data-magnetic="">
                  <span>Configure APEX ONE</span>
                </button>{" "}
                <button className="btn btn--line" type="button" data-open="register" data-magnetic="">
                  <span>Register your interest</span>
                </button>
              </div>
            </div>
            <p className="final__sig mono mono--muted" data-final-sig="">
              APEX AUTOMOTIVE · MMXXVI
            </p>
          </div>
        </section>
      </main>
      <footer className="site-footer" id="footer">
        <div className="foot__top">
          <p className="foot__brand display" aria-label="APEX Automotive">
            APEX
          </p>
          <p className="foot__state lede">
            Engineered beyond limits. A fictional concept for a fictional marque — built to be looked at slowly.
          </p>
        </div>
        <div className="foot__cols">
          <nav aria-label="Footer">
            <h2 className="mono mono--muted">Explore</h2>
            <ul>
              <li>
                <a href="#form" data-scroll="">
                  Vehicle
                </a>
              </li>
              <li>
                <a href="#assembly" data-scroll="">
                  Engineering
                </a>
              </li>
              <li>
                <a href="#performance" data-scroll="">
                  Performance
                </a>
              </li>
              <li>
                <a href="#exterior" data-scroll="">
                  Discover
                </a>
              </li>
            </ul>
          </nav>
          <div>
            <h2 className="mono mono--muted">Reserve</h2>
            <ul>
              <li>
                <button type="button" className="link-line" data-open="configurator">
                    APEX ONE
                </button>
              </li>
              <li> 
                <button type="button" className="link-line" data-open="register">
                  Register your interest
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mono mono--muted">Experience</h2>
            <ul>
              <li>
                <button type="button" className="link-line" data-lite-toggle="" aria-pressed="false">
                  Lite mode: <span data-lite-state="">Off</span>
                </button>
              </li>
              <li>
                <button type="button" className="link-line" data-open="legal">
                  Legal & privacy
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="foot__base mono mono--muted">
          <span>© 2026 APEX AUTOMOTIVE. Fictional brand — concept study.</span> <span>All specifications are illustrative.</span>{" "}
          <a href="#hero" data-scroll="" className="link-line">
            Back to top ↑
          </a>
        </div>
      </footer>
      <aside id="configurator" className="panel-dlg" role="dialog" aria-modal="true" aria-labelledby="cfg-title" hidden>
        <div className="panel-dlg__scrim"></div>
        <div className="stage-drag" data-drag-config="" data-cursor="drag"></div>
        <div className="panel-dlg__stagehint mono mono--muted" aria-hidden="true">
          <i></i>
          <span>Drag the car to rotate</span>
        </div>
        <div className="panel-dlg__body">
          <header className="dlg-head">
            <p className="mono mono--red">Configurator · prototype</p>
            <button type="button" className="icon-btn" data-close="" aria-label="Close configurator">
              <span aria-hidden="true">✕</span>
            </button>
          </header>
          <h2 id="cfg-title" className="h2 cfg__title">
            Configure
            <br />
            APEX ONE.
          </h2>
          <p className="body">
            Live in the scene behind this panel. Paint and view update in real time; this is a visual prototype, not an order.
          </p>
          <fieldset className="cfg__group">
            <legend className="mono mono--muted">Paint</legend>
            <div className="swatches" role="radiogroup" aria-label="Paint colour">
              <button
                type="button"
                role="radio"
                aria-checked="true"
                className="swatch"
                data-paint="graphite"
                style={{ "--c": "#2e3339" } as CSSProperties}
              >
                <i></i>
                <span>Graphite</span>
              </button>{" "}
              <button
                type="button"
                role="radio"
                aria-checked="false"
                className="swatch"
                data-paint="titanium"
                style={{ "--c": "#aeb4bb" } as CSSProperties}
              >
                <i></i>
                <span>Titanium</span>
              </button>{" "}
              <button
                type="button"
                role="radio"
                aria-checked="false"
                className="swatch"
                data-paint="obsidian"
                style={{ "--c": "#090a0c" } as CSSProperties}
              >
                <i></i>
                <span>Obsidian</span>
              </button>{" "}
              <button
                type="button"
                role="radio"
                aria-checked="false"
                className="swatch"
                data-paint="red"
                style={{ "--c": "#b5111b" } as CSSProperties}
              >
                <i></i>
                <span>Performance Red</span>
              </button>{" "}
              <button
                type="button"
                role="radio"
                aria-checked="false"
                className="swatch"
                data-paint="white"
                style={{ "--c": "#e5e3dc" } as CSSProperties}
              >
                <i></i>
                <span>Studio White</span>
              </button>
            </div>
            <p className="cfg__chosen mono" aria-live="polite">
              <span className="mono--muted">Selected</span>
              <b data-paint-name="">Graphite</b>
            </p>
          </fieldset>
          <fieldset className="cfg__group">
            <legend className="mono mono--muted">View</legend>
            <div className="chips" role="group" aria-label="Camera view">
              <button type="button" className="chip" data-view="front34" aria-pressed="true">
                Front ¾
              </button>{" "}
              <button type="button" className="chip" data-view="side" aria-pressed="false">
                Side
              </button>{" "}
              <button type="button" className="chip" data-view="rear34" aria-pressed="false">
                Rear ¾
              </button>{" "}
              <button type="button" className="chip" data-view="top" aria-pressed="false">
                Top
              </button>
            </div>
            <label className="cfg__rotate">
              <span className="mono mono--muted">Rotate</span>
              <input readOnly type="range" min={-180} max={180} step={1} value="0" data-rotate="" aria-label="Rotate vehicle, degrees" />
            </label>
          </fieldset>
          <dl className="cfg__sum">
            <div>
              <dt>Powertrain</dt>
              <dd>Quad motor · 1,200 kW</dd>
            </div>
            <div>
              <dt>Battery</dt>
              <dd>118 kWh</dd>
            </div>
            <div>
              <dt>Edition</dt>
              <dd>Launch concept 001</dd>
            </div>
          </dl>
          <div className="cfg__actions">
            <button type="button" className="btn btn--primary" data-open="register" data-from-config="">
              <span>Register with this spec</span>
            </button>
          </div>
          <p className="mono mono--muted cfg__note">Prototype · no order is created and nothing is sent.</p>
        </div>
      </aside>
      <dialog id="register" className="dlg" aria-labelledby="reg-title">
        <form className="reg" method="dialog" noValidate data-reg-form="">
          <header className="dlg-head">
            <p className="mono mono--red">Register your interest</p>
            <button type="button" className="icon-btn" data-close="" aria-label="Close">
              <span aria-hidden="true">✕</span>
            </button>
          </header>
          <h2 id="reg-title" className="h2 reg__title">
            Be first
            <br />
            to know.
          </h2>
          <p className="body">
            Tell us who you are. This prototype validates your details but is not connected to a server — it will say so plainly.
          </p>
          <div className="field">
            <label htmlFor="reg-name" className="mono">
              Full name
            </label>
            <input id="reg-name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} />
            <p className="field__err" data-err="name" role="alert"></p>
          </div>
          <div className="field">
            <label htmlFor="reg-email" className="mono">
              Email
            </label>
            <input id="reg-email" name="email" type="email" autoComplete="email" required maxLength={120} inputMode="email" />
            <p className="field__err" data-err="email" role="alert"></p>
          </div>
          <div className="field">
            <label htmlFor="reg-country" className="mono">
              Country / region
            </label>
            <select id="reg-country" name="country" required autoComplete="country-name">
              <option value="">Select…</option>
              <option>Australia</option>
              <option>Canada</option>
              <option>France</option>
              <option>Germany</option>
              <option>India</option>
              <option>Italy</option>
              <option>Japan</option>
              <option>Netherlands</option>
              <option>Saudi Arabia</option>
              <option>Singapore</option>
              <option>Switzerland</option>
              <option>United Arab Emirates</option>
              <option>United Kingdom</option>
              <option>United States</option>
              <option>Other</option>
            </select>
            <p className="field__err" data-err="country" role="alert"></p>
          </div>
          <div className="field field--check">
            <input id="reg-consent" name="consent" type="checkbox" required />
            <label htmlFor="reg-consent">
              I agree to be contacted about APEX ONE. <span className="mono mono--muted">(Prototype: nothing is stored or sent.)</span>
            </label>
            <p className="field__err" data-err="consent" role="alert"></p>
          </div>
          <input type="hidden" name="paint" value="Graphite" data-reg-paint="" />
          <div className="reg__actions">
            <button type="submit" className="btn btn--primary">
              <span>Submit</span>
            </button>
          </div>
          <div className="reg__result" data-reg-result="" role="status" aria-live="polite" hidden></div>
        </form>
      </dialog>
      <dialog id="legal" className="dlg" aria-labelledby="legal-title">
        <div className="reg">
          <header className="dlg-head">
            <p className="mono mono--red">Legal & privacy</p>
            <button type="button" className="icon-btn" data-close="" aria-label="Close">
              <span aria-hidden="true">✕</span>
            </button>
          </header>
          <h2 id="legal-title" className="h3">
            About this site
          </h2>
          <p className="body">
            APEX AUTOMOTIVE and APEX ONE are fictional. The vehicle is a conceptual design study rendered in real time from procedural
            geometry. Every performance and engineering figure is illustrative and has not been independently verified.
          </p>
          <h3 className="h3" style={{ marginTop: "1.4rem" }}>
            Privacy
          </h3>
          <p className="body">
            This site sets no tracking cookies and sends no analytics. The only thing it stores, in your own browser, is your optional “Lite
            mode” preference. The registration form is a prototype and does not transmit or save what you type.
          </p>
        </div>
      </dialog>
      <div className="curtain" aria-hidden="true"></div>
      <div className="cursor" aria-hidden="true">
        <i className="cursor__dot"></i>
        <span className="cursor__ring">
          <b className="cursor__label mono"></b>
        </span>
      </div>
    </>
  );
}
