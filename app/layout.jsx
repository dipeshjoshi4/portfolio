import './globals.css';
import { PROFILE } from '@/data/profile';

export const metadata = {
  title: `${PROFILE.name} — Orbit Portfolio`,
  description: `${PROFILE.name}, ${PROFILE.role}. Fly a small rocket between five worlds to explore the portfolio.`,
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#272a86',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="cosmos">
      <body>{children}</body>
    </html>
  );
}
