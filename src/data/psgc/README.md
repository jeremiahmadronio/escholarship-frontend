# PSGC address data

The address picker uses the PSA Philippine Standard Geographic Code (PSGC).
`provinces-cities.json` is the small initial index. Each city/municipality points
to its own file under `barangays/`; the form imports that file only after the
city/municipality is selected.

To refresh the generated files:

1. Download the latest **PSGC Publication Datafile (.xlsx)** from the
   [official PSA PSGC page](https://psa.gov.ph/classification/psgc).
2. From the repository root, run:

   ```powershell
   python scripts/generate-psgc.py C:\path\to\PSGC-3Q-2026-Publication-Datafile.xlsx
   ```

The generator uses only Python's standard library and splits barangays into
one JSON file per city/municipality. The PSA is the source of the names and
codes; retain this attribution when using or redistributing the generated data.

The checked-in snapshot reflects the 3Q 2026 PSA publication. The PSA workbook
download was blocked in the environment used to prepare this change, so the
snapshot was seeded from a PSA-derived 2Q 2026 dataset and updated with the
official 3Q correction (Lambangan → Lambagan, Cabanglasan, Bukidnon). The
seed data came from the
[PSA-derived Tenasia 2Q snapshot](https://github.com/Tenasia/ph-psgc/tree/2026-Q2/psgc).
The generator above is intended for future refreshes directly from the PSA XLSX.
