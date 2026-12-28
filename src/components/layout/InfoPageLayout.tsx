import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface InfoPageLayoutProps {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
}

/**
 * Shared layout shell for public editorial, guide, FAQ, and policy pages.
 * Uses the existing Navbar, Footer, and theme design tokens.
 */
export function InfoPageLayout({
  eyebrow,
  title,
  subtitle,
  meta,
  children,
}: InfoPageLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6">
        <div className="vv-container max-w-4xl">
          <header className="mb-10 sm:mb-12">
            <p className="font-space text-xs font-bold tracking-[0.08em] uppercase text-orange-500 mb-3">
              {eyebrow}
            </p>
            <h1 className="font-bricolage text-[clamp(32px,4.5vw,48px)] font-bold leading-[1.1] tracking-tight text-ink mb-4">
              {title}
            </h1>
            {meta && (
              <div className="font-space text-xs text-ink-soft leading-relaxed mb-4">
                {meta}
              </div>
            )}
            {subtitle && (
              <div className="text-base sm:text-[17px] text-ink-soft font-inter leading-[1.7] max-w-[68ch]">
                {subtitle}
              </div>
            )}
          </header>

          {children}
        </div>
      </main>

      <Footer />
    </div>
  );
}
