import type { City } from '../api/geo'

export const POPULAR_CITIES: City[] = [
    { name: 'Москва', label: 'Москва', lat: 55.7558, lon: 37.6173 },
    { name: 'Санкт-Петербург', label: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351 },
    { name: 'Ижевск', label: 'Ижевск', lat: 56.8527, lon: 53.2115 },
    { name: 'Казань', label: 'Казань', lat: 55.7887, lon: 49.1221 },
    { name: 'Екатеринбург', label: 'Екатеринбург', lat: 56.8389, lon: 60.6057 },
    { name: 'Новосибирск', label: 'Новосибирск', lat: 55.0084, lon: 82.9357 },
    { name: 'Нижний Новгород', label: 'Нижний Новгород', lat: 56.2965, lon: 43.9361 },
    { name: 'Самара', label: 'Самара', lat: 53.1959, lon: 50.1002 },
    { name: 'Пермь', label: 'Пермь', lat: 58.0105, lon: 56.2502 },
    { name: 'Уфа', label: 'Уфа', lat: 54.7388, lon: 55.9721 },
    { name: 'Краснодар', label: 'Краснодар', lat: 45.0355, lon: 38.9753 },
    { name: 'Воронеж', label: 'Воронеж', lat: 51.672, lon: 39.1843 },
    { name: 'Ростов-на-Дону', label: 'Ростов-на-Дону', lat: 47.2357, lon: 39.7015 },
    { name: 'Челябинск', label: 'Челябинск', lat: 55.1644, lon: 61.4368 },
    { name: 'Омск', label: 'Омск', lat: 54.9885, lon: 73.3242 },
]

export const DEFAULT_CITY: City = POPULAR_CITIES[0]
