import {readFile,writeFile} from 'node:fs/promises';

const endpoint='https://apidadosabertos.saude.gov.br/cnes/estabelecimentos';
const emergencySource='https://www2.voltaredonda.rj.gov.br/sms/index.php/component/content/article/12-interno/21-rede-de-urgencia-e-emergencia';
const hospitalSources={
  25135:emergencySource,
  25143:emergencySource,
  2708078:'https://www.voltaredonda.rj.gov.br/comunicacao/noticias/29-sms/12376-hospital-dr-nelson-dos-santos-gon%C3%A7alves-se-destaca-por-atendimento-especializado-e-servi%C3%A7os-de-refer%C3%AAncia-em-volta-redonda/'
};
let records=[];
if(process.argv[2]) records=JSON.parse((await readFile(process.argv[2],'utf8')).replace(/^\uFEFF/,''));
else for(const type of [2,73,5,7]) {
  let complete=false;
  for(let offset=0;offset<1000;offset+=20){
    const url=`${endpoint}?codigo_municipio=330630&codigo_tipo_unidade=${type}&limit=20&offset=${offset}`;
    const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw Error(`CNES HTTP ${response.status}`);
    const batch=(await response.json()).estabelecimentos;
    if(!Array.isArray(batch))throw Error('Resposta CNES inválida');
    records.push(...batch);
    if(batch.length<20){complete=true;break;}
  }
  if(!complete)throw Error('Paginação incompleta');
}
const units=[];
for(const r of records){
  if(r.codigo_municipio!==330630||r.estabelecimento_faz_atendimento_ambulatorial_sus!=='SIM'||r.codigo_motivo_desabilitacao_estabelecimento!=null)continue;
  const kind=r.codigo_tipo_unidade===2&&/^UBS(F)?\s/.test(r.nome_fantasia)?'UBS':
    r.codigo_tipo_unidade===73&&/^UPA\s/.test(r.nome_fantasia)?'UPA':hospitalSources[r.codigo_cnes]?'Hospital':null;
  if(!kind)continue;
  const lat=r.latitude_estabelecimento_decimo_grau,lon=r.longitude_estabelecimento_decimo_grau;
  // Envelope conservador da região municipal; não equivale a validação do imóvel.
  const position=typeof lat==='number'&&typeof lon==='number'&&lat>=-22.7&&lat<=-22.3&&lon>=-44.25&&lon<=-43.9&&
    !(Math.abs(lat+22.52306)<0.00002&&Math.abs(lon+44.10417)<0.00002)?{latitude:lat,longitude:lon,source:'CNES'}:null;
  units.push({id:r.codigo_cnes,cnes:String(r.codigo_cnes).padStart(7,'0'),kind,name:r.nome_fantasia,
    address:`${r.endereco_estabelecimento}, ${r.numero_estabelecimento} · ${r.bairro_estabelecimento} · Volta Redonda – RJ`,
    district:r.bairro_estabelecimento,cep:r.codigo_cep_estabelecimento,phone:r.numero_telefone_estabelecimento||'Não informado no CNES',
    hours:r.descricao_turno_atendimento||'Não informado no CNES',updatedAt:r.data_atualizacao,
    position,coordinateWarning:position?null:'Coordenadas ausentes ou fora da região esperada; marcador omitido.',
    services:kind==='UBS'?[]:['Pronto atendimento'],
    source:`https://cnes2.datasus.gov.br/Mod_Ind_Unidade.asp?VCo_Unidade=${r.codigo_estabelecimento_saude}`,
    emergencySource:kind==='Hospital'?hospitalSources[r.codigo_cnes]:kind==='UPA'?emergencySource:null});
}
if(!units.some(u=>u.kind==='UBS')||!units.some(u=>u.kind==='UPA')||!units.some(u=>u.kind==='Hospital'))throw Error('Base incompleta');
if(new Set(units.map(u=>u.cnes)).size!==units.length)throw Error('CNES duplicado');
const snapshot={source:endpoint,collectedAt:new Date().toISOString(),municipality:'330630',
  criteria:'UBS/UBSF e UPA identificadas pelo nome e tipo CNES, ativas segundo ausência de motivo de desabilitação, atendimento ambulatorial SUS SIM. Hospitais limitados à seleção com evidência municipal de urgência. Não é diretório exaustivo nem garantia de funcionamento atual.',units};
await writeFile(new URL('../src/data/cnes-vr.json',import.meta.url),JSON.stringify(snapshot,null,2)+'\n');
console.log(`${units.length} unidades: ${units.filter(u=>u.kind==='UBS').length} UBS, ${units.filter(u=>u.kind==='UPA').length} UPA, ${units.filter(u=>u.kind==='Hospital').length} hospitais; ${units.filter(u=>!u.position).length} sem marcador.`);
