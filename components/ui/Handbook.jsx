'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore } from '@/lib/store';
import { WORLDS, WORLD_BY_ID } from '@/data/worlds';
import { PROFILE, SECTIONS } from '@/data/profile';
import { Avatar, IconArrow, IconClose } from './Icons';

// ---------- one small component per section ----------

function Home({ data }) {
  return (
    <>
      <div className="id-card hb-anim">
        <div className="id-photo">
          <Avatar />
        </div>
        <div>
          <h3>{PROFILE.name}</h3>
          <p className="id-role">{PROFILE.role}</p>
          <p className="id-status">
            <i /> {PROFILE.status}
          </p>
          <p className="id-note">{PROFILE.statusNote}</p>
        </div>
      </div>
      <ul className="bullets hb-anim">
        {data.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      {data.stats && (
        <div className="stats hb-anim">
          {data.stats.map((s) => (
            <div key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function About({ data }) {
  return (
    <>
      {data.paragraphs.map((p) => (
        <p key={p} className="para hb-anim">
          {p}
        </p>
      ))}
      <dl className="facts hb-anim">
        {data.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Projects({ data }) {
  return <div className="grid-2">{data.items.map((p, i) => (
    <article key={p.name} className="card hb-anim">
      <header>
        <span className="card-num">{String(i + 1).padStart(2, '0')}</span>
        <div>
          <h3>{p.name}</h3>
          <small>{p.kind}</small>
        </div>
      </header>
      <p>{p.text}</p>
      <ul className="chips">
        {p.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="card-links">
        <a href={p.live} target="_blank" rel="noreferrer">
          Live site <IconArrow />
        </a>
        <a href={p.code} target="_blank" rel="noreferrer">
          Code <IconArrow />
        </a>
      </div>
    </article>
  ))}</div>;
}

function Experience({ data }) {
  return (
    <ol className="timeline timeline-wide">
      {data.items.map((job) => (
        <li key={job.company} className="hb-anim">
          <span className="timeline-dot" />
          <p className="timeline-when">
            {job.when} · {job.where}
          </p>
          <h3>{job.role}</h3>
          <p className="timeline-company">{job.company}</p>
          <ul className="bullets">
            {job.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function Skills({ data }) {
  return (
    <div className="grid-2">
      {data.groups.map((g) => (
        <section key={g.name} className="skill-group skill-card hb-anim">
          <h3>{g.name}</h3>
          <ul className="chips chips-big">
            {g.items.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Journal({ data }) {
  return (
    <>
      <div className="grid-2">
        {data.posts.map((post) => (
          <article key={post.title} className="post post-card hb-anim">
            <small>
              {post.date} · {post.read} read
            </small>
            <h3>{post.title}</h3>
            <p>{post.text}</p>
          </article>
        ))}
      </div>
      <section className="skill-group hb-anim">
        <h3>Learning right now</h3>
        <ul className="chips chips-big">
          {data.learning.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Contact({ data }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };
  return (
    <>
      {data.paragraphs.map((p) => (
        <p key={p} className="para hb-anim">
          {p}
        </p>
      ))}
      {PROFILE.email && (
        <div className="mail hb-anim">
          <small>Email</small>
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <button className="btn btn-small" onClick={copy}>
            {copied ? 'Copied ✓' : 'Copy address'}
          </button>
        </div>
      )}
      <ul className="socials hb-anim">
        {PROFILE.socials.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noreferrer">
              <b>{s.label}</b>
              <span>{s.handle}</span>
              <IconArrow />
            </a>
          </li>
        ))}
      </ul>
      <p className="para para-small hb-anim">
        Based in {PROFILE.location}. Happy to work remote or on site.
      </p>
    </>
  );
}

const BODIES = {
  home: Home,
  about: About,
  projects: Projects,
  experience: Experience,
  skills: Skills,
  journal: Journal,
  contact: Contact,
};

// ---------- the panel ----------

export default function Handbook() {
  const ready = useStore((s) => s.ready);
  const mode = useStore((s) => s.mode);
  const active = useStore((s) => s.active);
  const flyTo = useStore((s) => s.flyTo);
  const takeOff = useStore((s) => s.takeOff);

  const open = ready && mode === 'landed' && !!active;
  const [shown, setShown] = useState(active || 'home');
  const panel = useRef();
  const veil = useRef();
  const scroller = useRef();

  useEffect(() => {
    if (active) setShown(active);
  }, [active]);

  // "Glass door" animation: the panel opens from the centre outwards like two
  // sliding glass doors, while the space behind it dims a little.
  useEffect(() => {
    const closed = 'inset(0% 50% 0% 50% round 28px)';
    const opened = 'inset(0% 0% 0% 0% round 28px)';
    const tl = gsap.timeline();
    if (open) {
      tl.to(veil.current, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' }, 0.1).fromTo(
        panel.current,
        { autoAlpha: 0, clipPath: closed, scale: 0.96, y: 24 },
        { autoAlpha: 1, clipPath: opened, scale: 1, y: 0, duration: 0.85, ease: 'power3.inOut' },
        0.15
      );
    } else {
      tl.to(panel.current, { clipPath: closed, autoAlpha: 0, scale: 0.97, duration: 0.45, ease: 'power2.in' }, 0).to(
        veil.current,
        { autoAlpha: 0, duration: 0.35, ease: 'power2.in' },
        0.1
      );
    }
    return () => tl.kill();
  }, [open]);

  // Bring the content in line by line every time a new chapter opens.
  useEffect(() => {
    if (!open) return;
    scroller.current.scrollTop = 0;
    const tween = gsap.fromTo(
      scroller.current.querySelectorAll('.hb-anim'),
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, delay: 0.55, ease: 'power2.out' }
    );
    return () => tween.kill();
  }, [open, shown]);

  const world = WORLD_BY_ID[shown];
  const data = SECTIONS[shown];
  const Body = BODIES[shown];
  const index = WORLDS.findIndex((w) => w.id === shown);
  const next = [1, 2, 3, 4].map((step) => WORLDS[(index + step) % WORLDS.length]);

  return (
    <>
    {/* Clicking the dimmed space around the panel closes it */}
    <div className="hb-veil" ref={veil} onClick={takeOff} aria-hidden="true" />
    <aside className="handbook" ref={panel} aria-hidden={!open} aria-label="Handbook">
      <div className="hb-top">
        <span>Explorer’s logbook</span>
        <button className="hb-close" onClick={takeOff} aria-label="Close and take off">
          <IconClose />
        </button>
      </div>

      <div className="hb-scroll" ref={scroller}>
        <div className="hb-head hb-anim">
          <span className="hb-planet" style={{ background: world.color }} />
          <div>
            <p className="hb-chapter">
              Log {String(index + 1).padStart(2, '0')} / {String(WORLDS.length).padStart(2, '0')}
            </p>
            <h2>{data.title}</h2>
          </div>
        </div>
        <p className="hb-place hb-anim">
          {world.name} · {world.place}
        </p>
        <div className="hb-rule hb-anim">
          <span>✦</span>
        </div>

        <Body data={data} />

        <div className="hb-rule hb-anim">
          <span>✦</span>
        </div>
        <p className="hb-label hb-anim">Next coordinates</p>
        <div className="quests">
          {next.map((w) => (
            <button key={w.id} className="quest hb-anim" onClick={() => flyTo(w.id)}>
              <i style={{ background: w.color }} />
              <span>
                <b>{SECTIONS[w.id].quest.title}</b>
                <small>{SECTIONS[w.id].quest.sub}</small>
              </span>
              <IconArrow />
            </button>
          ))}
        </div>
        <p className="hb-foot hb-anim">✦ Orbit portfolio · Flight notes ✦</p>
      </div>
    </aside>
    </>
  );
}
