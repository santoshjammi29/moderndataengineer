import { access, readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const topics = JSON.parse(await readFile('src/data/atlas-topics.json', 'utf8'));
const versions = JSON.parse(await readFile('src/data/atlas-versions.json', 'utf8'));
const output = resolve(process.argv[2] || 'assets/visual-atlas');
await mkdir(output, { recursive: true });
const esc = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function lines(value, width) {
  const rows = [''];
  for (const word of value.split(/\s+/)) {
    const last = rows.length - 1;
    if (rows[last] && rows[last].length + word.length + 1 > width) rows.push(word);
    else rows[last] += (rows[last] ? ' ' : '') + word;
  }
  return rows;
}
function label(x,y,value,size,fill,bold=false) {
  return '<text x="'+x+'" y="'+y+'" font-family="Inter,DejaVu Sans,Arial,sans-serif" font-size="'+size+'" font-weight="'+(bold?700:400)+'" fill="'+fill+'">'+esc(value)+'</text>';
}
function poster(kicker,title,subtitle,flow,panels,footer,light,curriculum) {
  const [bg,card,ink,muted,accent] = light ? ['#f7fafb','#ffffff','#152533','#304455','#006861'] : ['#0d1824','#172a3b','#f3f8ff','#c7d9e5','#7ce4cb'];
  const text = (x,y,value,size,bold=false) => label(x,y,value,size,ink,bold);
  const box = (x,y,w,h) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="'+card+'" stroke="'+muted+'" stroke-width="1"/>';
  const body = [label(64,72,kicker,23,accent,true),text(64,150,title,53,true),label(64,207,subtitle,30,muted),...(curriculum ? [label(64,261,curriculum.join('   /   '),22,muted)] : []),label(64,308,curriculum ? 'Follow the mechanism' : 'Work through the stage',24,accent,true)];
  flow.forEach((item,i) => {
    const x=64+415*i;
    body.push(box(x,346,360,142));
    lines(item,20).forEach((s,j)=>body.push(text(x+24,407+j*40,s,28,true)));
    if (i<3) body.push('<path d="M'+(x+368)+' 417 h33 m-10 -9 l10 9 -10 9" fill="none" stroke="'+accent+'" stroke-width="3"/>');
  });
  panels.forEach(([heading,copy],i)=>{
    const x=64+i*551;
    body.push(box(x,566,518,296),label(x+27,626,heading,27,accent,true));
    lines(copy,31).forEach((s,j)=>body.push(text(x+27,687+j*38,s,26)));
  });
  body.push(label(64,939,footer,23,muted));
  return '<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 1728 972"><rect width="1728" height="972" fill="'+bg+'"/>'+body.join('')+'</svg>';
}
async function render(file,args,curriculum) {
  for (const light of [false,true]) {
    const svg = poster(...args,light,curriculum);
    const raster = sharp(Buffer.from(svg));
    const stem=resolve(output,file);
    await raster.clone().resize(1440).webp({quality:82}).toFile(stem+(light?'-light':'-dark')+'.webp');
    if (!light) {
      await writeFile(stem+'.svg', svg);
      await raster.clone().png({palette:true}).toFile(stem+'.png');
      await raster.clone().resize(3840).png({palette:true}).toFile(stem+'-4k.png');
    }
  }
}
// Cache metadata stays outside the published assets. Rebuild missing derivatives as well.
const cacheDir = resolve('.build-artifacts/visual-atlas');
await mkdir(cacheDir,{recursive:true});
const rendererVersion = createHash('sha256').update(await readFile(new URL(import.meta.url))).update(JSON.stringify(sharp.versions)).digest('hex');
async function cachedRender(file,args,curriculum) {
  const key = createHash('sha256').update(JSON.stringify([output,rendererVersion,args,curriculum])).digest('hex');
  const stamp = resolve(cacheDir,file+'.sha256');
  const formats = ['.svg','.png','-4k.png','-dark.webp','-light.webp'];
  if ((await readFile(stamp,'utf8').catch(()=>''))===key &&
      await Promise.all(formats.map(ext=>access(resolve(output,file+ext)))).then(()=>true,()=>false)) return;
  await render(file,args,curriculum);
  await writeFile(stamp,key);
}
for (const t of topics) {
  await cachedRender(t.file,[t.group,t.title,t.goal,t.flow,[['Implement',t.build],['Investigate',t.decide],['Verify',t.verify]],'Modern Data Engineer  /  '+t.board],t.curriculum);
}
for (const [i,v] of versions.entries()) {
  const previous=versions[i-1];
  await cachedRender(v.id,[v.id+'  /  Proposed banking platform',v.title,'Incremental architecture exercise',[previous?.output || 'Synthetic input',v.component,v.output,'Acceptance check'],[['Starting point',previous?.title || 'An empty development workspace.'],['Introduce',v.component+' produces '+v.output.toLowerCase()+'.'],['Verify',v.verify]],'Modern Data Engineer  /  Proposed design sequence']);
}

async function overview(file,title,subtitle,groups) {
  // Separate topical swimlanes from chronological project milestones.
  const out=['<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 1728 972"><rect width="1728" height="972" fill="#0d1824"/>',label(58,90,title,53,'#ffffff',true),label(58,151,subtitle,28,'#c7d9e5')];
  for (const [i,[name,items]] of groups.entries()) {
    const x=59+(i%3)*548, y=205+Math.floor(i/3)*368;
    out.push('<rect x="'+x+'" y="'+y+'" width="519" height="340" rx="15" fill="#172a3b"/>',label(x+22,y+53,name,25,'#7ce4cb',true));
    items.forEach((item,j)=>out.push(label(x+22,y+99+j*34,item,21,'#f3f8ff')));
  }
  const svg=out.join('')+'</svg>';
  await writeFile(resolve(output,file+'.svg'),svg);
  await sharp(Buffer.from(svg)).png({palette:true}).toFile(resolve(output,file+'.png'));
  await sharp(Buffer.from(svg)).resize(1440).webp({quality:82}).toFile(resolve(output,file+'-dark.webp'));
}
await overview('ecosystem','Data engineering visual atlas','Choose a domain, trace a mechanism and verify it on a synthetic ledger.',[...new Set(topics.map(t=>t.group))].map(group=>[group,topics.filter(t=>t.group===group).map(t=>t.title)]));
const phases=[['Develop locally',0,4],['Scale processing',4,7],['Integrate data',7,10],['Operate and govern',10,13],['Deliver reliably',13,16],['Design for recovery and AI',16,19]];
await overview('banking-evolution','Banking platform evolution','Proposed architecture exercises from a local fixture to a governed enterprise platform.',phases.map(([name,start,end])=>[name,versions.slice(start,end).map(v=>v.id+'  '+v.title)]));

// Keep each relationship stable across versions so consecutive snapshots can be compared.
for (const [index,version] of versions.entries()) {
  const active=versions.slice(0,index+1);
  const out=['<svg xmlns="http://www.w3.org/2000/svg" width="7680" height="4320" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="#0d1824"/>',
    label(60,56,version.id+'  /  Proposed banking architecture',24,'#7ce4cb',true),
    label(60,112,version.title,45,'#f3f8ff',true),
    label(60,158,'Each row traces a single dependency. The version identifies when the relationship was introduced.',23,'#c7d9e5')];
  const headers=[[60,'Version'],[192,'Domain'],[422,'Source'],[846,'Target'],[1260,'Relationship']];
  headers.forEach(([x,title])=>out.push(label(x,216,title,22,'#7ce4cb',true)));
  for (const [j,step] of active.entries()) {
    const y=264+j*39;
    if(j===index) out.push('<rect x="44" y="'+(y-29)+'" width="1825" height="38" rx="5" fill="#284453"/>');
    for (const [x,t] of [[60,step.id+(j===index?' +':'')],[192,step.layer],[422,step.source],[846,step.target],[1260,step.edge]]) {
      out.push(label(x,y,t,21,'#f3f8ff',j===index));
    }
    out.push('<path d="M766 '+(y-6)+' h45 m-9 -7 l9 7 -9 7" fill="none" stroke="#7ce4cb" stroke-width="2"/>');
  }
  out.push(label(60,1038,'New risk  /  '+version.risk,22,'#7ce4cb'));
  const svg=out.join('')+'</svg>';
  const stem=resolve(output,version.id+'-architecture');
  await writeFile(stem+'.svg',svg);
  await sharp(Buffer.from(svg)).png({palette:true}).toFile(stem+'.png');
  await sharp(Buffer.from(svg)).resize(1440).webp({quality:82}).toFile(stem+'.webp');
}
const details=JSON.parse(await readFile('src/data/atlas-mechanisms.json','utf8'));
for (const detail of details) {
  const topic=topics.find(t=>t.slug===detail.topic);
  if (!topic) throw new Error('Unknown mechanism topic: '+detail.topic);
  await cachedRender(detail.file,[topic.title,detail.title,detail.subtitle,detail.flow,detail.panels,'Modern Data Engineer  /  '+new URL(detail.reference).hostname]);
}
