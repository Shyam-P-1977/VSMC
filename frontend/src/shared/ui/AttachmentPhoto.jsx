import { useEffect, useState } from 'react';
import apiClient from '../../api/client';

export function AttachmentPhoto({ requestId, attachment }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState(false);
  const path = '/requests/' + requestId + '/attachments/' + attachment.Attachment_ID;
  useEffect(() => {
    let preview;
    const controller = new AbortController();
    setUrl(''); setError(false);
    apiClient.get(path, { responseType: 'blob', signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      preview = URL.createObjectURL(data);
      setUrl(preview);
    }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => { controller.abort(); if (preview) URL.revokeObjectURL(preview); };
  }, [path]);
  if (!url) return <span className="grid aspect-video place-items-center rounded-control bg-surface-muted text-xs text-muted">{error ? 'Photo unavailable' : 'Loading photo…'}</span>;
  return <a href={url} target="_blank" rel="noreferrer" className="block aspect-video overflow-hidden rounded-control border border-edge"><img loading="lazy" src={url} alt={attachment.Filename} className="size-full object-cover" /></a>;
}
