import snapshot from './data/cnes-vr.json';
import type {Position} from './services/location';
export type Kind = 'UBS' | 'UPA' | 'Hospital' | 'Todas';
export type Unit = {id:number;cnes:string;kind:Exclude<Kind,'Todas'>;name:string;address:string;district:string;cep:string;phone:string;hours:string;updatedAt:string;position:Position|null;coordinateWarning:string|null;services:string[];source:string;emergencySource:string|null};
export const units = snapshot.units as Unit[];
export const catalog = snapshot;
export function distanceKm(a:Position,b:Position){
 const rad=(v:number)=>v*Math.PI/180;
 const dLat=rad(b.latitude-a.latitude),dLon=rad(b.longitude-a.longitude);
 const h=Math.sin(dLat/2)**2+Math.cos(rad(a.latitude))*Math.cos(rad(b.latitude))*Math.sin(dLon/2)**2;
 return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-Math.min(1,h)));
}
export const categories:{id:Kind;label:string;desc:string;icon:string}[]=[{id:'UBS',label:'UBS',desc:'Unidade Básica de Saúde',icon:'home'},{id:'UPA',label:'UPA',desc:'Unidade de Pronto Atendimento',icon:'cross'},{id:'Hospital',label:'Hospital',desc:'Com pronto atendimento',icon:'hospital'},{id:'Todas',label:'Todas as unidades',desc:'Ver todas as categorias',icon:'pin'}];
