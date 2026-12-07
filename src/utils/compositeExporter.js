import { jsPDF } from 'jspdf';

export const EDITOR_FRAME_WIDTH = 280;

export const AGENCY_CONTACT = {
  brand: 'ÉVORA MODELS',
  instagram: '@evora_models',
  phone: '(81) 98679-3183',
  email: 'contato@evoramodels.com',
  formattedLine: '(81) 98679-3183  •  contato@evoramodels.com  •  @evora_models',
};

const LEFT_PRIMARY_IDS = ['altura', 'busto', 'cintura'];
const RIGHT_PRIMARY_IDS = ['quadril', 'sapato', 'manequim'];

export function buildBackMeasurementColumns(selectedSpecs = []) {
  const valid = (selectedSpecs || []).filter(
    (item) => item && item.label && item.value
  );

  const byId = new Map();
  valid.forEach((item) => {
    const key = String(item.id || '').toLowerCase();
    if (key) byId.set(key, item);
  });

  const usedIds = new Set();
  const left = [];
  const right = [];

  LEFT_PRIMARY_IDS.forEach((id) => {
    const match = byId.get(id);
    if (match) {
      left.push(match);
      usedIds.add(id);
    }
  });

  RIGHT_PRIMARY_IDS.forEach((id) => {
    const match = byId.get(id);
    if (match) {
      right.push(match);
      usedIds.add(id);
    }
  });

  const extras = valid.filter(
    (item) => !usedIds.has(String(item.id || '').toLowerCase())
  );

  extras.forEach((item) => {
    if (left.length <= right.length) {
      left.push(item);
    } else {
      right.push(item);
    }
  });

  return { left, right };
}

export function sanitizeFileName(name = 'Talento') {
  return (
    String(name || 'Talento')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Talento'
  );
}

function loadSingleImage(url, useAnonymousCors = true) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (
      useAnonymousCors &&
      !url.startsWith('blob:') &&
      !url.startsWith('data:')
    ) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

