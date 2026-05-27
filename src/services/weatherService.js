import * as Location from 'expo-location';
import { OPENWEATHER_API_KEY } from '@env';

export async function getCurrentWeather() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('위치 권한이 필요합니다');
  }

  const location = await Location.getCurrentPositionAsync({});
  const { latitude, longitude } = location.coords;

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('날씨 정보를 가져올 수 없습니다');
  }

  const data = await response.json();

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
}

export async function getWeatherByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('도시 날씨 정보를 가져올 수 없습니다');
  }

  const data = await response.json();

  return {
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    description: data.weather[0].description,
    icon: data.weather[0].icon,
    iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
    rain: data.rain?.['1h'] || 0,
    city: data.name,
  };
}
