// Dados sintéticos: não representam unidades reais nem disponibilidade de atendimento.
export type Kind = 'UBS' | 'UPA' | 'Hospital' | 'Todas';
export type Unit = {id:number;kind:Exclude<Kind,'Todas'>;name:string;address:string;distance:number;services:string[];x:number;y:number};
export const units:Unit[]=[
 {id:1,kind:'UBS',name:'UBS Exemplo A',address:'Rua Modelo, 120 · Bairro Exemplo',distance:0.8,services:['Atendimento geral','Vacinação','Curativos'],x:155,y:100},
 {id:2,kind:'UBS',name:'UBS Exemplo B',address:'Avenida Modelo, 245 · Bairro Exemplo',distance:1.5,services:['Atendimento geral','Vacinação'],x:335,y:218},
 {id:3,kind:'UPA',name:'UPA Exemplo A',address:'Rua Ilustrativa, 40 · Bairro Exemplo',distance:2.1,services:['Pronto atendimento'],x:380,y:90},
 {id:4,kind:'Hospital',name:'Hospital Exemplo A',address:'Avenida Ilustrativa, 300 · Bairro Exemplo',distance:3.2,services:['Pronto atendimento'],x:95,y:240},
];
export const categories:{id:Kind;label:string;desc:string;icon:string}[]=[{id:'UBS',label:'UBS',desc:'Unidade Básica de Saúde',icon:'home'},{id:'UPA',label:'UPA',desc:'Unidade de Pronto Atendimento',icon:'cross'},{id:'Hospital',label:'Hospital',desc:'Com pronto atendimento',icon:'hospital'},{id:'Todas',label:'Todas as unidades',desc:'Ver todas as categorias',icon:'pin'}];