export async function loadImageForCanvas(url) {
  if (!url || typeof url !== 'string') return null;

  try {
    return await loadSingleImage(url, true);
  } catch {
    if (url.startsWith('blob:') || url.startsWith('data:')) {
      return null;
    }
    try {
      const separator = url.includes('?') ? '&' : '?';
      return await loadSingleImage(`${url}${separator}cors=1`, true);
    } catch {
      return null;
    }
  }
}

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSlotOnCanvas(ctx, slot, rect, loadedImg, brandTitle = 'ÉVORA') {
  const { x, y, w, h, radius = 14 } = rect;

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = '#F4F4F5';
  ctx.fill();
  ctx.clip();

  if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
    const imgAspect = loadedImg.naturalWidth / loadedImg.naturalHeight;
    const boxAspect = w / h;

    let drawW;
    let drawH;
    if (imgAspect > boxAspect) {
      drawH = h;
      drawW = h * imgAspect;
    } else {
      drawW = w;
      drawH = w / imgAspect;
    }

    const ratio = w / EDITOR_FRAME_WIDTH;
    const tx = (slot?.offsetX || 0) * ratio;
    const ty = (slot?.offsetY || 0) * ratio;
    const sx = (slot?.zoom || 1) * (slot?.flipX ? -1 : 1);
    const sy = (slot?.zoom || 1) * (slot?.flipY ? -1 : 1);
    const rad = ((slot?.rotation || 0) * Math.PI) / 180;

    ctx.save();
    ctx.translate(x + w / 2 + tx, y + h / 2 + ty);
    ctx.scale(sx, sy);
    ctx.rotate(rad);
    ctx.drawImage(loadedImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  } else {
    ctx.fillStyle = '#F4F4F5';
    ctx.fillRect(x, y, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111111';
    ctx.font = `600 ${Math.round(w * 0.06)}px "Cormorant Garamond", Georgia, "Times New Roman", serif`;
    ctx.fillText(brandTitle.toUpperCase(), x + w / 2, y + h / 2 - 12);

    ctx.fillStyle = '#71717A';
    ctx.font = `500 ${Math.round(
      w * 0.032
    )}px "Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText(
      (slot?.label || 'Sem foto').toUpperCase(),
      x + w / 2,
      y + h / 2 + 22
    );
  }

  ctx.restore();

  // Moldura clara sutil do slot
  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawSpacedText(ctx, text, centerX, y, letterSpacingPx) {
  const chars = String(text || '').split('');
  if (chars.length === 0) return;

  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) +
    letterSpacingPx * Math.max(0, chars.length - 1);

  let cursorX = centerX - totalWidth / 2;
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursorX, y);
    cursorX += widths[idx] + letterSpacingPx;
  });
}

function fitTextToMaxWidth(ctx, text, maxWidth) {
  const raw = String(text || '');
  if (ctx.measureText(raw).width <= maxWidth) return raw;
  let trimmed = raw;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}…`;
}

function drawFrontPage(
  ctx,
  {
    offsetX = 0,
    width = 1200,
    height = 1680,
    slot,
    loadedImg,
    talentName = 'Talento',
    officeName = 'ÉVORA',
    officeSubtitle = 'MODELS',
    showAgencyContact = true,
  }
) {
  ctx.save();
  ctx.translate(offsetX, 0);

  // Fundo branco puro para impressão e visualização limpa
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Borda interna sutil
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  // Cabeçalho centralizado: ÉVORA MODELS
  const agencyTitle = `${String(officeName || 'ÉVORA').toUpperCase()} ${String(
    officeSubtitle || 'MODELS'
  ).toUpperCase()}`.trim();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111111';
  ctx.font =
    '600 40px "Cormorant Garamond", Georgia, "Times New Roman", serif';
  drawSpacedText(ctx, agencyTitle, width / 2, 104, 10);

  // Foto de Capa 3:4 centralizada (termina em y = 1264, deixando 416px livres no rodapé)
  const photoW = 822;
  const photoH = 1096;
  const photoX = (width - photoW) / 2;
  const photoY = 168;

  drawSlotOnCanvas(
    ctx,
    slot,
    { x: photoX, y: photoY, w: photoW, h: photoH, radius: 14 },
    loadedImg,
    officeName
  );

  // Rodapé empilhado dinamicamente com espaçamento generoso (zero sobreposição)
  let cursorY = 1344;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111111';
  ctx.font =
    '500 54px "Cormorant Garamond", Georgia, "Times New Roman", serif';
  const fittedName = fitTextToMaxWidth(ctx, talentName, width - 160);
  ctx.fillText(fittedName, width / 2, cursorY);

  if (showAgencyContact) {
    cursorY += 46;
    ctx.strokeStyle = '#E4E4E7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 70, cursorY);
    ctx.lineTo(width / 2 + 70, cursorY);
    ctx.stroke();

    cursorY += 42;
    const contactLineHeight = 40;
    const contactLines = [
      AGENCY_CONTACT.phone,
      AGENCY_CONTACT.email,
      AGENCY_CONTACT.instagram,
    ];

    ctx.fillStyle = '#52525B';
    ctx.font =
      '500 24px "Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

    contactLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, cursorY + idx * contactLineHeight);
    });
  }

  ctx.restore();
}

