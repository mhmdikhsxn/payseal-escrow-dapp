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

function animateScrollToY(
  getTargetY: () => number | null,
  options: { preHoldMs?: number; durationMs?: number } = {}
) {
  const preHoldMs = options.preHoldMs ?? 240;
  const durationMs = options.durationMs ?? 1000;

  cancelChoreographedScroll();

  let cancelled = false;
  let rafId = 0;
  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let waitAttempts = 0;

  const stopOnUserInput = () => {
    cleanup();
  };

  const cleanup = () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (holdTimer) clearTimeout(holdTimer);
    window.removeEventListener('wheel', stopOnUserInput);
    window.removeEventListener('touchstart', stopOnUserInput);
    if (activeCancelFn === cleanup) {
      activeCancelFn = null;
    }
  };

  activeCancelFn = cleanup;
  window.addEventListener('wheel', stopOnUserInput, { passive: true });
  window.addEventListener('touchstart', stopOnUserInput, { passive: true });

  const startGlide = () => {
    if (cancelled) return;

    // 1. Pre-scroll hold so dropdown/drawer closes smoothly before viewport glides
    holdTimer = setTimeout(() => {
      if (cancelled) return;

      const resolvedTarget = getTargetY();
      if (resolvedTarget === null) {
        cleanup();
        return;
      }

      const startY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const initialTargetY = Math.min(maxScroll, Math.max(0, resolvedTarget));

      if (Math.abs(initialTargetY - startY) < 2) {
        cleanup();
        return;
      }

      const startTime = performance.now();

      const step = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeInOutQuint(progress);

        // Track target dynamically in case sticky/in-view sections shift height slightly
        const freshTarget = getTargetY();
        const clampedTarget =
          freshTarget !== null
            ? Math.min(
                Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
                Math.max(0, freshTarget)
              )
            : initialTargetY;

        const nextY = startY + (clampedTarget - startY) * eased;
        window.scrollTo({ top: nextY, behavior: 'auto' });

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          // Stay exactly at final rested position with no post-scroll jump
          window.scrollTo({ top: clampedTarget, behavior: 'auto' });
          cleanup();
        }
      };

      rafId = requestAnimationFrame(step);
    }, preHoldMs);
  };

  const waitForTargetReady = () => {
    if (cancelled) return;
    if (getTargetY() !== null) {
      startGlide();
      return;
    }
    waitAttempts += 1;
    if (waitAttempts < 40) {
      rafId = requestAnimationFrame(waitForTargetReady);
    } else {
      cleanup();
    }
  };

  waitForTargetReady();
}

/**
 * Smoothly scrolls to a target section ID with a brief pre-hold,
 * quintic ease-in-out glide (up or down), and clean settle rest.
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

  const offsetPx = options?.offsetPx ?? 88;
  const getSectionY = () => {
    const el = document.getElementById(targetId);
    if (!el) return null;
    return Math.max(0, window.scrollY + el.getBoundingClientRect().top - offsetPx);
  };

  if (pathname !== '/') {
    const navResult = navigate({ to: '/' });
    Promise.resolve(navResult).then(() => {
      animateScrollToY(getSectionY, {
        preHoldMs: options?.preHoldMs ?? 260,
        durationMs: options?.durationMs ?? 1050,
      });
    });
  } else {
    animateScrollToY(getSectionY, {
      preHoldMs: options?.preHoldMs ?? 220,
      durationMs: options?.durationMs ?? 1050,
    });
  }
}

/**
 * Smoothly scrolls back to the top of `/` when clicking a brand logo.
 */
export function scrollToTopSmooth(
  pathname: string,
  navigate: (opts: { to: string }) => Promise<void> | void,
  options?: { preHoldMs?: number; durationMs?: number }
) {
  const getTopY = () => 0;

  if (pathname !== '/') {
    const navResult = navigate({ to: '/' });
    Promise.resolve(navResult).then(() => {
      animateScrollToY(getTopY, {
        preHoldMs: options?.preHoldMs ?? 180,
        durationMs: options?.durationMs ?? 900,
      });
    });
  } else {
    animateScrollToY(getTopY, {
      preHoldMs: options?.preHoldMs ?? 180,
      durationMs: options?.durationMs ?? 900,
    });
  }
}
