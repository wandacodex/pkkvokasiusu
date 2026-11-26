'use client';

import { useEffect, useRef } from 'react';
import burger from './usu-icon-motion/burger-sec.json';
import circlePrimary from './usu-icon-motion/circle-pri.json';
import circleSecondary from './usu-icon-motion/circle-sec2.json';
import circular from './usu-icon-motion/circular-tra.json';
import orangeFlower from './usu-icon-motion/flower-ora.json';
import secondaryFlower from './usu-icon-motion/flower-sec2.json';
import transparentFlower from './usu-icon-motion/flower-tra.json';
import pixel from './usu-icon-motion/pixel-sec2.json';
import plus from './usu-icon-motion/plusx-sec2.json';
import stripe from './usu-icon-motion/stripe-pri.json';
import styles from './UsuMotion.module.css';

const icons = Object.fromEntries([
  burger, circlePrimary, circleSecondary, circular, orangeFlower,
  secondaryFlower, transparentFlower, pixel, plus, stripe
].map(recipe => [recipe.asset, recipe]));

export default function UsuMotion({ variant = 'flower-ora', size = 'heading' }) {
  const icon = useRef(null);
  const recipe = icons[variant] ?? orangeFlower;

  useEffect(() => {
    const image = icon.current;
    if (!image || typeof image.animate !== 'function' || typeof IntersectionObserver === 'undefined') return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let playback;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || preference.matches) return;

      observer.disconnect();
      playback = image.animate(recipe.frames, {
        duration: recipe.duration,
        easing: 'cubic-bezier(.23,.78,.26,1)',
      });
    }, { threshold: 0.2 });

    function stopPlayback() {
      observer.disconnect();
      playback?.cancel();
      playback = undefined;
    }

    function updatePreference() {
      if (preference.matches) stopPlayback();
      else observer.observe(image);
    }

    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => {
      preference.removeEventListener('change', updatePreference);
      stopPlayback();
    };
  }, [recipe]);

  return (
    <span className={styles.motif} data-size={size} data-usu-motion={recipe.asset} aria-hidden="true">
      <img ref={icon} src={`/ornament/${recipe.asset}.svg`} alt="" width="32" height="32" decoding="async" />
    </span>
  );
}
