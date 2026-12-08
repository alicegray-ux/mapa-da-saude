import {useEffect, useState} from 'react';
import {MapContainer, TileLayer, CircleMarker, Popup, useMap} from 'react-leaflet';
import type {Position} from '../services/location';
import type {Unit} from '../data';
import 'leaflet/dist/leaflet.css';

const defaultCenter:[number,number] = [-22.5231,-44.1042];
function Recenter({position,units}:{position:Position|null;units:Unit[]}) {
  const map = useMap();
  useEffect(()=>{
    const points:[number,number][] = units.flatMap(u=>u.position?[[u.position.latitude,u.position.longitude] as [number,number]]:[]);
    if(position) points.push([position.latitude,position.longitude]);
    if(points.length)map.fitBounds(points,{padding:[28,28],maxZoom:15});
    else map.setView(defaultCenter,12);
    map.invalidateSize();
  },[map,position,units]);
  return null;
}

export default function LocationMap({position,units}:{position:Position|null;units:Unit[]}) {
  const [tileError,setTileError] = useState(false);
  return <div>
    <div className="real-map" role="region" aria-label="Mapa de OpenStreetMap, com localização aproximada quando disponível">
      <MapContainer center={defaultCenter} zoom={12} scrollWheelZoom={false}>
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          eventHandlers={{tileerror:()=>setTileError(true)}}/>
        <Recenter position={position} units={units}/>
        {position&&<CircleMarker center={[position.latitude,position.longitude]} radius={10} pathOptions={{color:'#00694f',fillColor:'#008965',fillOpacity:0.8}}>
          <Popup>{position.source==='Geolocation API'?'Posição estimada pelo dispositivo.':'Referência aproximada do CEP. Não representa um imóvel.'}</Popup>
        </CircleMarker>}
        {units.filter(u=>u.position).map(u=><CircleMarker key={u.cnes} center={[u.position!.latitude,u.position!.longitude]} radius={8}
          pathOptions={{color:u.kind==='UBS'?'#165b9a':u.kind==='UPA'?'#b34b00':'#7d308f',fillOpacity:0.85}}>
          <Popup><b>{u.name}</b><br/>{u.address}<br/>CNES {u.cnes}<br/>Cadastro: {u.updatedAt}<br/><a href={u.source} target="_blank" rel="noreferrer">Ficha CNES</a></Popup>
        </CircleMarker>)}
      </MapContainer>
    </div>
    {tileError&&<p role="status" className="note">Não foi possível carregar parte do mapa. Confira sua conexão; o endereço continua disponível em texto.</p>}
    <p className="micro">{position?'Verde: sua referência aproximada.':'Sem marcador da sua posição: localização específica indisponível.'} Azul: UBS; laranja: UPA; roxo: hospital. Coordenadas das unidades conforme CNES, sujeitas a inconsistências. {units.filter(u=>!u.position).length>0&&`${units.filter(u=>!u.position).length} unidade(s) sem coordenadas utilizáveis permanecem na lista.`} Rotas por vias ainda não estão disponíveis.</p>
  </div>;
}
