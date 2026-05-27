import { REMOVE_BG_API_KEY } from '@env';

export async function removeBackground(imageUri) {
  const formData = new FormData();
  formData.append('image_file', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'photo.jpg',
  });
  formData.append('size', 'auto');

  const response = await fetch('https://api.remove.bg/v1.0/removebg', {
    method: 'POST',
    headers: {
      'X-Api-Key': REMOVE_BG_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('배경 제거에 실패했습니다');
  }

  const blob = await response.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}
