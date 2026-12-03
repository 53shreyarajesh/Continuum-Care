import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { useTitle } from '../components/ui';
import { PHOTOS } from '../content/photoCredits';
import { LAKESIDE, ORGANIZATIONS } from '../providers/lakeside/directory';

/** Pause the looping parts of the signature while they are off screen. */
function usePauseOffscreen<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('is-paused', !entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function Home() {
  useTitle('');
  const art = usePauseOffscreen<HTMLDivElement>();
  const clinics = ORGANIZATIONS.filter((o) => o.parentId === LAKESIDE.id);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <h1 id="hero-title" className="display">
              Your care team, closer than the waiting room
            </h1>
            <p className="hero-lede">
              Tell your doctor how you have been feeling a few days before your visit, in a few taps. They read it before you arrive, so
              your time together goes to what matters.
            </p>
            <p className="hero-lede hero-lede-2">Coming home from the hospital? CareLink turns your discharge papers into simple steps for each day.</p>
            <div className="hero-actions">
              <Link className="btn" to="/signup">
                Create your account
              </Link>
              <Link className="arrow-link" to="/about">
                See how it works
                <Icon name="arrowRight" />
              </Link>
            </div>
          </div>

          <div className="hero-art" ref={art}>
            <figure className="hero-photo">
              <img
                src={PHOTOS.listeningCouch.src}
                srcSet={`${PHOTOS.listeningCouch.small} 900w, ${PHOTOS.listeningCouch.src} 1800w`}
                sizes="(min-width: 1080px) 46vw, 100vw"
                width={PHOTOS.listeningCouch.width}
                height={PHOTOS.listeningCouch.height}
                alt={PHOTOS.listeningCouch.alt}
                fetchPriority="high"
              />
            </figure>

            <svg className="hero-link hero-link-wide" viewBox="0 0 640 600" aria-hidden="true" focusable="false">
              <g transform="translate(44 470)">
                <circle className="ring" r="92" />
                <circle className="ring" r="92" />
                <circle className="ring" r="92" />
              </g>
              <path className="dots" d="M44 470 C 84 372, 118 452, 156 372" />
              <circle cx="44" cy="470" r="13" className="node" />
            </svg>

            <svg className="hero-link hero-link-narrow" viewBox="0 0 64 240" aria-hidden="true" focusable="false">
              <g transform="translate(24 26)">
                <circle className="ring" r="36" />
                <circle className="ring" r="36" />
                <circle className="ring" r="36" />
              </g>
              <path className="dots" d="M24 26 C 24 130, 30 176, 64 176" />
              <circle cx="24" cy="26" r="10" className="node" />
            </svg>

            <p className="hero-origin">
              <strong>Your kitchen table</strong>
              <span>Sunday, 7:12 pm</span>
            </p>

            <aside className="prep-card" aria-label="Example of a visit prep summary">
              <p className="prep-card-head">
                <span className="label">Example visit prep</span>
                <span className="meta">For Monday, 9:40 am</span>
              </p>
              <ul>
                <li style={{ ['--i' as string]: 0 }}>Belly pain 3 of 10, down from 6 last week</li>
                <li style={{ ['--i' as string]: 1 }}>No fever since Thursday</li>
                <li style={{ ['--i' as string]: 2 }}>Wants to ask: when can I drive again?</li>
              </ul>
              <p className="prep-card-read" style={{ ['--i' as string]: 3 }}>
                <Icon name="checkCircle" />
                Read by Dr. Imani Okafor, Monday 8:05 am
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section className="benefits" aria-labelledby="benefits-title">
        <div className="wrap benefits-grid">
          <div className="benefits-intro">
            <h2 id="benefits-title">What changes for you</h2>
            <p>The same doctor and the same hospital. Less time catching up, more time on what you came in for.</p>
          </div>
          <ul className="benefit-list">
            <li>
              <h3>Less waiting</h3>
              <p>Answer the routine questions at home, whenever suits you. Your visit starts where your notes end, not with a clipboard.</p>
            </li>
            <li>
              <h3>Visits that start prepared</h3>
              <p>Your doctor reads your symptoms, pain levels and questions before you arrive, including the ones that are hard to say out loud.</p>
            </li>
            <li>
              <h3>Booking without phone tag</h3>
              <p>See open times with your own doctor and book in a few taps. When you are referred to a specialist, the referral waits in CareLink until it is booked.</p>
            </li>
            <li>
              <h3>Your records in one place</h3>
              <p>Visit summaries, medications, insurance, referrals and scans, together and easy to find, for you and the doctors you see.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="recovery-story" aria-labelledby="recovery-title">
        <div className="wrap recovery-grid">
          <div className="recovery-copy">
            <p className="label">After a hospital stay</p>
            <h2 id="recovery-title">Your discharge papers, one day at a time</h2>
            <p>
              Leaving the hospital usually means a stack of instructions and a lot to remember. CareLink turns them into a short list for each
              day: what to take and when, how to look after your incision, how far to walk.
            </p>
            <p>
              Each evening a two-minute check-in asks how you are doing. If something looks off, like a fever or pain that keeps climbing, your
              care team hears about it the same day, and you are told exactly who to call.
            </p>
          </div>

          <div className="today-sample" role="group" aria-label="Example of a day in a recovery plan">
            <div className="today-sample-head">
              <p className="label">Day 11 of recovery</p>
              <p className="today-sample-title">Recovering from appendix surgery</p>
              <p className="meta">From Dr. Daniel Reyes, General Surgery</p>
            </div>
            <ol>
              <li className="is-done">
                <span className="tick" aria-hidden="true">
                  <Icon name="check" size={16} />
                </span>
                <span>
                  <strong>Take levothyroxine with water</strong>
                  <span className="meta">Morning, 30 to 60 minutes before breakfast</span>
                </span>
                <span className="visually-hidden">Done</span>
              </li>
              <li className="is-done">
                <span className="tick" aria-hidden="true">
                  <Icon name="check" size={16} />
                </span>
                <span>
                  <strong>Look at your three small cuts</strong>
                  <span className="meta">Clean and dry is good</span>
                </span>
                <span className="visually-hidden">Done</span>
              </li>
              <li>
                <span className="tick" aria-hidden="true" />
                <span>
                  <strong>Walk for 10 to 15 minutes</strong>
                  <span className="meta">Midday, around the block</span>
                </span>
              </li>
              <li>
                <span className="tick" aria-hidden="true" />
                <span>
                  <strong>Nothing heavier than 10 pounds</strong>
                  <span className="meta">About a gallon of milk</span>
                </span>
              </li>
              <li>
                <span className="tick" aria-hidden="true" />
                <span>
                  <strong>Take your temperature and check in</strong>
                  <span className="meta">Evening, two minutes</span>
                </span>
              </li>
            </ol>
            <p className="today-sample-foot">
              <Icon name="activity" />
              Yesterday’s check-in: pain 2 of 10, 98.9°F. Seen by Dr. Reyes’s team.
            </p>
          </div>
        </div>
      </section>

      <section className="hospital-band" aria-labelledby="hospital-title">
        <div className="wrap hospital-grid">
          <figure className="hospital-photo">
            <img
              src={PHOTOS.brightAtrium.small}
              srcSet={`${PHOTOS.brightAtrium.small} 900w, ${PHOTOS.brightAtrium.src} 1800w`}
              sizes="(min-width: 1080px) 55vw, 100vw"
              width={PHOTOS.brightAtrium.width}
              height={PHOTOS.brightAtrium.height}
              alt={PHOTOS.brightAtrium.alt}
              loading="lazy"
            />
          </figure>
          <div className="hospital-copy">
            <p className="label">Now connecting</p>
            <h2 id="hospital-title">Patients of {LAKESIDE.name}</h2>
            <p>
              And its clinics, {clinics.map((c) => c.shortName).join(' and ')}. If you get care there, your appointments, doctors and records
              are ready for you as soon as you sign up.
            </p>
            <address className="hospital-address">
              <span>{LAKESIDE.address.line1}</span>
              <span>
                {LAKESIDE.address.city}, {LAKESIDE.address.state} {LAKESIDE.address.zip}
              </span>
              <a href={`tel:${LAKESIDE.phone.replace(/\D/g, '')}`}>{LAKESIDE.phone}</a>
            </address>
            <div className="hospital-actions">
              <Link className="btn" to="/signup">
                Create your account
              </Link>
              <Link className="arrow-link" to="/contact">
                Get care somewhere else? Tell us where
                <Icon name="arrowRight" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
