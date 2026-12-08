import {useEffect, useState} from 'react';
import {MapContainer, TileLayer, CircleMarker, Popup, useMap} from 'react-leaflet';
import type {Position} from '../services/location';
import 'leaflet/dist/leaflet.css';

const defaultCenter:[number,number] = [-22.5231,-44.1042];
function Recenter({position}:{position:Position|null}) {
  const map = useMap();
  useEffect(()=>{
    map.setView(position ? [position.latitude,position.longitude] : defaultCenter,position ? 15 : 12);
    map.invalidateSize();
  },[map,position]);
  return null;
}

export default function LocationMap({position}:{position:Position|null}) {
  const [tileError,setTileError] = useState(false);
  return <div>
    <div className="real-map" role="region" aria-label="Mapa de OpenStreetMap, com localização aproximada quando disponível">
      <MapContainer center={defaultCenter} zoom={12} scrollWheelZoom={false}>
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          eventHandlers={{tileerror:()=>setTileError(true)}}/>
        <Recenter position={position}/>
        {position&&<CircleMarker center={[position.latitude,position.longitude]} radius={10} pathOptions={{color:'#00694f',fillColor:'#008965',fillOpacity:0.8}}>
          <Popup>Referência aproximada do CEP. Não representa um imóvel.</Popup>
        </CircleMarker>}
      </MapContainer>
    </div>
    {tileError&&<p role="status" className="note">Não foi possível carregar parte do mapa. Confira sua conexão; o endereço continua disponível em texto.</p>}
    <p className="micro">{position?'Referência aproximada do CEP.':'Sem coordenadas: exibindo a região de Volta Redonda.'} As unidades fictícias não são marcadas neste mapa. Rotas e distâncias reais ainda não estão disponíveis.</p>
  </div>;
}
