export type Position = {latitude:number;longitude:number;source:string};
export type LocationResult = {
  address:{cep:string;logradouro:string;bairro:string;localidade:string;uf:string};
  position:Position|null;
  warning:string|null;
};

const unavailable = 'Não foi possível consultar o CEP agora. Tente novamente ou preencha o endereço manualmente.';

function parseBrasilApi(data:any):LocationResult {
  if(!data || typeof data.city!=='string' || typeof data.state!=='string' || !/^[0-9]{8}$/.test(data.cep))
    throw new Error(unavailable);
  if(data.city.toLowerCase()!=='volta redonda' || data.state!=='RJ')
    throw new Error('Esta busca atende apenas CEPs de Volta Redonda – RJ.');
  const coordinates=data.location?.coordinates;
  const coordinate=(value:unknown)=>typeof value==='number' || (typeof value==='string' && value.trim()!=='') ? Number(value) : NaN;
  const latitude=coordinate(coordinates?.latitude), longitude=coordinate(coordinates?.longitude);
  let position:Position|null=null;
  if(Number.isFinite(latitude) && Number.isFinite(longitude) && latitude>=-22.7 && latitude<=-22.3 && longitude>=-44.25 && longitude<=-43.9 &&
    !(Math.abs(latitude-(-22.52306))<0.00002 && Math.abs(longitude-(-44.10417))<0.00002))
    position={latitude,longitude,source:'BrasilAPI CEP v2 / OpenStreetMap'};
  return {
    address:{cep:data.cep,logradouro:typeof data.street==='string'?data.street:'',bairro:typeof data.neighborhood==='string'?data.neighborhood:'',localidade:data.city,uf:data.state},
    position,
    warning:position ? 'Localização aproximada do CEP; não representa o imóvel nem um trajeto.' :
      'Endereço encontrado, mas sem coordenadas específicas confiáveis: o provedor pode retornar apenas o centro da cidade. O mapa mostra a região, sem marcador do CEP. Use a localização do dispositivo para obter sua posição.'
  };
}

export async function findCep(cep:string, signal:AbortSignal):Promise<LocationResult> {
  if(!/^[0-9]{5}-?[0-9]{3}$/.test(cep)) throw new Error('Informe um CEP com oito dígitos.');
  const normalized=cep.replace('-', '');
  const base = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');
  // O Pages não executa a API C#. Sem backend configurado, o build consulta o provedor público.
  const direct = !base && !import.meta.env.DEV;
  const url = direct ? `https://brasilapi.com.br/api/cep/v2/${normalized}` : `${base}/api/localizacao/cep/${normalized}`;
  let response:Response;
  try {
    response = await fetch(url, {signal});
  } catch (error) {
    if(signal.aborted) throw error;
    throw new Error(unavailable);
  }
  if(response.status===404) throw new Error('CEP não encontrado. Confira os números ou preencha o endereço manualmente.');
  if(response.status===422) throw new Error('Esta busca atende apenas CEPs de Volta Redonda – RJ.');
  if(response.status===429) throw new Error('Muitas consultas. Aguarde e tente novamente.');
  if(!response.ok) throw new Error(unavailable);
  if(!response.headers.get('content-type')?.includes('json'))
    throw new Error(unavailable);
  let data;
  try { data=await response.json(); } catch(error) { if(signal.aborted) throw error; throw new Error(unavailable); }
  if(direct) return parseBrasilApi(data);
  if(!data?.address || typeof data.address.logradouro!=='string' || typeof data.address.bairro!=='string') throw new Error(unavailable);
  return data as LocationResult;
}
