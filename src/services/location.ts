export type Position = {latitude:number;longitude:number;source:string};
export type LocationResult = {
  address:{cep:string;logradouro:string;bairro:string;localidade:string;uf:string};
  position:Position|null;
  warning:string|null;
};

export async function findCep(cep:string, signal:AbortSignal):Promise<LocationResult> {
  const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  let response:Response;
  try {
    response = await fetch(`${base}/api/localizacao/cep/${encodeURIComponent(cep)}`, {signal});
  } catch (error) {
    if(signal.aborted) throw error;
    throw new Error('Não foi possível conectar à API. Verifique se o backend está em execução.');
  }
  if(!response.headers.get('content-type')?.includes('json'))
    throw new Error('API não configurada neste endereço. Inicie o backend ou configure VITE_API_URL.');
  const data = await response.json();
  if(!response.ok) throw new Error(data.detail || (response.status===429 ? 'Muitas consultas. Aguarde e tente novamente.' : 'Não foi possível consultar o CEP.'));
  return data;
}
