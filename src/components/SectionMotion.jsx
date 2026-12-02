'use client';

import { useEffect, useRef } from 'react';
import {
  AlertCircle, ArrowRight, Award, BookOpen, Briefcase, Building2, CalendarDays,
  Check, ClipboardList, FileText, GraduationCap, LayoutGrid, LoaderCircle,
  Lock, Newspaper, Search, ShieldCheck, Users, UserRound
} from 'lucide-react';
import scenes from './portal-scenes.json';
import styles from './SectionMotion.module.css';

const icons = {
  arrow: ArrowRight, award: Award, book: BookOpen, briefcase: Briefcase,
  building: Building2, calendar: CalendarDays, check: Check, clipboard: ClipboardList,
  file: FileText, graduation: GraduationCap, grid: LayoutGrid, lock: Lock, news: Newspaper,
  search: Search, shield: ShieldCheck, users: Users, user: UserRound
};

const statusIcons = { error: AlertCircle, pending: LoaderCircle, success: Check };

export default function SectionMotion({ scene, size = 'inline', phase, className = '' }) {
  const viewer = useRef(null);
  const recipe = scenes[scene];

  useEffect(() => {
    const element = viewer.current;
    if (!element || !recipe || !Element.prototype.animate) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer;
    let animations = [];

    function stop() {
      observer?.disconnect();
      animations.forEach(animation => animation.cancel());
      animations = [];
    }

    function play() {
      observer?.disconnect();
      recipe.pieces.forEach((piece, index) => {
        if (!piece.frames) return;
        animations.push(element.children[index].animate(piece.frames, {
          duration: piece.duration ?? recipe.duration,
          delay: piece.delay ?? 0,
          fill: 'backwards',
          easing: piece.easing ?? 'cubic-bezier(.22,.61,.36,1)'
        }));
      });
    }

    function schedule() {
      stop();
      if (preference.matches) return;
      if (!('IntersectionObserver' in window)) {
        play();
        return;
      }
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) play();
      }, { threshold: 0.25 });
      observer.observe(element);
    }

    schedule();
    preference.addEventListener('change', schedule);
    return () => {
      preference.removeEventListener('change', schedule);
      stop();
    };
  }, [phase, recipe]);

  if (!recipe) return null;

  return (
    <span
      ref={viewer}
      className={`${styles.scene} ${className}`}
      data-portal-scene={scene}
      data-size={size}
      data-palette={recipe.palette}
      data-phase={phase}
      aria-hidden="true"
    >
      {recipe.pieces.map((piece, index) => {
        const Icon = (piece.shape === 'status' && statusIcons[phase]) || icons[piece.icon];
        return (
          <span
            key={index}
            className={styles.piece}
            data-shape={piece.shape}
            data-tone={piece.tone}
            data-field={piece.field}
            style={{
              '--x': `${piece.x}%`, '--y': `${piece.y}%`,
              '--w': `${piece.width}%`, '--h': `${piece.height}%`
            }}
          >
            {Icon && <Icon strokeWidth={1.7} focusable="false" />}
            {piece.label && <span>{piece.label}</span>}
          </span>
        );
      })}
    </span>
  );
}
