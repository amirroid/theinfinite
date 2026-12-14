import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface KineticHeadlineProps {
  text: string;
  accentWord?: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  style?: React.CSSProperties;
  /** When provided, drives GSAP reveal based on active chapter state (pinned scrollytelling). */
  active?: boolean;
  /** When true, animates via ScrollTrigger when entering/leaving the viewport. */
  scrollTriggered?: boolean;
}

export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  text,
  accentWord,
  as: Tag = 'h2',
  className = 'display-chapter',
  style,
  active,
  scrollTriggered = false,
}) => {
  const rootRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const words = el.querySelectorAll<HTMLElement>('.kinetic-word-inner');
    if (!words.length) return;

    if (reduced) {
      gsap.set(words, { yPercent: 0, opacity: 1, skewY: 0 });
      return;
    }

    if (scrollTriggered) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          words,
          { yPercent: 112, opacity: 0, skewY: 2.5 },
          {
            yPercent: 0,
            opacity: 1,
            skewY: 0,
            duration: 0.95,
            stagger: 0.045,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }, el);
      return () => ctx.revert();
    }

    if (typeof active === 'boolean') {
      if (active) {
        gsap.fromTo(
          words,
          { yPercent: 108, opacity: 0, skewY: 2 },
          {
            yPercent: 0,
            opacity: 1,
            skewY: 0,
            duration: 0.85,
            stagger: 0.04,
            ease: 'power3.out',
            overwrite: true,
          }
        );
      } else {
        gsap.to(words, {
          yPercent: -35,
          opacity: 0,
          duration: 0.4,
          stagger: 0.015,
          ease: 'power2.in',
          overwrite: true,
        });
      }
    }
  }, [active, scrollTriggered, text]);

  const tokens = text.split(' ');

  return (
    <Tag ref={rootRef} className={className} style={style}>
      {tokens.map((word, idx) => {
        const clean = word.replace(/[.,!?;:]/g, '');
        const isAccent = accentWord && clean.toLowerCase() === accentWord.toLowerCase();
        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              marginInlineEnd: idx < tokens.length - 1 ? '0.26em' : 0,
              paddingBottom: '0.16em',
              marginBottom: '-0.16em',
            }}
          >
            <span
              className="kinetic-word-inner"
              style={{
                display: 'inline-block',
                willChange: 'transform, opacity',
                fontStyle: isAccent ? 'italic' : undefined,
                color: isAccent ? 'var(--accent-gold)' : undefined,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </Tag>
  );
};

interface KineticBlockProps {
  children: React.ReactNode;
  active?: boolean;
  delay?: number;
  scrollTriggered?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export const KineticBlock: React.FC<KineticBlockProps> = ({
  children,
  active,
  delay = 0.14,
  scrollTriggered = false,
  style,
  className,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      gsap.set(el, { y: 0, opacity: 1 });
      return;
    }

    if (scrollTriggered) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            delay,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }, el);
      return () => ctx.revert();
    }

    if (typeof active === 'boolean') {
      if (active) {
        gsap.fromTo(
          el,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, delay, ease: 'power3.out', overwrite: true }
        );
      } else {
        gsap.to(el, { y: -10, opacity: 0, duration: 0.35, ease: 'power2.in', overwrite: true });
      }
    }
  }, [active, delay, scrollTriggered]);

  return (
    <div ref={ref} className={className} style={{ willChange: 'transform, opacity', ...style }}>
      {children}
    </div>
  );
};

export const AnimatedHairline: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      className="museum-rule"
      style={{
        transformOrigin: 'left center',
        willChange: 'transform',
        ...style,
      }}
    />
  );
};
