interface BarangayOption {
  code: string;
  name: string;
}

interface BarangayFile {
  cityCode: string;
  barangays: BarangayOption[];
}

const barangayFiles = import.meta.glob<{ default: BarangayFile }>(
  './barangays/*.json'
);

export async function loadBarangays(file: string): Promise<BarangayFile> {
  const load = barangayFiles[`./${file}`];
  if (!load) throw new Error('Barangay data is not available for this city.');
  return (await load()).default;
}
