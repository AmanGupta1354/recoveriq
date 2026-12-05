import { useEffect, useRef } from 'react';

export function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const count = isMobile ? 55 : 130;

    const particles = Array.from({ length: count }, (_, idx) => {
      const baseVx = (Math.random() - 0.5) * 0.28;
      const baseVy = (Math.random() - 0.5) * 0.28;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: baseVx,
        vy: baseVy,
        baseVx,
        baseVy,
        r: 1.2 + Math.random() * 1.5,
        teal: idx % 5 === 0,
      };
    });

    const mouse = { x: -9999, y: -9999, active: false };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!reducedMotion) {
          if (mouse.active) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const distSq = dx * dx + dy * dy;
            const radius = 140;
            if (distSq < radius * radius && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / radius) * 1.2;
              const nx = dx / dist;
              const ny = dy / dist;
              p.vx += nx * force * 0.4 - ny * force * 0.2;
              p.vy += ny * force * 0.4 + nx * force * 0.2;
            }
          }

          p.vx += (p.baseVx - p.vx) * 0.045;
          p.vy += (p.baseVy - p.vy) * 0.045;

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.teal ? 'rgba(15, 118, 110, 0.24)' : 'rgba(20, 24, 31, 0.14)';
        ctx.fill();
      }

      const linkDist = isMobile ? 85 : 110;
      const linkDistSq = linkDist * linkDist;

      ctx.lineWidth = 0.7;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDistSq) {
            const alpha = (1 - d2 / linkDistSq) * 0.1;
            ctx.strokeStyle = a.teal || b.teal
              ? `rgba(15, 118, 110, ${alpha})`
              : `rgba(20, 24, 31, ${alpha * 0.75})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    };

    let rafId = null;
    let lastTime = 0;
    const minInterval = 1000 / 60;

    const animate = (now) => {
      if (document.visibilityState === 'hidden') {
        rafId = requestAnimationFrame(animate);
        return;
      }
      if (now - lastTime >= minInterval) {
        lastTime = now;
        drawFrame();
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (rafId) cancelAnimationFrame(rafId);
        drawFrame();
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    drawFrame();
    if (!reducedMotion) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
