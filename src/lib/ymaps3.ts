import React from 'react';
import ReactDom from 'react-dom';

declare global {
  interface Window {
    ymaps3: any;
  }
}

const loadYmapsScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {

    if (window.ymaps3) {
      return resolve();
    }

    const script = document.createElement('script');
    

    const apiKey = import.meta.env.VITE_YMAPS_API_KEY;

    if (!apiKey) {
      return reject(new Error('API ключ для Яндекс.Карт не найден. Добавьте VITE_YMAPS_API_KEY в .env'));
    }

    script.src = `https://api-maps.yandex.ru/v3/?apikey=${apiKey}&lang=ru_RU`;
    script.async = true;
    

    script.onload = () => resolve();
    

    script.onerror = () => reject(new Error('Не удалось загрузить скрипт Яндекс.Карт'));

    document.head.appendChild(script);
  });
};

await loadYmapsScript();

const ymaps3 = window.ymaps3;

const [ymaps3React] = await Promise.all([
  ymaps3.import('@yandex/ymaps3-reactify'),
  ymaps3.ready
]);

export const reactify = ymaps3React.reactify.bindTo(React, ReactDom);
export const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker } = reactify.module(ymaps3);