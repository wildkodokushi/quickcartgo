import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useMapStore } from '../store/useMapStore';
import useDebounce from '../hooks/useDebounce';

interface SuggestItem {
  type: string;
  title: { text: string };
  subtitle?: { text: string };
  value: string;
  uri: string;
}

export default function SearchControl() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 400);
  const setLocation = useMapStore((state) => state.setLocation);

  // Запрос подсказок (работает отлично)
  const { data, isLoading } = useQuery({
    queryKey: ['suggest', debouncedQuery],
    queryFn: async () => {
      const ymaps3 = (window as any).ymaps3;
      if (!ymaps3) throw new Error('Yandex Maps API не загружен');
      return await ymaps3.suggest({ text: debouncedQuery }) as SuggestItem[];
    },
    enabled: debouncedQuery.length > 2,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  // Прямой запрос к API Геокодера через fetch
    const goToLocation = async (searchText: string) => {
    try {
      // Берем НОВЫЙ ключ для геокодера!
      const apiKey = import.meta.env.VITE_GEOCODER_API_KEY;
      
      if (!apiKey) throw new Error('Ключ геокодера не найден в .env');

      const url = `https://geocode-maps.yandex.ru/1.x/?apikey=${apiKey.trim()}&geocode=${encodeURIComponent(searchText)}&format=json&results=1`;
      
      console.log('Запрос к Геокодеру:', url);

      const response = await fetch(url);
      
      if (!response.ok) {
        const errText = await response.text();
        console.error('Ответ сервера Яндекса:', errText);
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();
      const featureMember = json.response.GeoObjectCollection.featureMember;
      
      if (featureMember && featureMember.length > 0) {
        const pos = featureMember[0].GeoObject.Point.pos;
        const [lon, lat] = pos.split(' ').map(Number);
        setLocation([lon, lat], 15);
        setQuery(searchText);
      } else {
        alert('Адрес не найден');
      }
    } catch (err: any) {
      console.error('Ошибка при поиске:', err);
      alert(`Ошибка: ${err.message}. Смотрите консоль (F12).`);
    }
  };

  // Обработка клика по подсказке
  const handleSelect = (item: SuggestItem) => {
    setQuery(item.title.text);
    goToLocation(item.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) goToLocation(query);
  };

  return (
    <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 10, width: '350px' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск мест..."
          style={{ flex: 1, padding: '10px', fontSize: '16px', borderRadius: '4px 0 0 4px', border: '1px solid #ccc', outline: 'none' }}
        />
        <button type="submit" style={{ padding: '10px 15px', cursor: 'pointer', backgroundColor: '#ffdb4d', border: '1px solid #ffdb4d', borderRadius: '0 4px 4px 0', fontWeight: 'bold' }}>
          🔍
        </button>
      </form>

      {isLoading && debouncedQuery.length > 2 && <div style={{ background: 'white', padding: '10px', marginTop: '4px' }}>Загрузка...</div>}

      {data && data.length > 0 && query !== data[0].title.text && (
        <ul style={{ listStyle: 'none', padding: 0, margin: '4px 0 0 0', background: 'white', borderRadius: '4px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          {data.map((item, index) => (
            <li 
              key={index} 
              onClick={() => handleSelect(item)}
              style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
            >
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{item.title.text}</div>
              {item.subtitle && <div style={{ fontSize: '12px', color: '#666' }}>{item.subtitle.text}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}