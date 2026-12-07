let activeCancelFn: (() => void) | null = null;

/**
 * Custom quintic ease-in-out curve for gentle acceleration out of pre-hold
 * and smooth deceleration into a settled rest at the destination.
 */
function easeInOutQuint(t: number): number {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

export function cancelChoreographedScroll() {
  if (activeCancelFn) {
    activeCancelFn();
    activeCancelFn = null;
  }
}

function findElementAndAnimate(
  targetId: string,
  options: { preHoldMs?: number; durationMs?: number; offsetPx?: number } = {}
) {
  const preHoldMs = options.preHoldMs ?? 260;
  const durationMs = options.durationMs ?? 1100;
  const offsetPx = options.offsetPx ?? 88;

  cancelChoreographedScroll();

  let cancelled = false;
  let rafId = 0;
  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let postHoldTimer: ReturnType<typeof setTimeout> | null = null;
  let waitAttempts = 0;

  const stopOnUserInput = () => {
    cleanup();
  };

  const cleanup = () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (holdTimer) clearTimeout(holdTimer);
    if (postHoldTimer) clearTimeout(postHoldTimer);
    window.removeEventListener('wheel', stopOnUserInput);
    window.removeEventListener('touchstart', stopOnUserInput);
  };

  activeCancelFn = cleanup;
  window.addEventListener('wheel', stopOnUserInput, { passive: true });
  window.addEventListener('touchstart', stopOnUserInput, { passive: true });

  const beginAnimation = (el: HTMLElement) => {
    if (cancelled) return;

    // 1. Pre-scroll hold so dropdown/drawer closes cleanly before viewport moves
    holdTimer = setTimeout(() => {
      if (cancelled) return;

      const startY = window.scrollY;
      const rect = el.getBoundingClientRect();
      const targetY = Math.max(0, startY + rect.top - offsetPx);
      const distance = targetY - startY;
      const startTime = performance.now();

      const step = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeInOutQuint(progress);

        window.scrollTo({ top: startY + distance * eased, behavior: 'auto' });

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          // 3. Post-scroll settle hold with subtle highlight pulse on target section
          const prevTransition = el.style.transition;
          const prevBoxShadow = el.style.boxShadow;
          const prevBorderRadius = el.style.borderRadius;
          el.style.transition = 'box-shadow 450ms ease';
          if (!el.style.borderRadius) el.style.borderRadius = '24px';
          el.style.boxShadow = '0 0 0 1px rgba(56, 189, 248, 0.25), 0 0 36px rgba(56, 189, 248, 0.08)';

          window.history.replaceState(null, '', `/#${targetId}`);

          postHoldTimer = setTimeout(() => {
            el.style.boxShadow = prevBoxShadow;
            el.style.borderRadius = prevBorderRadius;
            setTimeout(() => {
              el.style.transition = prevTransition;
            }, 460);
            cleanup();
          }, 500);
        }
      };

      rafId = requestAnimationFrame(step);
    }, preHoldMs);
  };

  const pollForTarget = () => {
    if (cancelled) return;
    const el = document.getElementById(targetId);
    if (el) {
      beginAnimation(el);
      return;
    }
    waitAttempts += 1;
    if (waitAttempts < 40) {
      rafId = requestAnimationFrame(pollForTarget);
    } else {
      cleanup();
    }
  };

  pollForTarget();
}

/**
 * Handles section link navigation with:
 * - Pre-scroll hold (~260ms)
 * - Smooth quintic-eased scroll (~1100ms)
 * - Post-scroll settle hold (~500ms)
 * Supports cross-page navigation back to `/` when invoked from `/blog`, `/about`, etc.
 */
export function navigateToSectionSmooth(
  href: string,
  pathname: string,
  navigate: (opts: { to: string }) => Promise<void> | void,
  options?: { preHoldMs?: number; durationMs?: number; offsetPx?: number }
) {
  const hashIdx = href.indexOf('#');
  if (hashIdx === -1) return;
  const targetId = href.slice(hashIdx + 1);
  if (!targetId) return;

  if (pathname !== '/') {
    const navResult = navigate({ to: '/' });
    Promise.resolve(navResult).then(() => {
      findElementAndAnimate(targetId, {
        preHoldMs: options?.preHoldMs ?? 300,
        durationMs: options?.durationMs ?? 1100,
        offsetPx: options?.offsetPx ?? 88,
      });
    });
  } else {
    findElementAndAnimate(targetId, options);
  }
}
