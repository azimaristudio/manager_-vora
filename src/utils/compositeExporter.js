import { jsPDF } from 'jspdf';

export const EDITOR_FRAME_WIDTH = 280;

export const AGENCY_CONTACT = {
  brand: 'ÉVORA MODELS',
  instagram: '@evora_models',
  phone: '(81) 98679-3183',
  email: 'contato@evoramodels.com',
  formattedLine: '@evora_models  •  (81) 98679-3183  •  contato@evoramodels.com',
};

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
    // Re-tenta com query cache-buster caso o navegador tenha cache sem header CORS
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
  const { x, y, w, h, radius = 16 } = rect;

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = '#141417';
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
    ctx.fillStyle = '#141417';
    ctx.fillRect(x, y, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FAFAFA';
    ctx.font = `600 ${Math.round(w * 0.065)}px Georgia, "Times New Roman", serif`;
    ctx.fillText(brandTitle.toUpperCase(), x + w / 2, y + h / 2 - 12);

    ctx.fillStyle = '#71717A';
    ctx.font = `500 ${Math.round(
      w * 0.032
    )}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText(
      (slot?.label || 'Sem foto').toUpperCase(),
      x + w / 2,
      y + h / 2 + 22
    );
  }

  ctx.restore();

  // Moldura sutil do slot
  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 2;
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

function wrapMeasurementLines(ctx, items, maxWidth) {
  const parts = (items || [])
    .filter((item) => item && item.label && item.value)
    .map((item) => `${item.label}: ${item.value}`);

  if (parts.length === 0) return [];

  const lines = [];
  let currentLine = '';

  parts.forEach((part) => {
    const candidate = currentLine ? `${currentLine}   •   ${part}` : part;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = part;
    }
  });

  if (currentLine) lines.push(currentLine);
  return lines;
}

function drawAgencyContactFooter(ctx, width, baselineY, padX) {
  ctx.save();
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, baselineY - 38);
  ctx.lineTo(width - padX, baselineY - 38);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#A1A1AA';
  ctx.font =
    '500 22px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(AGENCY_CONTACT.formattedLine, width / 2, baselineY - 4);
  ctx.restore();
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
    category = 'Modelo',
    officeName = 'ÉVORA',
    officeSubtitle = 'MODELS',
    showAgencyContact = true,
  }
) {
  ctx.save();
  ctx.translate(offsetX, 0);

  // Fundo editorial
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, width, height);

  // Borda interna sutil
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  // Cabeçalho da Agência
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FAFAFA';
  ctx.font = '600 42px Georgia, "Times New Roman", serif';
  drawSpacedText(ctx, officeName.toUpperCase(), width / 2, 92, 12);

  ctx.fillStyle = '#A1A1AA';
  ctx.font =
    '500 18px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  drawSpacedText(ctx, officeSubtitle.toUpperCase(), width / 2, 134, 9);

  // Foto de Capa 3:4 centralizada
  const photoW = 870;
  const photoH = 1160;
  const photoX = (width - photoW) / 2;
  const photoY = 178;

  drawSlotOnCanvas(
    ctx,
    slot,
    { x: photoX, y: photoY, w: photoW, h: photoH, radius: 18 },
    loadedImg,
    officeName
  );

  // Nome do Talento & Categoria
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FAFAFA';
  ctx.font = '500 54px Georgia, "Times New Roman", serif';
  ctx.fillText(talentName, width / 2, 1418);

  ctx.fillStyle = '#A1A1AA';
  ctx.font =
    '500 20px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  drawSpacedText(
    ctx,
    String(category || 'MODELO').toUpperCase(),
    width / 2,
    1470,
    5
  );

  if (showAgencyContact) {
    drawAgencyContactFooter(ctx, width, 1608, 96);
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
    talentName = 'Talento',
    officeName = 'ÉVORA',
    officeSubtitle = 'MODELS',
    showAgencyContact = true,
  }
) {
  ctx.save();
  ctx.translate(offsetX, 0);

  // Fundo editorial
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, width, height);

  // Borda interna sutil
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  // Topo discreto
  const padX = 88;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F4F4F5';
  ctx.font = '600 28px Georgia, "Times New Roman", serif';
  ctx.fillText(talentName, padX, 92);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#71717A';
  ctx.font =
    '600 18px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(
    `${officeName.toUpperCase()} ${officeSubtitle.toUpperCase()}`.trim(),
    width - padX,
    92
  );

  // Grid 2x2 de Verso (3:4 por foto)
  const gap = 28;
  const cellW = (width - padX * 2 - gap) / 2;
  const cellH = Math.round(cellW * (4 / 3)); // ~664px
  const gridTop = 142;

  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cellX = padX + col * (cellW + gap);
    const cellY = gridTop + row * (cellH + gap);

    drawSlotOnCanvas(
      ctx,
      backSlots[i] || { label: `Verso ${i + 1}` },
      { x: cellX, y: cellY, w: cellW, h: cellH, radius: 14 },
      loadedImages[i] || null,
      officeName
    );
  }

  // Medidas do talento abaixo do grid
  const footerStartY = gridTop + cellH * 2 + gap + 32;
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerStartY);
  ctx.lineTo(width - padX, footerStartY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E4E4E7';
  ctx.font =
    '500 23px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const lines = wrapMeasurementLines(ctx, selectedSpecs, width - padX * 2);
  const maxLines = showAgencyContact ? 2 : 3;
  lines.slice(0, maxLines).forEach((line, idx) => {
    ctx.fillText(line, width / 2, footerStartY + 42 + idx * 34);
  });

  if (showAgencyContact) {
    drawAgencyContactFooter(ctx, width, 1608, padX);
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
      showAgencyContact,
    });
    return canvas;
  }

  // Spread horizontal Frente + Verso (2480 x 1680)
  const gutter = 80;
  const totalWidth = pageWidth * 2 + gutter;
  const canvas = document.createElement('canvas');
  canvas.width = totalWidth;
  canvas.height = pageHeight;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#09090B';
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

  // Linha divisória central entre Frente e Verso
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 2;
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
    showAgencyContact,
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

  const frontDataUrl = frontCanvas.toDataURL('image/jpeg', 0.94);
  const backDataUrl = backCanvas.toDataURL('image/jpeg', 0.94);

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
