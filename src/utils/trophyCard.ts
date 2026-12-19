import { formatSwimTime } from '../engine/raceEngine';
import type { MeetHistoryEntry, OlympicMedalEntry } from '../engine/sim';
import type { StageTheme } from '../theme/stageTheme';

export interface TrophyCardData {
  outcomeHeadline: string;
  branchLabel: string;
  isTaiwanGold: boolean;
  collegeLine: string | null;
  powerPts: number;
  familyRank: number;
  portraitKey: string;
  theme: StageTheme;
  medals: OlympicMedalEntry[];
  meetHistory: MeetHistoryEntry[];
  distinction: string;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Generates a crisp 1080×1350 Christmas Keepsake Trophy Card PNG poster
 * using an offscreen HTML5 Canvas — zero external dependencies, 100% offline!
 */
export async function renderTrophyCardBlob(data: TrophyCardData): Promise<Blob | null> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. Dark-Gold Stage Gradient Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#040B14');
  bg.addColorStop(0.45, data.theme.primaryDark);
  bg.addColorStop(1, '#040810');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Radial gold spotlight halo behind portrait
  const halo = ctx.createRadialGradient(W / 2, 340, 20, W / 2, 340, 440);
  halo.addColorStop(0, 'rgba(250, 204, 21, 0.36)');
  halo.addColorStop(0.55, `${data.theme.primary}44`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Subtle diagonal stadium accent stripes
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 22;
  for (let x = -H; x < W + H; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + H * 0.72, H);
    ctx.stroke();
  }
  ctx.restore();

