import { useEffect, useRef } from "react";

interface HexCell {
  cx: number;
  cy: number;
  intensity: number;
}

const HEX_RADIUS = 30;
const DRAW_RADIUS = 28.5;
const HOVER_RADIUS = 210;
const BASE_STROKE = "rgba(245, 158, 11, 0.04)";

function traceFlatTopHex(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const vx = cx + r * Math.cos(angle);
    const vy = cy + r * Math.sin(angle);
    if (i === 0) {
      ctx.moveTo(vx, vy);
    } else {
      ctx.lineTo(vx, vy);
    }
  }
  ctx.closePath();
}

function buildHexGrid(width: number, height: number): HexCell[] {
  const cells: HexCell[] = [];
  const dx = HEX_RADIUS * 1.5;
  const dy = HEX_RADIUS * Math.sqrt(3);
  const cols = Math.ceil(width / dx) + 2;
  const rows = Math.ceil(height / dy) + 2;

  for (let col = -1; col < cols; col++) {
    const cx = col * dx;
    const yOffset = (col & 1) === 1 ? dy * 0.5 : 0;
    for (let row = -1; row < rows; row++) {
      const cy = row * dy + yOffset;
      cells.push({ cx, cy, intensity: 0 });
    }
  }
  return cells;
}

export default function HoneycombBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells: HexCell[] = [];
    let rafId: number | null = null;

    const pointer = {
      x: 0,
      y: 0,
      active: false,
    };

    const drawFrame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Batch unlit hexagons at default 4% gold opacity
      ctx.beginPath();
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (cell.intensity <= 0.005) {
          traceFlatTopHex(ctx, cell.cx, cell.cy, DRAW_RADIUS);
        }
      }
      ctx.strokeStyle = BASE_STROKE;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (reducedMotion) return;

      // Draw lit hexagons with warm amber/gold glow and stroke
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (cell.intensity <= 0.005) continue;

        const t = cell.intensity;
        // Blend stroke color from #F59E0B (245,158,11) toward #FACC15 (250,204,21)
        const r = Math.round(245 + 5 * t);
        const g = Math.round(158 + 46 * t);
        const b = Math.round(11 + 10 * t);

        ctx.beginPath();
        traceFlatTopHex(ctx, cell.cx, cell.cy, DRAW_RADIUS);
        ctx.fillStyle = `rgba(245, 158, 11, ${(t * 0.13).toFixed(4)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(0.04 + t * 0.62).toFixed(4)})`;
        ctx.lineWidth = 1 + t * 0.5;
        ctx.stroke();
      }
    };

    const step = () => {
      rafId = null;
      let needsAnotherFrame = false;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        let target = 0;

        if (pointer.active) {
          const dx = cell.cx - pointer.x;
          const dy = cell.cy - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < HOVER_RADIUS * HOVER_RADIUS) {
            const dist = Math.sqrt(distSq);
            target = Math.pow(1 - dist / HOVER_RADIUS, 1.55);
          }
        }

        if (target > cell.intensity) {
          cell.intensity += (target - cell.intensity) * 0.25;
        } else {
          cell.intensity += (target - cell.intensity) * 0.065;
        }

        if (cell.intensity < 0.002 && target === 0) {
          cell.intensity = 0;
        } else if (cell.intensity > 0 || target > 0) {
          needsAnotherFrame = true;
        }
      }

      drawFrame();

      if ((needsAnotherFrame || pointer.active) && !reducedMotion) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const scheduleFrame = () => {
      if (reducedMotion || rafId !== null) return;
      rafId = window.requestAnimationFrame(step);
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      cells = buildHexGrid(width, height);
      drawFrame();
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Activate when pointer is inside or near the hero bounds so edge hexes respond smoothly
      const withinRange =
        x >= -HOVER_RADIUS &&
        x <= rect.width + HOVER_RADIUS &&
        y >= -HOVER_RADIUS &&
        y <= rect.height + HOVER_RADIUS;

      pointer.x = x;
      pointer.y = y;
      pointer.active = withinRange;

      if (withinRange || cells.some((c) => c.intensity > 0)) {
        scheduleFrame();
      }
    };

    const handlePointerLeave = () => {
      if (!pointer.active) return;
      pointer.active = false;
      scheduleFrame();
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        pointer.active = false;
        for (let i = 0; i < cells.length; i++) {
          cells[i].intensity = 0;
        }
      }
      drawFrame();
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("mousemove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
    </div>
  );
}
