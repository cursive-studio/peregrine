ALTER TABLE batches ADD COLUMN analysis_json TEXT
  CHECK (analysis_json IS NULL OR json_valid(analysis_json));