function drawBackPage(
  ctx,
  {
    offsetX = 0,
    width = 1200,
    height = 1680,
    backSlots = [],
    loadedImages = [],
    selectedSpecs = [],
    officeName = 'ÉVORA',
  }
) {
  ctx.save();
  ctx.translate(offsetX, 0);

  // Fundo branco puro para impressão e visualização limpa
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Borda interna sutil
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  // Grid 2x2 de Verso (3:4 por foto), termina em y = 1268 deixando 412px de rodapé dedicado
  const gap = 28;
  const cellW = 432;
  const cellH = 576; // 3:4 exato
  const gridTotalW = cellW * 2 + gap;
  const gridLeft = (width - gridTotalW) / 2; // 154
  const gridTop = 88;
  const gridBottom = gridTop + cellH * 2 + gap; // 1268

  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cellX = gridLeft + col * (cellW + gap);
    const cellY = gridTop + row * (cellH + gap);

    drawSlotOnCanvas(
      ctx,
      backSlots[i] || { label: `Verso ${i + 1}` },
      { x: cellX, y: cellY, w: cellW, h: cellH, radius: 12 },
      loadedImages[i] || null,
      officeName
    );
  }

  // Divisor sutil acima das medidas
  const dividerY = gridBottom + 44; // 1312
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gridLeft, dividerY);
  ctx.lineTo(gridLeft + gridTotalW, dividerY);
  ctx.stroke();

  // Rodapé de medidas em 2 colunas com posicionamento dinâmico em Y (zero sobreposição e sem contatos repetidos)
  const { left, right } = buildBackMeasurementColumns(selectedSpecs);
  const rowCount = Math.max(left.length, right.length);

  if (rowCount > 0) {
    const availableFooterH = height - 64 - (dividerY + 34);
    const fontSize = rowCount <= 3 ? 25 : rowCount <= 5 ? 22 : 19;
    const lineHeight = Math.min(
      Math.round(fontSize * 1.85),
      Math.max(Math.round(fontSize * 1.6), Math.floor(availableFooterH / rowCount))
    );

    const colGap = 56;
    const colW = (gridTotalW - colGap) / 2;
    const leftX = gridLeft + 24;
    const rightX = gridLeft + colW + colGap + 24;
    const maxItemW = colW - 32;
    const startY = dividerY + 56;

    const labelFont = `500 ${fontSize}px "Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    const valueFont = `600 ${fontSize}px "Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

    const drawMeasurementRow = (item, x, y) => {
      if (!item) return;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      const labelText = `${item.label}: `;
      ctx.font = labelFont;
      ctx.fillStyle = '#52525B';
      const labelWidth = ctx.measureText(labelText).width;
      ctx.fillText(labelText, x, y);

      ctx.font = valueFont;
      ctx.fillStyle = '#111111';
      const remainingW = Math.max(60, maxItemW - labelWidth);
      const fittedValue = fitTextToMaxWidth(ctx, item.value, remainingW);
      ctx.fillText(fittedValue, x + labelWidth, y);
    };

    for (let r = 0; r < rowCount; r++) {
      const y = startY + r * lineHeight;
      if (y > height - 48) break;
      drawMeasurementRow(left[r], leftX, y);
      drawMeasurementRow(right[r], rightX, y);
    }
  }

  ctx.restore();
}

export async function renderCompositeToCanvas({
  mode = 'spread',
  slots = [],
  talentName = 'Talento',
  category = 'Modelo',
  officeName = 'ÉVORA',
  officeSubtitle = 'MODELS',
  selectedSpecs = [],
  showAgencyContact = true,
}) {
  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // prossegue com fallback do sistema caso font API falhe
  }

  const paddedSlots = Array.from({ length: 5 }, (_, idx) => {
    return (
      slots[idx] || {
        id: `slot-${idx}`,
        index: idx,
        label: idx === 0 ? 'Capa' : `Verso ${idx}`,
        imageUrl: null,
      }
    );
  });

  const loadedImages = await Promise.all(
    paddedSlots.map((slot) => loadImageForCanvas(slot?.imageUrl))
  );

  const pageWidth = 1200;
  const pageHeight = 1680;

  if (mode === 'front') {
    const canvas = document.createElement('canvas');
    canvas.width = pageWidth;
    canvas.height = pageHeight;
    const ctx = canvas.getContext('2d');
    drawFrontPage(ctx, {
      offsetX: 0,
      width: pageWidth,
      height: pageHeight,
      slot: paddedSlots[0],
      loadedImg: loadedImages[0],
      talentName,
      category,
      officeName,
      officeSubtitle,
      showAgencyContact,
    });
    return canvas;
  }

  if (mode === 'back') {
    const canvas = document.createElement('canvas');
    canvas.width = pageWidth;
    canvas.height = pageHeight;
    const ctx = canvas.getContext('2d');
    drawBackPage(ctx, {
      offsetX: 0,
      width: pageWidth,
      height: pageHeight,
      backSlots: paddedSlots.slice(1, 5),
      loadedImages: loadedImages.slice(1, 5),
      selectedSpecs,
      talentName,
      officeName,
      officeSubtitle,
    });
    return canvas;
  }

  // Spread horizontal Frente + Verso em papel branco (2480 x 1680)
  const gutter = 80;
  const totalWidth = pageWidth * 2 + gutter;
  const canvas = document.createElement('canvas');
  canvas.width = totalWidth;
  canvas.height = pageHeight;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, totalWidth, pageHeight);

  drawFrontPage(ctx, {
    offsetX: 0,
    width: pageWidth,
    height: pageHeight,
    slot: paddedSlots[0],
    loadedImg: loadedImages[0],
    talentName,
    category,
    officeName,
    officeSubtitle,
    showAgencyContact,
  });

  // Linha divisória central discreta entre Frente e Verso
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pageWidth + gutter / 2, 56);
  ctx.lineTo(pageWidth + gutter / 2, pageHeight - 56);
  ctx.stroke();

  drawBackPage(ctx, {
    offsetX: pageWidth + gutter,
    width: pageWidth,
    height: pageHeight,
    backSlots: paddedSlots.slice(1, 5),
    loadedImages: loadedImages.slice(1, 5),
    selectedSpecs,
    talentName,
    officeName,
    officeSubtitle,
  });

  return canvas;
}

