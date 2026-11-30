import { ReactNode } from 'react';
import { ResponsiveImage } from './ResponsiveImage';

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  image: string;
  align?: 'left' | 'center';
  /**
   * SEO-optimized H1 text (keyword-first, plain string). When provided, this
   * becomes the semantic <h1> for the page (visually hidden) and the stylistic
   * `title` renders as a display <p role="heading" aria-level={1}> so the page
   * still has a strong visual headline while giving Google a keyword-rich H1.
   */
  seoH1?: string;
  compactTitle?: boolean;
  actions?: ReactNode;
}

export function PageHero({ eyebrow, title, intro, image, align = 'left', seoH1, compactTitle = false, actions }: PageHeroProps) {
  const alignCls = align === 'center' ? 'text-center mx-auto' : '';
  return (
    <section className="relative pt-[72px] bg-foreground text-background">
      <div className="relative flex flex-col min-h-[max(68svh,480px)] overflow-hidden">
        <ResponsiveImage
          src={image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover scale-105"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/75" />
        <div className="relative z-10 flex-1 w-full max-w-[1400px] mx-auto px-5 lg:px-10 flex flex-col justify-end pt-20 pb-16 lg:pb-24">
          <div className={`max-w-4xl ${alignCls}`}>
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] opacity-90 mb-5">
              <span className="w-8 h-px bg-white/70" /> {eyebrow}
            </span>
            {seoH1 ? (
              <>
                <h1 className="sr-only">{seoH1}</h1>
                <p
                  className="font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.95] tracking-tight text-balance"
                  role="heading"
                  aria-level={2}
                >
                  {title}
                </p>
              </>
            ) : (
              <h1 className={`font-display ${compactTitle ? 'text-[clamp(2rem,4.8vw,4.5rem)] leading-[1.03]' : 'text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.95]'} tracking-tight text-balance`}>
                {title}
              </h1>
            )}
            {intro && (
              <p className="mt-6 text-base md:text-lg max-w-2xl opacity-90 leading-relaxed">
                {intro}
              </p>
            )}
            {actions && <div className="mt-5 flex flex-wrap items-center gap-4">{actions}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
