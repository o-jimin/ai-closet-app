import { REMOVE_BG_API_KEY } from '@env';

export async function removeBackground(imageUri) {
  console.log('[REMOVEBG] 배경 제거 시작');
  try {
    const formData = new FormData();
    formData.append('image_file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'photo.jpg',
    });
    formData.append('size', 'auto');

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: { 'X-Api-Key': REMOVE_BG_API_KEY },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error('[REMOVEBG] API 에러:', response.status, errorText.substring(0, 100));
      throw new Error(`배경 제거 실패 (${response.status})`);
    }

    console.log('[REMOVEBG] 배경 제거 성공, 이미지 변환 중...');
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        console.log('[REMOVEBG] 이미지 변환 완료');
        resolve(reader.result);
      };
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('[REMOVEBG] 배경 제거 실패:', error.message);
    throw error;
  }
}
