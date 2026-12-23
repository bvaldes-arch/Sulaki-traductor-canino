import fs from 'node:fs';const D=JSON.parse(fs.readFileSync('g.json'));
const ms=(k,a,tb,tt)=>{const at=(i,t)=>k[i][2]>=t?{x:k[i][0]*a,y:k[i][1]}:null,best=(i,j,t)=>at(k[i][2]>=k[j][2]?i:j,t);const b=at(12,tb),t=at(13,tt),e=best(2,8,tb),fp=best(0,6,tb),hp=best(3,9,tb);if(!b||!e)return null;const L=Math.hypot(b.x-e.x,b.y-e.y);if(L<.08)return null;
return{side:Math.abs(b.x-e.x)/L,tail:t?(b.y-t.y)/L:null,bow:!!(fp&&hp&&Math.abs(fp.y-e.y)<.2*L&&hp.y-b.y>.5*L&&e.y-b.y>.35*L&&Math.abs(b.x-e.x)/L>.5)}};
const f=v=>v>.2?'alta':v<-.35?'baja':'media';
for(const[tb,tt]of[[.35,.35],[.5,.5],[.6,.6],[.6,.7],[.7,.8]]){const C={alta:{alta:0,media:0,baja:0},media:{alta:0,media:0,baja:0},baja:{alta:0,media:0,baja:0}};let ghost={alta:0,media:0,baja:0},cov=0,G=0,bow=[0,0,0,0];
for(const{g,p,a}of D){const x=ms(g,a,.5,.5),y=ms(p,a,tb,tt);if(y&&y.side>.6&&y.tail!==null){if(x&&x.tail!==null)C[f(x.tail)][f(y.tail)]++;else ghost[f(y.tail)]++;}if(x&&x.side>.6&&x.tail!==null){G++;if(y&&y.side>.6&&y.tail!==null)cov++;}if(x&&y)bow[(x.bow?2:0)+(y.bow?1:0)]++;}
console.log(tb,tt,'cobertura',(cov/G).toFixed(2),JSON.stringify(C),'sin etiqueta',JSON.stringify(ghost),'reverencia nn,ns,sn,ss',bow.join());}
