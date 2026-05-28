import * as Location from 'expo-location';
import { OPENWEATHER_API_KEY } from '@env';

export async function getCurrentWeather() {
  console.log('[WEATHER] 현재 위치 날씨 조회 시작');
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      console.warn('[WEATHER] 위치 권한 거부됨');
      throw new Error('위치 권한이 필요합니다');
    }
    console.log('[WEATHER] 위치 권한 허용됨, GPS 좌표 획득 중...');

    const location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;
    console.log('[WEATHER] GPS 좌표:', latitude.toFixed(4), longitude.toFixed(4));

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;
    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[WEATHER] API 응답 에러:', response.status, errorData?.message);
      throw new Error(`날씨 API 에러: ${response.status}`);
    }

    const data = await response.json();
    console.log('[WEATHER] 날씨 조회 성공:', data.name, data.main.temp + '°C', data.weather[0].description);

    return {
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      rain: data.rain?.['1h'] || 0,
      pop: data.clouds?.all || 0,
      city: data.name,
      wind: data.wind.speed,
    };
  } catch (error) {
    console.error('[WEATHER] 현재 날씨 조회 실패:', error.message);
    throw error;
  }
}

export async function getWeatherByCity(city) {
  console.log('[WEATHER] 도시 날씨 조회:', city);
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;
    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[WEATHER] 도시 날씨 API 에러:', response.status, errorData?.message);
      throw new Error(`도시 날씨 조회 실패: ${city} (${response.status})`);
    }

    const data = await response.json();
    console.log('[WEATHER] 도시 날씨 성공:', data.name, data.main.temp + '°C', data.weather[0].description);

    return {
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      rain: data.rain?.['1h'] || 0,
      city: data.name,
    };
  } catch (error) {
    console.error('[WEATHER] 도시 날씨 조회 실패:', error.message);
    throw error;
  }
}
