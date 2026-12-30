# Orbit Portfolio

A 3D portfolio where you fly a small rocket between seven worlds. Each world is one section:
Home, About, Projects, Experience, Skills, Journal and Contact.

Built with Next.js (React), three.js with React Three Fiber, GSAP and Zustand.

## Run it

Open this folder in VS Code, open the terminal (Ctrl + `) and run:

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000 in your browser.

`npm install` is only needed the first time. After that, `npm run dev` is enough.

## Controls

| Key | What it does |
| --- | --- |
| W A S D or arrow keys | Fly the rocket |
| Shift | Boost |
| Click a world or a menu link | Autopilot to it |
| Enter | Visit the nearby world |
| Drag | Look around |
| Scroll | Zoom out to the galaxy map |
| Esc | Take off again |

## Where to change things

| You want to change | File |
| --- | --- |
| Name, role, experience, projects, skills, all text | `data/profile.js` |
| Planet names, positions, sizes, colours | `data/worlds.js` |
| Colours, fonts, layout of the page | `app/globals.css` |
| How the planets look | `components/scene/Worlds.jsx` |
| The rocket | `components/scene/ShipModel.jsx` |
| Flying, autopilot and camera | `components/scene/FlightRig.jsx` |
| Stars, nebula, sun, asteroid belt | `components/scene/Backdrop.jsx` |
| Top bar, side panel, loader, buttons | `components/ui/` |
| Visitor counter | `app/api/visitors/route.js` |

## Visitor counter

The counter is real. It uses Abacus, a free counting service that needs no account.
Before you put the site online, give it your own counter name. Create a file called
`.env.local` in this folder with one line:

```
VISITOR_NAMESPACE=your-own-unique-name
```

## Put it online

Push the folder to GitHub and import it on https://vercel.com. No settings are needed.
Add `VISITOR_NAMESPACE` under Environment Variables there too.