  // Outer & Inner Gold Championship Frame
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 10;
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 26);
  ctx.stroke();

  // 2. Top Kicker Pill
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  drawRoundedRect(ctx, W / 2 - 280, 78, 560, 52, 26);
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.font = '900 22px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#FDE047';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(data.branchLabel.toUpperCase(), W / 2, 104, 520);

  // 3. Thomas Portrait Circle (graceful fallback to dynamo or gold crest)
  const img =
    (await loadImage(`./assets/portraits/thomas-${data.portraitKey}.jpg`)) ??
    (await loadImage('./assets/portraits/thomas-dynamo.jpg'));
  const cx = W / 2;
  const cy = 315;
  const radius = 148;

  ctx.save();
  ctx.shadowColor = 'rgba(250, 204, 21, 0.55)';
  ctx.shadowBlur = 42;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    const scale = Math.max((radius * 2) / img.width, (radius * 2) / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = data.theme.primary;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '900 96px system-ui, sans-serif';
    ctx.fillStyle = '#FACC15';
    ctx.fillText('TH', cx, cy + 4);
  }

  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
  ctx.stroke();

  // 4. Athlete Name & Outcome Headline
  ctx.font = '900 34px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('THOMAS HALLIGAN', W / 2, 515);

  ctx.font = '900 62px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#FDE047';
  ctx.fillText(data.outcomeHeadline.toUpperCase(), W / 2, 585, W - 140);

  let nextY = 650;

  if (data.isTaiwanGold) {
    ctx.fillStyle = '#003594';
    drawRoundedRect(ctx, W / 2 - 220, nextY - 22, 440, 44, 22);
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('TAIWAN UNDERDOG GOLD LEGEND', W / 2, nextY);
    nextY += 56;
  }

  // 5. Olympic Medal Pills Row
  if (data.medals.length > 0) {
    const shown = data.medals.slice(0, 4);
    const pillW = Math.min(320, (W - 168 - (shown.length - 1) * 16) / shown.length);
    const gap = 16;
    const totalW = shown.length * pillW + (shown.length - 1) * gap;
    let px = (W - totalW) / 2;

    shown.forEach((m) => {
      const placing = m.medal?.toUpperCase() ?? `#${m.rank}`;
      ctx.fillStyle =
        m.medal === 'gold'
          ? 'rgba(250, 204, 21, 0.22)'
          : 'rgba(0, 0, 0, 0.5)';
      drawRoundedRect(ctx, px, nextY, pillW, 78, 15);
      ctx.fill();
      ctx.strokeStyle = m.medal === 'gold' ? '#FACC15' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '850 17px system-ui, sans-serif';
      ctx.fillStyle = m.medal === 'gold' ? '#FFF193' : '#C7DDEB';
      ctx.fillText(`${placing} · ${m.eventLabel}`, px + pillW / 2, nextY + 22, pillW - 20);
      ctx.font = '900 27px ui-monospace, Menlo, monospace';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(formatSwimTime(m.officialTimeSec), px + pillW / 2, nextY + 52, pillW - 20);
      px += pillW + gap;
    });
    nextY += 98;
  } else {
    nextY += 60;
  }

  // 6. NCAA + Power Points + Family Rank Summary Box
  ctx.fillStyle = 'rgba(4, 10, 18, 0.72)';
  drawRoundedRect(ctx, 84, nextY, W - 168, 170, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (data.collegeLine) {
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(data.collegeLine, W / 2, nextY + 46, W - 218);
  }

  const statY = data.collegeLine ? nextY + 114 : nextY + 86;
  const cols = [
    { label: 'POWER POINTS', value: String(data.powerPts) },
    { label: 'HALLIGAN RANK', value: `#${data.familyRank} OF 10` },
  ];
  cols.forEach((col, i) => {
    const colX = i === 0 ? W * 0.31 : W * 0.69;
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(col.label, colX, statY - 22);
    ctx.font = '900 40px ui-monospace, Menlo, monospace';
    ctx.fillStyle = '#FDE047';
    ctx.fillText(col.value, colX, statY + 18);
  });

  nextY += 206;

  // Include only actual meet times, with separate records for yards and meters.
  const bests = new Map<string, number>();
  for (const meet of [...data.meetHistory].reverse()) {
    const label = `${meet.eventLabel} · ${meet.course}`;
    bests.set(label, Math.min(meet.officialTimeSec, bests.get(label) ?? Infinity));
  }
  const topPrs = Array.from(bests, ([label, sec]) => ({ label, time: formatSwimTime(sec) })).slice(0, 4);
  nextY = 1008;
  if (topPrs.length > 0 && nextY < 1160) {
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.fillText('FASTEST SWIMS  /  THIS CAREER', W / 2, nextY + 8);
    nextY += 34;

    const cardW = (W - 168 - 22) / 2;
    const cardH = 64;
    topPrs.forEach((pr, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 84 + col * (cardW + 22);
      const y = nextY + row * (cardH + 10);
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      drawRoundedRect(ctx, x, y, cardW, cardH, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.84)';
      ctx.fillText(pr.label, x + 22, y + cardH / 2);

      ctx.textAlign = 'right';
      ctx.font = '900 28px ui-monospace, Menlo, monospace';
      ctx.fillStyle = '#FACC15';
      ctx.fillText(pr.time, x + cardW - 22, y + cardH / 2);
    });
    ctx.textAlign = 'center';
  }

  ctx.fillStyle = '#FDE047';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText(`★  ${data.distinction.toUpperCase()}  ★`, W / 2, 1210, W - 168);

  // 8. Christmas Keepsake Footer
  ctx.font = '900 24px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('THOMAS  /  ROAD TO GOLD     •     CHRISTMAS 2026', W / 2, H - 92);

  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
  ctx.fillText('From The Branches to lane four   •   Love, Ryan', W / 2, H - 62);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function shareOrDownloadTrophyCard(
  data: TrophyCardData
): Promise<'shared' | 'downloaded' | 'cancelled' | 'error'> {
  const blob = await renderTrophyCardBlob(data);
  if (!blob) return 'error';

  const fileName = 'thomas-road-to-gold-trophy.png';
  const file = new File([blob], fileName, { type: 'image/png' });

  // Native iOS Safari / mobile share sheet when supported
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: 'THOMAS: ROAD TO GOLD',
        text: `${data.outcomeHeadline} — Merry Christmas 2026!`,
      });
      return 'shared';
    } catch (err) {
      // User cancelled share sheet vs unsupported — fall through cleanly on non-abort errors
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  // Automatic PNG download fallback on desktop / browsers without file share
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
