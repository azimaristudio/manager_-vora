import imageCompression from 'browser-image-compression';

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/quicktime',
  'video/webm',
]);
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function replaceExtension(filename, newExt) {
  const base = String(filename || 'media').replace(/\.[^.]+$/, '');
  return `${base || 'media'}.${newExt}`;
}

export const IMAGE_COMPRESSION_PRESETS = {
  photo: { maxWidthOrHeight: 1600, initialQuality: 0.82, maxSizeMB: 0.4 },
  composite: { maxWidthOrHeight: 2200, initialQuality: 0.88, maxSizeMB: 1.2 },
};
const SKIP_WEBP_BELOW_BYTES = 150 * 1024;

async function tryCompress(file, preset, mimeType) {
  try {
    const blob = await imageCompression(file, {
      ...preset,
      useWebWorker: true,
      fileType: mimeType,
    });
    if (blob && blob.type === mimeType) return blob;
  } catch (err) {
    console.warn(`[storageService] Compressão ${mimeType} falhou:`, err);
  }
  return null;
}

async function compressEditorialImage(file, presetName = 'photo') {
  const preset =
    IMAGE_COMPRESSION_PRESETS[presetName] || IMAGE_COMPRESSION_PRESETS.photo;

  if (file.type === 'image/webp' && file.size < SKIP_WEBP_BELOW_BYTES) {
    return file;
  }

  let blob = await tryCompress(file, preset, 'image/webp');
  let ext = 'webp';
  if (!blob) {
    blob = await tryCompress(file, preset, 'image/jpeg');
    ext = 'jpg';
  }

  if (!blob) {
    console.warn(
      '[storageService] Compressão falhou; enviando arquivo original.'
    );
    return file;
  }

  if (blob.size > file.size && ALLOWED_IMAGE_TYPES.has(file.type)) {
    return file;
  }

  return new File([blob], replaceExtension(file.name, ext), {
    type: blob.type,
    lastModified: Date.now(),
  });
}

function createUnavailableError(message) {
  const err = new Error(message);
  err.code = 'R2_ENDPOINT_UNAVAILABLE';
  return err;
}

export async function uploadMediaToR2(file, folder = 'talents', options = {}) {
  if (!file) {
    throw new Error('Nenhum arquivo foi informado para upload.');
  }

  let finalFile = file;
  const rawType = String(file.type || '').trim().toLowerCase();

  if (rawType.startsWith('image/')) {
    const preset =
      options.preset || (folder === 'composites' ? 'composite' : 'photo');
    finalFile = await compressEditorialImage(file, preset);
  } else if (rawType.startsWith('video/')) {
    if (!ALLOWED_VIDEO_TYPES.has(rawType)) {
      throw new Error(
        'Formato de vídeo não suportado. Utilize MP4, MOV ou WebM.'
      );
    }
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error(
        'O vídeo excede o limite máximo de 50 MB permitido para upload.'
      );
    }
  } else {
    throw new Error(
      'Tipo de arquivo inválido. Envie apenas imagens (JPG, PNG, WebP) ou vídeos (MP4, MOV, WebM).'
    );
  }

  const finalContentType = String(finalFile.type || rawType)
    .trim()
    .toLowerCase();

  if (
    rawType.startsWith('image/') &&
    !ALLOWED_IMAGE_TYPES.has(finalContentType)
  ) {
    throw new Error(
      'Formato de imagem não suportado. Utilize JPG, PNG ou WebP.'
    );
  }

  let presignRes;
  try {
    presignRes = await fetch('/.netlify/functions/r2-upload-url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileName: finalFile.name,
        contentType: finalContentType,
        folder,
      }),
    });
  } catch {
    throw createUnavailableError(
      'Serviço /.netlify/functions/r2-upload-url inacessível.'
    );
  }

  const resContentType =
    presignRes.headers.get('content-type')?.toLowerCase() || '';

  // Em `npm run dev` local sem Netlify CLI, rotas desconhecidas retornam 404 ou index.html (text/html)
  if (presignRes.status === 404 || !resContentType.includes('application/json')) {
    throw createUnavailableError(
      'Netlify Function de upload R2 indisponível neste ambiente. Use "netlify dev" para testar uploads localmente.'
    );
  }

  let presignData = null;
  try {
    presignData = await presignRes.json();
  } catch {
    throw createUnavailableError(
      'Resposta inválida ao solicitar URL assinada do R2.'
    );
  }

  if (!presignRes.ok || !presignData?.uploadUrl || !presignData?.publicUrl) {
    throw new Error(
      presignData?.error ||
        `Falha ao gerar URL de upload para o Cloudflare R2 (status ${presignRes.status}).`
    );
  }

  const putRes = await fetch(presignData.uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': finalContentType,
    },
    body: finalFile,
  });

  if (!putRes.ok) {
    throw new Error(
      `Falha ao enviar mídia diretamente para o Cloudflare R2 (status ${putRes.status}).`
    );
  }

  return presignData.publicUrl;
}
