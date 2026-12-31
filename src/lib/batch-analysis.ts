// An upload can change without the lot number changing. Only use a custom
// summary or preview while the file still matches the one we reviewed.
const reviewedFiles = [
  {
    lot: 'L110226-1',
    type: 'application/pdf',
    sha256: '4dcbd9f613027544d04d24c3f0d4c21200c19fd0e7e0a9f529d41e8a3fd1d57e',
    view: { summary: 'report', document: 'report' },
  },
  {
    // The uploaded phone screenshot contains buttons from an old design.
    lot: 'L110826-1',
    type: 'image/jpeg',
    sha256: 'af7e555a4bfb5a1396c2e3ccdfd0a5a11aedd400a9791820fe293f8b10cb329f',
    view: { summary: 'product', document: 'screenshot' },
  },
] as const;

export async function certificateView(batch: { batch_number: string; product_name: string }, file: Blob) {
  const known = reviewedFiles.find(item => item.lot === batch.batch_number && item.type === file.type);
  if (known && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (hash === known.sha256) return known.view;
  }
  const isLiva = batch.product_name === 'LIVA Organic Extra Virgin Olive Oil';
  return { summary: isLiva ? 'product' : 'generic', document: 'file' } as const;
}
