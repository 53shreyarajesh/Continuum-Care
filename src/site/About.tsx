import { Link } from 'react-router';
import { Icon, type IconName } from '../components/Icon';
import { useTitle } from '../components/ui';
import { PHOTOS } from '../content/photoCredits';

const STEPS = [
  {
    when: 'Any day',
    title: 'Create your account and connect to your provider',
    text: 'Sign up with the details your hospital already has: name, date of birth, and the hospital or clinic you visit. We match you to your record there, so your doctor and appointments appear on their own.',
  },
  {
    when: '3 to 7 days before a visit',
    title: 'Share how you are feeling',
    text: 'My Visit Prep asks simple questions: yes or no, and pain from 0 to 10. If an answer needs a closer look, it asks a little more. There is room to say it in your own words, too.',
  },
  {
    when: 'Visit day',
    title: 'Meet your doctor prepared',
    text: 'Your doctor has already read an organized summary, with anything that needs attention at the top. The visit starts on the part that matters to you.',
  },
];

const PROMISES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'lock', title: 'Private between you and your care team', text: 'Your answers go to the doctors and nurses at your own hospital or clinic. Nobody else reads them.' },
  { icon: 'shield', title: 'Protected in transit and in storage', text: 'Everything you send is encrypted on the way and while it is stored, and your account signs out when you close the browser.' },
  { icon: 'heart', title: 'Never sold, never used for advertising', text: 'We do not sell your information or share it with advertisers. CareLink is paid for by the hospitals and clinics that use it.' },
  { icon: 'users', title: 'You choose who else sees it', text: 'Referrals share only what the next doctor needs, and only after you are referred.' },
  { icon: 'download', title: 'Yours to take with you', text: 'You can download your records or close your account at any time from Settings.' },
];

export function About() {
  useTitle('How it works');
  return (
    <>
      <section className="page-intro" aria-labelledby="about-title">
        <div className="wrap">
          <h1 id="about-title">How CareLink works</h1>
          <p className="lede">
            Most of a short appointment goes to catching up. CareLink moves the catching up to the days before, so the time in the room goes to
            you.
          </p>
          <p className="intro-actions">
            <Link className="btn" to="/signup">
              Create your account
            </Link>
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="week-title">
        <div className="wrap">
          <h2 id="week-title">Three steps, about one week</h2>
          <ol className="week">
            {STEPS.map((s) => (
              <li key={s.title}>
                <span className="week-node" aria-hidden="true" />
                <p className="when">{s.when}</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-ground" aria-labelledby="protect-title">
        <div className="wrap about-split">
          <div className="about-copy">
            <h2 id="protect-title">How your information is protected</h2>
            <p>Health information is personal. These are the rules CareLink is built around.</p>
            <ul className="promise-list">
              {PROMISES.map((p) => (
                <li key={p.title}>
                  <Icon name={p.icon} />
                  <p>
                    <strong>{p.title}</strong>
                    <span>{p.text}</span>
                  </p>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 20 }}>
              The details are in our <Link to="/privacy">privacy notice</Link>.
            </p>
          </div>
          <figure className="about-side about-photo">
            <img
              src={PHOTOS.clinicConversation.small}
              srcSet={`${PHOTOS.clinicConversation.small} 900w, ${PHOTOS.clinicConversation.src} 1800w`}
              sizes="(min-width: 1024px) 38vw, 100vw"
              width={PHOTOS.clinicConversation.width}
              height={PHOTOS.clinicConversation.height}
              alt={PHOTOS.clinicConversation.alt}
              loading="lazy"
            />
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="wrap about-split">
          <figure className="about-side about-photo why-photo">
            <img
              src={PHOTOS.handOnArm.small}
              srcSet={`${PHOTOS.handOnArm.small} 900w, ${PHOTOS.handOnArm.src} 1800w`}
              sizes="(min-width: 1024px) 38vw, 100vw"
              width={PHOTOS.handOnArm.width}
              height={PHOTOS.handOnArm.height}
              alt={PHOTOS.handOnArm.alt}
              loading="lazy"
            />
          </figure>
          <div className="about-copy why-copy">
            <h2 id="why-title">Why CareLink exists</h2>
            <p>
              People leave the hospital with a stack of papers and a head full of instructions, often on the hardest day of their year. A week
              later the details have blurred: which pill, how far to walk, which kind of pain is normal. Too many end up back in the emergency room
              for something a phone call could have caught.
            </p>
            <p>
              Regular visits have the opposite problem. Fifteen minutes goes quickly, and the question you meant to ask comes back to you in the
              parking lot.
            </p>
            <p>
              CareLink keeps the thread between visits. Your doctor’s instructions become a plan for each day, your care team hears early when
              something looks off, and every visit starts with your doctor already knowing how you have been.
            </p>
          </div>
        </div>
      </section>

      <section className="closing-band" aria-labelledby="close-title">
        <div className="wrap">
          <div>
            <h2 id="close-title">Ready before your next visit?</h2>
            <p>It takes about three minutes to create your account. Have your date of birth and your hospital or clinic’s name handy.</p>
          </div>
          <Link className="btn" to="/signup">
            Create your account
          </Link>
        </div>
      </section>
    </>
  );
}
