// Inventory tracked assets only. Pass each checkout to include as a separate argument.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

const rows = [];
const seen = new Map();
for (const repo of process.argv.slice(2)) {
  const files = execFileSync('git',['-C',repo,'ls-files','-z'],{encoding:'utf8',maxBuffer:64*1024*1024}).split('\0').filter(Boolean);
  for (const file of files.filter(f=>/\.(webp|png|svg|avif|mmd|mermaid)$/i.test(f))) {
    const data = await readFile(join(repo,file));
    const hash = createHash('sha256').update(data).digest('hex');
    const path = basename(repo)+'/'+file;
    const meta = /\.(mmd|mermaid)$/i.test(file) ? {} : await sharp(data).metadata().catch(()=>({}));
    rows.push({path,format:extname(file).slice(1),bytes:data.length,width:meta.width,height:meta.height,sha256:hash,identicalTo:seen.get(hash) ?? null});
    if (!seen.has(hash)) seen.set(hash,path);
  }
}
process.stdout.write(JSON.stringify(rows,null,2)+'\n');
