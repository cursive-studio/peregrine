import { polyphenolFormat, type Analysis } from './analysis-fields';
import { matchesFile, reviewedReport } from './reviewed-report';

export type PublicBatch = {
  batch_number: string;
  product_name: string;
  updated_at: string;
  analysis?: Analysis | null;
};

// Only use the legacy report details or custom preview for the exact file reviewed.
const reviewedFiles = [
  reviewedReport,
  {
    // The uploaded phone screenshot contains buttons from an old design.
    lot: 'L110826-1',
    type: 'image/jpeg',
    sha256: 'af7e555a4bfb5a1396c2e3ccdfd0a5a11aedd400a9791820fe293f8b10cb329f',
    document: 'screenshot',
  },
] as const;

export async function certificateView(batch: PublicBatch, file: Blob) {
  const known = reviewedFiles.find(item => item.lot === batch.batch_number && item.type === file.type);
  const reviewed = known && await matchesFile(await file.arrayBuffer(), known.sha256) ? known : undefined;
  const isLiva = !!reviewed || batch.product_name === 'LIVA Organic Extra Virgin Olive Oil';
  const analysis = batch.analysis ?? (reviewed?.document === 'report' ? reviewed.analysis : null);
  return { isLiva, analysis, document: reviewed?.document ?? 'file' } as const;
}

export function populateAnalysis(preview: HTMLElement, batch: PublicBatch, view: Awaited<ReturnType<typeof certificateView>>) {
  const { analysis } = view;
  const level = analysis?.polyphenols_mg_kg;
  // Keep the product description for LIVA uploads with no report data.
  // Never supplement a partial analysis with example values.
  const productOnly = view.isLiva && (!analysis || !Object.keys(analysis).length);
  const label = preview.querySelector<HTMLElement>('[data-banner-label]')!;
  const value = preview.querySelector<HTMLElement>('[data-banner-value]')!;
  label.textContent = level != null ? 'Total polyphenols' : productOnly ? 'Olive variety' : 'Product';
  value.textContent = level != null ? polyphenolFormat.format(level) : productOnly ? 'Koroneiki' : batch.product_name;
  value.classList.toggle('product-name', level == null && !productOnly);
  preview.querySelector<HTMLElement>('[data-unit]')!.hidden = level == null;

  const fields: Record<string, string | undefined> = productOnly
    ? { product: 'Organic extra virgin olive oil', origin: 'Kalamata, Greece', harvest_period: 'Early harvest' }
    : {
        olive_variety: analysis?.olive_variety,
        origin: analysis?.origin,
        harvest_period: analysis?.harvest_period,
        analysis_date: analysis?.analysis_date && new Date(analysis.analysis_date).toLocaleDateString('en-GB', {
          day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
        }),
        laboratory: analysis?.laboratory,
        certificate_number: analysis?.certificate_number && `No. ${analysis.certificate_number}`,
      };
  for (const element of preview.querySelectorAll<HTMLElement>('[data-detail]')) {
    const text = fields[element.dataset.detail!];
    if (!text) element.remove();
    else (element.querySelector('dd') ?? element).textContent = text;
  }
}
