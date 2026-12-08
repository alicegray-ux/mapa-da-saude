import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const snapshot=JSON.parse(await readFile(new URL('../src/data/cnes-vr.json',import.meta.url),'utf8'));
assert.equal(snapshot.municipality,'330630');
assert(snapshot.source.startsWith('https://apidadosabertos.saude.gov.br/'));
assert.equal(new Set(snapshot.units.map(u=>u.cnes)).size,snapshot.units.length);
assert(snapshot.units.some(u=>u.district==='SIDERLANDIA'));
for(const u of snapshot.units){
 assert.match(u.cnes,/^[0-9]{7}$/);
 assert(!/exemplo|fictício/i.test(u.name));
 assert.match(u.updatedAt,/^\d{4}-\d{2}-\d{2}$/);
 assert(u.source.startsWith('https://cnes2.datasus.gov.br/'));
 if(u.kind==='Hospital')assert(u.emergencySource);
 if(u.kind==='UBS')assert.equal(u.services.length,0,'não presumir serviços específicos');
 if(u.position){assert(u.position.latitude>=-22.7&&u.position.latitude<=-22.3);assert(u.position.longitude>=-44.25&&u.position.longitude<=-43.9);}
 else assert(u.coordinateWarning);
}
assert(snapshot.units.find(u=>u.cnes==='0024589').position===null,'omite coordenadas fora da região');
console.log(`Cadastro verificado: ${snapshot.units.length} unidades reais, fontes, datas, serviços e coordenadas.`);
