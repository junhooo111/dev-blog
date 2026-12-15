// 병아리 그림 생성: dotchi-pet 의 스프라이트 엔진(dist/shared/species.js)을 읽어 그린다. 사용법은 scripts/chick/README.md
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root = process.env.DOTCHI_PET_DIR ?? path.resolve(import.meta.dirname, '../../../desktop-tamagotchi');
const { spriteSet, frameToRgba } = await import(pathToFileURL(path.join(root,'dist/shared/species.js')).href);
const { encodePng } = await import(pathToFileURL(path.join(root,'scripts/lib/image.mjs')).href);
const W=1200,H=630, bg=[255,241,201];
const buf=new Uint8Array(W*H*4); for(let i=0;i<W*H;i++){buf[i*4]=bg[0];buf[i*4+1]=bg[1];buf[i*4+2]=bg[2];buf[i*4+3]=255;}
const place=(set,frame,scale,cx,base)=>{
  const f=set.frames[frame]; let x0=99,y0=99,x1=-1,y1=-1;
  f.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.'){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}));
  const {width,height,data}=frameToRgba(f,set.palette,scale);
  const ox=Math.round(cx-((x0+x1+1)/2)*scale), oy=Math.round(base-(y1+1)*scale);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){const s=(y*width+x)*4;if(data[s+3]<128)continue;const dx=x+ox,dy=y+oy;if(dx<0||dy<0||dx>=W||dy>=H)continue;const d=(dy*W+dx)*4;buf[d]=data[s];buf[d+1]=data[s+1];buf[d+2]=data[s+2];}
};
const mk=(acc)=>spriteSet('chick','adult',{variant:'default',accessory:acc,neck:'none',effect:'none',effectPhase:0});
// 가운데 큰 병아리(졸업 모자) 한 마리 + 양옆에 작은 동료 둘(안경, 기사)
place(mk('graduation'),'happyA',14,600,560);
place(mk('glasses'),'idleA',7,250,560);
place(mk('knight'),'idleA',7,950,560);
const out = path.resolve(process.argv[2] ?? 'thumbnail.png');
fs.writeFileSync(out,encodePng(W,H,buf)); console.log(fs.statSync(out).size,'bytes');
