import { DigitalOrder } from '../types';
import { formatIDR } from './format';

export function formatWaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function buildWhatsAppCaption(order: DigitalOrder): string {
  const tableLabel =
    order.orderType === 'dine-in' ? `Table ${order.tableNumber}` : 'Takeaway';
  const timeStr = new Date(order.createdAt).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const itemSummary = order.items
    .map(
      (entry) =>
        `• ${entry.quantity}x ${entry.item.name}${entry.selectedTemp ? ` (${entry.selectedTemp})` : ''} — ${formatIDR(entry.unitPrice * entry.quantity)}`
    )
    .join('\n');

  return [
    `Halo *${order.customerName}*, terima kasih sudah memesan di *hibrew — Coffee & Cuisine*!`,
    ``,
    `Berikut nota pembayaran pesananmu:`,
    `No. Struk : *${order.id}*`,
    `Meja/Sesi : ${tableLabel} (${order.sessionId})`,
    `Waktu     : ${timeStr} WIB`,
    ``,
    itemSummary,
    ``,
    `*Total (${order.paymentMethod} · LUNAS): ${formatIDR(order.total)}*`,
    ``,
    `Pesananmu sedang kami siapkan dan akan segera diantar ke mejamu. Duduk santai saja ya.`,
    `_hello comfort, welcome home._`,
    `Jl. Boscha No. 43, Bandung`,
  ].join('\n');
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDashedDivider(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number) {
  ctx.save();
  ctx.strokeStyle = '#CFC6B8';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

function drawStretchingCat(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#362619';
  const cat = new Path2D(
    'M16 68C16 62 18 46 18 32C18 18 14 14 15 10C16 7 20 8 22 14C24 22 23 36 27 42C33 50 52 50 66 50C76 50 82 52 87 56C91 59 95 57 98 58C101 59 101 63 97 66C93 68 88 68 85 71C82 74 92 75 104 75C110 75 113 77 113 79C113 81 107 82 95 82C83 82 74 79 68 74C60 72 44 71 36 74C30 77 32 80 28 81C24 82 16 81 16 75V68Z'
  );
  ctx.fill(cat);
  ctx.restore();
}

export async function renderReceiptToPngBlob(order: DigitalOrder): Promise<Blob> {
  const width = 760;
  const padX = 48;
  const itemRowH = 44;
  const headerH = 152;
  const metaH = order.customerPhone ? 128 : 96;
  const itemsH = order.items.length * itemRowH + 34;
  const totalsH = 186;
  const footerH = 92;
  const height = headerH + metaH + itemsH + totalsH + footerH + 40;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Outer warm cream frame
  ctx.fillStyle = '#EAE4DA';
  ctx.fillRect(0, 0, width, height);

  // Inner thermal receipt card
  const cardX = 20;
  const cardY = 20;
  const cardW = width - 40;
  const cardH = height - 40;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fillStyle = '#FAF8F4';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#DDD5C7';
  ctx.stroke();

  let y = cardY + 52;

  // Brand title
  ctx.fillStyle = '#1E1813';
  ctx.font = '900 34px "Inter", system-ui, -apple-system, sans-serif';
  ctx.fillText('hibrew', padX, y);

  // PAID badge
  const badgeW = 116;
  const badgeH = 38;
  const badgeX = width - padX - badgeW;
  const badgeY = y - 28;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 19);
  ctx.fillStyle = '#E6EAE0';
  ctx.fill();
  ctx.fillStyle = '#4F583A';
  ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAID', badgeX + badgeW / 2, badgeY + 25);
  ctx.textAlign = 'left';

  y += 26;
  ctx.fillStyle = '#4F583A';
  ctx.font = '600 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('COFFEE & CUISINE', padX, y);

  y += 24;
  ctx.fillStyle = '#6F675E';
  ctx.font = '500 17px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('Jl. Boscha No. 43, Bandung', padX, y);

  y += 28;
  drawDashedDivider(ctx, padX, width - padX, y);
  y += 36;

  // Order metadata
  const timeStr = new Date(order.createdAt).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  ctx.fillStyle = '#5D554D';
  ctx.font = '500 19px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`No: ${order.id}`, padX, y);
  ctx.textAlign = 'right';
  ctx.fillText(`${timeStr} WIB`, width - padX, y);
  ctx.textAlign = 'left';

  y += 30;
  ctx.fillText(
    order.orderType === 'dine-in' ? `Table ${order.tableNumber}` : 'Takeaway',
    padX,
    y
  );
  ctx.textAlign = 'right';
  ctx.fillText(order.sessionId, width - padX, y);
  ctx.textAlign = 'left';

  if (order.customerPhone) {
    y += 30;
    ctx.fillStyle = '#545E3E';
    ctx.fillText(`WA: ${order.customerPhone}`, padX, y);
  }

  y += 28;
  drawDashedDivider(ctx, padX, width - padX, y);
  y += 38;

  // Line items
  for (const entry of order.items) {
    const label = `${entry.quantity}x ${entry.item.name}${entry.selectedTemp ? ` (${entry.selectedTemp})` : ''}`;
    ctx.fillStyle = '#1E1813';
    ctx.font = '600 20px "Inter", system-ui, -apple-system, sans-serif';
    ctx.fillText(label.slice(0, 38), padX, y);

    ctx.textAlign = 'right';
    ctx.font = '500 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(formatIDR(entry.unitPrice * entry.quantity), width - padX, y);
    ctx.textAlign = 'left';
    y += itemRowH;
  }

  y -= 8;
  drawDashedDivider(ctx, padX, width - padX, y);
  y += 38;

  // Totals
  const summaryRows: [string, string][] = [
    ['Subtotal', formatIDR(order.subtotal)],
    ['Service (5%)', formatIDR(order.serviceCharge)],
    ['PB1 Tax (10%)', formatIDR(order.tax)],
  ];
  ctx.font = '500 19px "Inter", system-ui, -apple-system, sans-serif';
  for (const [k, v] of summaryRows) {
    ctx.fillStyle = '#5D554D';
    ctx.fillText(k, padX, y);
    ctx.textAlign = 'right';
    ctx.font = '500 19px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(v, width - padX, y);
    ctx.textAlign = 'left';
    ctx.font = '500 19px "Inter", system-ui, -apple-system, sans-serif';
    y += 32;
  }

  y += 10;
  ctx.fillStyle = '#1E1813';
  ctx.font = '700 24px "Inter", system-ui, -apple-system, sans-serif';
  ctx.fillText(`Total (${order.paymentMethod})`, padX, y);
  ctx.textAlign = 'right';
  ctx.font = '700 24px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(formatIDR(order.total), width - padX, y);
  ctx.textAlign = 'left';

  y += 32;
  drawDashedDivider(ctx, padX, width - padX, y);
  y += 46;

  // Tagline + stretching cat
  ctx.fillStyle = '#6E7854';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('“hello comfort, welcome home.”', padX, y);
  drawStretchingCat(ctx, width - padX - 66, y - 42, 0.56);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export receipt PNG'));
    }, 'image/png');
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export type WhatsAppDeliveryResult = 'api' | 'share' | 'whatsapp-link';

