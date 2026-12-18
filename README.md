# AMI · The Five-Year Road

*Roads that last. Relationships that last longer.*

An interactive, co-branded microsite prepared for Asphalt Materials, Inc. (AMI) by Salesforce. The whole story takes place on one fictional test section of Midwest road, **Test Section 26 on County Road 1956, Wabash Bend County, IN**, scrubbed through five years of seasons. AMI sells longevity: trials are watched for years before a product is specified. The site argues that the customer record should outlast the pavement, the rep and the notebook.

Every interaction uses a tool AMI people already know (affordance first): a spray wand, a crack-seal wand, a CB handset, a badge scanner, a ticket printer, a stage lever, a core drill, a truck scale.

## Views
| Route | View |
|---|---|
| `#/` | Cold open: spray the weathered road with the wand to renew it, then pick a lens |
| `#/road` | The Five-Year Road: drag the mile-marker post through 2027–2032; trace and seal 9 cracks; two condition gauges |
| `#/mile/1` … `#/mile/8` | Mile markers: badge scanner, CB handset (voice), field trial, stall beacon, spec-in lever, complaint printer, Tietan™ crossing, leader dials |
| `#/core` | Core sample: drill and pull the core; layers = architecture |
| `#/network` | Six states: flip from five people calling one engineer to one account team |
| `#/certificate` | Certificate of Compliance: fills as tests pass; SPECIFIED at 8 of 8; printable |
| `#/scale-house` | The Scale House (passcode): the RFP layer, encrypted |

**Present mode:** press **P** (or add `?present` before the `#`). ← → to move, Esc to exit, **S** opens the presenter console (notes, timer, remote control) in a second window. Inside a mile marker: **A** autopilot, **R** reset.

## The Scale House (gated RFP layer)
RFP content is the property of The Heritage Group. It is **never committed** to this public repo:
- `src/gated/gated.json` (plaintext) and `scripts/build_gated.py` (its generator) are gitignored.
- `scripts/seal.mjs` encrypts it to `public/gated.enc.json` (AES-256-GCM, PBKDF2-SHA256, 310,000 iterations, random salt and IV).
- The browser decrypts it only with the passcode (WebCrypto). The passcode is kept in `sessionStorage` for that session.
- Magic link for evaluators: `…/#/scale-house?k=<passcode>` (the fragment is never sent to a server).

This stops casual access, not someone who already has the passcode. GitHub Pages sites are public.

## Edit the copy
Public copy lives in `src/content/*.ts` (site, road, miles, core). Gated copy lives in `src/gated/gated.json`.

## Build and publish
```
npm install
python3 scripts/build_gated.py                 # only if gated.json needs regenerating (private files)
AMI_SITE_PASSCODE=<passcode> npm run seal      # re-encrypt the Scale House
npm run build                                  # outputs the static site to /docs
npm run preview                                # http://localhost:4173
```
GitHub Pages serves `main` → `/docs`.

## Notes
- All demo records, people and places are fictional and labeled "Illustrative demo data." Pricing and value figures are illustrative placeholders.
- Fit labels are proposed, pending product validation. Future-state items show direction, not commitments.
- No analytics or trackers. `noindex` everywhere. Sound is procedural and off by default.
- See `CREDITS.md` for asset sources.
