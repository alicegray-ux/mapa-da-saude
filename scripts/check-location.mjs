import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const source=await readFile(new URL('../src/services/location.ts',import.meta.url),'utf8');
async function service(env) {
  const {outputText}=ts.transpileModule(source.replaceAll('import.meta.env',JSON.stringify(env)),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext}});
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}
const {findCep}=await service({DEV:false,VITE_API_URL:''});
const signal=new AbortController().signal;
const postal={cep:'27215010',city:'Volta Redonda',state:'RJ',street:'Travessa Bernardino Valim',neighborhood:'Aterrado',location:{coordinates:{latitude:'-22.51',longitude:'-44.10'}}};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});
const originalFetch=globalThis.fetch;
let calls=[];
function respond(response) {globalThis.fetch=async(url,options)=>{calls.push({url,options});return response();};}
try {
  respond(()=>json(postal));
  const result=await findCep('27215-010',signal);
  assert.equal(calls.at(-1).url,'https://brasilapi.com.br/api/cep/v2/27215010');
  assert.equal(calls.at(-1).options.signal,signal);
  assert.equal(result.address.bairro,'Aterrado');
  assert.equal(result.position.latitude,-22.51);
  const before=calls.length;
  await assert.rejects(()=>findCep('123',signal),/oito dígitos/);
  assert.equal(calls.length,before);
  for(const coordinates of [undefined,{}, {latitude:'',longitude:''},{latitude:true,longitude:null},{latitude:0,longitude:0},{latitude:'NaN',longitude:-44.1},{latitude:-22.52306,longitude:-44.10417}]) {
    respond(()=>json({...postal,location:{coordinates}}));
    const addressOnly=await findCep('27215010',signal);
    assert.equal(addressOnly.position,null);
    assert.equal(addressOnly.address.logradouro,postal.street);
  }
  respond(()=>json({...postal,city:'São Paulo',state:'SP'}));
  await assert.rejects(()=>findCep('01001000',signal),/apenas CEPs de Volta Redonda/);
  respond(()=>json({}));
  await assert.rejects(()=>findCep('27215010',signal),/preencha o endereço manualmente/);
  for(const [status,message] of [[404,/CEP não encontrado/],[429,/Muitas consultas/],[500,/preencha o endereço manualmente/]]) {
    respond(()=>json({detail:'VITE_API_URL segredo técnico'},status));
    await assert.rejects(()=>findCep('27215010',signal),message);
  }
  for(const response of [()=>new Response('<html>Pages</html>',{headers:{'content-type':'text/html'}}),()=>new Response('{',{headers:{'content-type':'application/json'}}),()=>{throw new TypeError('Failed to fetch');}]) {
    respond(response);
    await assert.rejects(()=>findCep('27215010',signal),/preencha o endereço manualmente/);
  }
  const controller=new AbortController();controller.abort();
  respond(()=>{throw controller.signal.reason;});
  await assert.rejects(()=>findCep('27215010',controller.signal),{name:'AbortError'});
  for(const [env,url] of [[{DEV:true,VITE_API_URL:''},'/api/localizacao/cep/27215010'],[{DEV:false,VITE_API_URL:'https://api.example.test/'},'https://api.example.test/api/localizacao/cep/27215010']]) {
    const backend=await service(env);
    respond(()=>json(result));
    assert.deepEqual(await backend.findCep('27215-010',signal),result);
    assert.equal(calls.at(-1).url,url);
  }
  console.log('Consulta de CEP: build estático, backend, validação, coordenadas, erros e cancelamento OK.');
} finally {globalThis.fetch=originalFetch;}
