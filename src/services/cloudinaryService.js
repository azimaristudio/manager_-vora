import { uploadMediaToR2 } from './storageService';

/**
 * Helper unificado de upload de mídia.
 * Delega para Cloudflare R2 (`uploadMediaToR2`) com compressão client-side.
 * Em ambiente local `npm run dev` sem Netlify Functions (/.netlify/functions/r2-upload-url retorna 404/HTML),
 * realiza fallback automático para o Cloudinary se as variáveis VITE_CLOUDINARY_* estiverem definidas.
 */
async function uploadImageFallbackCloudinary(file) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !uploadPreset) {
    throw new Error(
      'Serviço de upload R2 indisponível localmente e configuração de fallback do Cloudinary ausente (.env).'
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  let data = null;
  try {
    data = await response.json();
  } catch {
    // fallback caso o corpo não seja JSON válido
  }

  if (!response.ok || !data?.secure_url) {
    const remoteMessage = data?.error?.message;
    throw new Error(
      remoteMessage
        ? `Falha no upload para o Cloudinary: ${remoteMessage}`
        : `Falha no upload da imagem no Cloudinary (status ${response.status}).`
    );
  }

  return data.secure_url;
}

export async function uploadImageToCloudinary(file, folder = 'talents') {
  if (!file) {
    throw new Error('Nenhum arquivo de mídia foi informado para upload.');
  }

  try {
    return await uploadMediaToR2(file, folder);
  } catch (err) {
    const isLocalUnavailable = err?.code === 'R2_ENDPOINT_UNAVAILABLE';
    const hasCloudinaryFallback =
      Boolean(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim()) &&
      Boolean(import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim());

    if (isLocalUnavailable && hasCloudinaryFallback) {
      console.warn(
        '[upload] Netlify Function R2 indisponível no dev local; usando fallback do Cloudinary.'
      );
      return await uploadImageFallbackCloudinary(file);
    }

    throw err;
  }
}
