import SearchControl from './SearchControl';
import { useMapStore } from '../store/useMapStore';
import { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker, reactify } from '../lib/ymaps3';
import type {YMapLocationRequest} from 'ymaps3';

export default function Map() {
  const { center, zoom } = useMapStore();

  const location: YMapLocationRequest = {
    center,
    zoom,
    duration: 500
  }

  return (
    <div className='panel'>
    
      <SearchControl />

      <YMap 
        location={reactify.useDefault(location as YMapLocationRequest)}
        className='rounded-2xl'
      >
        <YMapDefaultSchemeLayer />
        <YMapDefaultFeaturesLayer />
        <YMapMarker 
          coordinates={reactify.useDefault(location.center)} 
          draggable={true}
        >
          <div style={{
             width: '20px', height: '20px', 
             backgroundColor: 'red', borderRadius: '50%', 
             border: '2px solid white', boxShadow: '0 0 5px rgba(0,0,0,0.5)'
          }} />
        </YMapMarker>
      </YMap>
    </div>
  );
}
