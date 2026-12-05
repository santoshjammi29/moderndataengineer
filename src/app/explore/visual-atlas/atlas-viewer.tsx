"use client";

import { useRef, useState } from "react";

export function AtlasViewer({file,title}: {file:string; title:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom,setZoom] = useState(1);
  const button = "rounded border px-3 py-1";
  return <>
    <button type="button" onClick={()=>{setZoom(1);dialog.current?.showModal();}} className="text-left underline">
      <picture><source media="(prefers-color-scheme: light)" srcSet={file+"-light.webp"}/>
        <img src={file+"-dark.webp"} width="1440" height="810" className="mb-2 w-full rounded-xl"
          alt={title+". The diagram content is listed below."}/>
      </picture>
      Enlarge diagram
    </button>
    <dialog ref={dialog} aria-label={title+" enlarged diagram"} className="m-auto h-[95dvh] max-h-none w-[96vw] max-w-none rounded-xl border bg-[var(--background)] p-4 text-[var(--foreground)] backdrop:bg-black/70">
      <div className="flex h-full flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <strong className="mr-auto">{title}</strong>
          <button className={button} disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,z-0.5))}>Zoom out</button>
          <button className={button} disabled={zoom>=4} onClick={()=>setZoom(z=>Math.min(4,z+0.5))}>Zoom in</button>
          <button className={button} onClick={()=>setZoom(1)}>Fit</button>
          <button className={button} onClick={()=>dialog.current?.close()}>Close</button>
        </div>
        <div role="region" aria-label="Scrollable diagram" tabIndex={0} className="min-h-0 flex-1 overflow-auto">
          <img loading="lazy" src={file+".svg"} width="7680" height="4320" alt={title}
            style={{width:(zoom*100)+"%",height:zoom===1?"100%":"auto",maxWidth:"none",objectFit:"contain"}}/>
        </div>
      </div>
    </dialog>
  </>;
}