export function canvasToBlob(canvas, type = 'image/png', quality = 0.95) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Falha ao gerar arquivo de imagem do composite.'));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

export async function canvasToFile(
  canvas,
  filename = 'composite.png',
  type = 'image/png',
  quality = 0.95
) {
  const blob = await canvasToBlob(canvas, type, quality);
  return new File([blob], filename, { type });
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }, 1500);
}

export async function downloadCompositeSpreadPng(options) {
  const safeName = sanitizeFileName(options.talentName);
  const canvas = await renderCompositeToCanvas({ ...options, mode: 'spread' });
  const blob = await canvasToBlob(canvas, 'image/png', 0.96);
  const filename = `Composite_${safeName}_EvoraModels.png`;
  triggerBlobDownload(blob, filename);
  return filename;
}

export async function downloadCompositeFrontAndBackPngs(options) {
  const safeName = sanitizeFileName(options.talentName);
  const [frontCanvas, backCanvas] = await Promise.all([
    renderCompositeToCanvas({ ...options, mode: 'front' }),
    renderCompositeToCanvas({ ...options, mode: 'back' }),
  ]);

  const [frontBlob, backBlob] = await Promise.all([
    canvasToBlob(frontCanvas, 'image/png', 0.96),
    canvasToBlob(backCanvas, 'image/png', 0.96),
  ]);

  const frontName = `Composite_${safeName}_Frente_EvoraModels.png`;
  const backName = `Composite_${safeName}_Verso_EvoraModels.png`;

  triggerBlobDownload(frontBlob, frontName);
  setTimeout(() => {
    triggerBlobDownload(backBlob, backName);
  }, 250);

  return [frontName, backName];
}

export async function downloadCompositePdf(options) {
  const safeName = sanitizeFileName(options.talentName);
  const [frontCanvas, backCanvas] = await Promise.all([
    renderCompositeToCanvas({ ...options, mode: 'front' }),
    renderCompositeToCanvas({ ...options, mode: 'back' }),
  ]);

  const frontDataUrl = frontCanvas.toDataURL('image/jpeg', 0.95);
  const backDataUrl = backCanvas.toDataURL('image/jpeg', 0.95);

  const pageWidthMm = 150;
  const pageHeightMm = 210;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [pageWidthMm, pageHeightMm],
    compress: true,
  });

  pdf.addImage(frontDataUrl, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);
  pdf.addPage([pageWidthMm, pageHeightMm], 'portrait');
  pdf.addImage(backDataUrl, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);

  const filename = `Composite_${safeName}_EvoraModels.pdf`;
  pdf.save(filename);
  return filename;
}

export function exportLayoutPresetJson(presetData, talentName = 'Talento') {
  const safeName = sanitizeFileName(talentName);
  const jsonText = JSON.stringify(presetData, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json' });
  const filename = `Composite_Layout_${safeName}.json`;
  triggerBlobDownload(blob, filename);
  return filename;
}