export async function sendReceiptToWhatsApp(
  order: DigitalOrder
): Promise<WhatsAppDeliveryResult> {
  const caption = buildWhatsAppCaption(order);
  const phone = formatWaPhone(order.customerPhone || '');
  const blob = await renderReceiptToPngBlob(order);
  const filename = `struk-${order.id}.png`;

  // 1. If a server-side WhatsApp Gateway is configured, send automatically in background
  const waGatewayEnabled =
    (import.meta as unknown as { env?: Record<string, string> }).env
      ?.VITE_WA_GATEWAY_ENABLED === 'true';
  if (waGatewayEnabled) {
    const imageBase64 = await blobToBase64(blob);
    const res = await fetch('/api/send-wa-receipt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        caption,
        imageBase64,
        filename,
        orderId: order.id,
      }),
    });
    if (res.ok) {
      return 'api';
    }
  }

  // 2. On mobile (iOS Safari / Android Chrome), Web Share attaches both the PNG image & caption
  const file = new File([blob], filename, { type: 'image/png' });
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: `Struk Hi Brew ${order.id}`,
        text: caption,
      });
      return 'share';
    } catch {
      // Fall through to download + wa.me if user dismissed or browser blocked
    }
  }

  // 3. Desktop / fallback: save the PNG receipt & open WhatsApp chat with formatted caption
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  const waUrl = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(caption)}`
    : `https://wa.me/?text=${encodeURIComponent(caption)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  return 'whatsapp-link';
}
