// The admin form and the Worker accept the same set of public certificate fields.
export const analysisFields = [
  { name: 'polyphenols_mg_kg', label: 'Total polyphenols (mg/kg)', type: 'number' },
  { name: 'analysis_date', label: 'Analysis date', type: 'date' },
  { name: 'olive_variety', label: 'Olive variety', type: 'text' },
  { name: 'origin', label: 'Origin', type: 'text' },
  { name: 'harvest_period', label: 'Harvest period', type: 'text' },
  { name: 'certificate_number', label: 'Certificate number', type: 'text' },
  { name: 'laboratory', label: 'Laboratory', type: 'text' },
] as const;

export const analysisTextLimit = 160;
export type Analysis = {
  [Field in typeof analysisFields[number] as Field['name']]?: Field['type'] extends 'number' ? number : string;
};

export const polyphenolFormat = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 12 });
