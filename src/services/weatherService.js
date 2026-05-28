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

    const location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;
    console.log('[WEATHER] GPS 좌표:', latitude.toFixed(4), longitude.toFixed(4));

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`날씨 API 에러: ${response.status}`);

    const data = await response.json();
    console.log('[WEATHER] 날씨 조회 성공:', data.name, data.main.temp + '°C');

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
    console.log('[WEATHER] 현재 날씨 조회 실패:', error.message);
    throw error;
  }
}

export async function getWeatherByCity(city) {
  console.log('[WEATHER] 도시 날씨 조회:', city);
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`도시 날씨 조회 실패: ${city} (${response.status})`);

    const data = await response.json();
    console.log('[WEATHER] 도시 날씨 성공:', data.name, data.main.temp + '°C');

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
    console.log('[WEATHER] 도시 날씨 조회 실패:', error.message);
    throw error;
  }
}

/**
 * 도시의 5일 예보를 가져와서 날짜별로 정리
 * @param {string} city - 도시명 (영어)
 * @param {string} startDate - YYYY-MM-DD
 * @param {number} nights - 숙박 일수
 * @returns {Array} 일자별 날씨 [{date, temp, description, icon}]
 */
export async function getForecastByCity(city, startDate, nights) {
  console.log('[WEATHER] 5일 예보 조회:', city, startDate, nights + '박');
  try {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`예보 조회 실패: ${city} (${response.status})`);

    const data = await response.json();
    const days = nights + 1;
    const forecasts = [];

    for (let i = 0; i < days; i++) {
      const targetDate = new Date(startDate);
      targetDate.setDate(targetDate.getDate() + i);
      const targetStr = targetDate.toISOString().split('T')[0];

      // 해당 날짜의 12:00 예보를 찾음 (없으면 해당 날짜 첫 예보)
      const dayForecasts = data.list.filter((f) => f.dt_txt.startsWith(targetStr));
      const noon = dayForecasts.find((f) => f.dt_txt.includes('12:00:00')) || dayForecasts[0];

      if (noon) {
        forecasts.push({
          date: targetStr,
          temp: Math.round(noon.main.temp),
          description: noon.weather[0].description,
          icon: noon.weather[0].icon,
          rain: noon.rain?.['3h'] || 0,
        });
        console.log('[WEATHER] 예보:', targetStr, noon.main.temp.toFixed(1) + '°C', noon.weather[0].description);
      }
    }

    console.log('[WEATHER] 예보 조회 완료:', forecasts.length + '/' + days, '일');
    return { forecasts, city: data.city.name };
  } catch (error) {
    console.log('[WEATHER] 예보 조회 실패:', error.message);
    throw error;
  }
}
