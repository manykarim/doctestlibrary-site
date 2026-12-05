# Sources of the figure inputs

Every file in this directory may be published with the site (CC BY 4.0).
`python figures/make_inputs.py <path to robotframework-doctestlibrary/testdata>`
recreates all of them.

| File | Origin |
|---|---|
| `label_reference.png`, `label_candidate.png` | Drawn by `make_inputs.py` with the site's fonts (SIL OFL 1.1); fictional data. |
| `label_date_mask.json` | Written by `make_inputs.py`: a coordinates mask over the ship date of the label. |
| `badge_reference.png`, `badge_moved.png` | Drawn by `make_inputs.py`; the stamp is moved by 3 px. |
| `paid_stamp.png` | Cropped from `badge_reference.png` by `make_inputs.py`, as a template. |
| `datamatrix.png` | Drawn by `make_inputs.py`; a Data Matrix code encoding `DOCTEST-48213`, made with pylibdmtx. |
| `status_red.png`, `status_green.png` | Drawn by `make_inputs.py`; red and green of equal grey value (88). |
| `invoice.pdf`, `invoice_diff_date_id.pdf`, `invoice_moved.pdf` | Synthetic invoices generated with ReportLab, copied from `testdata/` of robotframework-doctestlibrary (Apache-2.0, commit d88046a); fictional company and data. |
| `invoice.ps`, `invoice_diff_date_id.ps` | Converted from the PDFs above with Ghostscript `ps2write` by `make_inputs.py`. |
