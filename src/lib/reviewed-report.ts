// This report predates editable batch details. Its lot number alone is not
// enough to identify it, since staff can replace a certificate at any time.
export const reviewedReport = {
  lot: 'L110226-1',
  type: 'application/pdf',
  sha256: '4dcbd9f613027544d04d24c3f0d4c21200c19fd0e7e0a9f529d41e8a3fd1d57e',
  document: 'report',
  analysis: {
    polyphenols_mg_kg: 1317,
    olive_variety: 'Koroneiki',
    origin: 'Kalamata, Greece',
    harvest_period: 'Oct–Nov 2025',
    analysis_date: '2026-03-05',
    laboratory: 'World Olive Center for Health',
    certificate_number: 'C2526-00822',
  },
} as const;

export async function matchesFile(bytes: ArrayBuffer, sha256: string) {
  if (!crypto.subtle) return false;
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return hash === sha256;
}
