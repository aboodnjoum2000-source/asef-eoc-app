import { useEffect, useRef, useState } from 'react';

let documentPromise: Promise<string> | undefined;

function loadOriginalMap() {
  documentPromise ??= import('@/data/incidents').then(async ({ originalMap }) => {
    const bytes = Uint8Array.from(atob(originalMap), character => character.charCodeAt(0));
    const decoded = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(decoded).text();
  });
  return documentPromise;
}

export default function OpsConsole({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [source, setSource] = useState('');
  const [failed, setFailed] = useState(false);
  const iframe = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    loadOriginalMap()
      .then(markup => { if (active) setSource(markup); })
      .catch(() => { if (active) setFailed(true); });

    function onMessage(event: MessageEvent) {
      if (event.origin === 'null' && event.source === iframe.current?.contentWindow &&
          event.data?.type === 'asef-map:return') onClose();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('message', onMessage);
    return () => {
      active = false;
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('message', onMessage);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#eef2f5]">
      {source ? (
        <iframe ref={iframe} className="block h-full w-full border-0" title="خارطة ASEF EOC"
          sandbox="allow-scripts allow-forms allow-modals allow-downloads" srcDoc={source} />
      ) : (
        <div className="flex h-full items-center justify-center gap-4 text-[#203443]" role="status">
          {failed ? 'تعذّر فتح الخارطة في هذا المتصفح.' : 'جارٍ فتح الخارطة…'}
          <button type="button" className="underline" onClick={onClose}>العودة للموقع</button>
        </div>
      )}
    </div>
  );
}
