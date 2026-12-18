import type { LensId } from '../store'

export const META = {
  title: 'The Five-Year Road',
  tagline: 'Roads that last. Relationships that last longer.',
  prepared: 'Prepared for Asphalt Materials, Inc. by Salesforce · Illustrative demo data · Fictional people and places',
  forward: 'Future-state screens show direction and are not a commitment to specific features or dates.',
}

export type DockItem = { id: string; route: string; label: string; icon: string; group?: 'story' | 'stop' | 'more' }
export const DOCK: DockItem[] = [
  { id: 'welcome', route: '/', label: 'Start', icon: 'home' },
  { id: 'road', route: '/road', label: 'The road', icon: 'road' },
  { id: 'mile', route: '/mile/1', label: 'Mile markers', icon: 'marker' },
  { id: 'core', route: '/core', label: 'Core sample', icon: 'core' },
  { id: 'network', route: '/network', label: 'Six states', icon: 'map' },
  { id: 'certificate', route: '/certificate', label: 'Certificate', icon: 'cert' },
  { id: 'scale-house', route: '/scale-house', label: 'Scale House', icon: 'scale' },
]

export const LENSES: { id: LensId; label: string; blurb: string; order: string[]; miles: number[] }[] = [
  { id: 'leadership', label: 'Leadership', blurb: 'One record that outlasts any notebook, rep or reorg. Spec-in to sale, visible.', order: ['welcome', 'road', 'network', 'mile', 'certificate', 'core', 'scale-house'], miles: [5, 8, 4] },
  { id: 'sales', label: 'Sales leader', blurb: 'Pipeline across multi-year cycles, stalled deals that raise their hand, daily summaries.', order: ['welcome', 'road', 'mile', 'network', 'certificate', 'core', 'scale-house'], miles: [8, 4, 5] },
  { id: 'field', label: 'Rep in the field', blurb: 'Log a site visit by voice from the truck. Two taps, a few fields, back on the road.', order: ['welcome', 'mile', 'road', 'certificate', 'network', 'core', 'scale-house'], miles: [2, 1, 3] },
  { id: 'it', label: 'IT & Security', blurb: 'What sits under the surface: identity, integrations, trust. Pull the core.', order: ['welcome', 'core', 'road', 'scale-house', 'mile', 'network', 'certificate'], miles: [6, 3, 8] },
  { id: 'finance', label: 'Finance', blurb: 'Lean admin, no new headcount, a 5-year view of cost and value.', order: ['welcome', 'road', 'scale-house', 'mile', 'certificate', 'network', 'core'], miles: [8, 5, 6] },
]

/** Condition meter: every hands-on moment raises the road's condition index. Points add to 100. */
export const METER: { id: string; label: string; pts: number; route: string }[] = [
  { id: 'renew', label: 'Renewed the road', pts: 6, route: '/' },
  { id: 'drive', label: 'Drove all five years', pts: 3, route: '/road' },
  { id: 'mm1', label: 'Mile 1 · Trade-show lead captured', pts: 7, route: '/mile/1' },
  { id: 'mm2', label: 'Mile 2 · Site visit logged by voice', pts: 7, route: '/mile/2' },
  { id: 'mm3', label: 'Mile 3 · Field trial on the record', pts: 7, route: '/mile/3' },
  { id: 'mm4', label: 'Mile 4 · Stalled deal caught', pts: 7, route: '/mile/4' },
  { id: 'mm5', label: 'Mile 5 · Specified', pts: 7, route: '/mile/5' },
  { id: 'mm6', label: 'Mile 6 · Quality issue closed', pts: 7, route: '/mile/6' },
  { id: 'mm7', label: 'Mile 7 · Rail contacts mapped', pts: 7, route: '/mile/7' },
  { id: 'mm8', label: 'Mile 8 · Leader view tuned', pts: 7, route: '/mile/8' },
  { id: 'core', label: 'Pulled the core sample', pts: 4, route: '/core' },
  { id: 'network', label: 'Merged the calls into one thread', pts: 4, route: '/network' },
]
export const CRACK_PTS = 3 // × 9 cracks = 27

export const PRESENT_TRACKS: { id: string; label: string; routes: string[] }[] = [
  { id: 'full', label: 'Full story', routes: ['/', '/road', '/mile/1', '/mile/2', '/mile/3', '/mile/4', '/mile/5', '/mile/6', '/mile/7', '/mile/8', '/core', '/network', '/certificate', '/scale-house'] },
  { id: 'exec', label: 'Leadership (10 min)', routes: ['/', '/road', '/mile/5', '/mile/8', '/network', '/certificate', '/scale-house'] },
  { id: 'field', label: 'Day in the life', routes: ['/road', '/mile/1', '/mile/2', '/mile/3', '/mile/4', '/mile/6'] },
  { id: 'it', label: 'IT & Security', routes: ['/core', '/mile/6', '/scale-house'] },
]

export const NOTES: Record<string, string[]> = {
  '/': ['Spray the wand across the screen, or press "Renew it for me".', 'AMI sells longevity: trials are watched for years before a product is specified.', 'The idea: the customer record should outlast the pavement, the rep and the notebook.'],
  '/road': ['Drag the green mile-marker post through five years of Midwest seasons, or press Drive.', 'Top lane: today, a notebook. Bottom lane: one shared record.', 'Each crack is a moment where knowledge leaks. Trace it with the sealant wand to see what prevents it.'],
  '/mile/1': ['Swipe the badge through the scanner.', 'Four fields, campaign tagged, follow-up queued, and the show gets pipeline credit.'],
  '/mile/2': ['Lift the CB handset and talk, or use the sample note.', 'The note becomes fields: account, contact role, product, trial date, next step.'],
  '/mile/3': ['Drag the core and the photo into the trial record.', 'Set monitoring to five years: reminders draw themselves.'],
  '/mile/4': ['Fast-forward 21 quiet days. The beacon raises its hand.', 'Pick a next step; the leader sees it in tomorrow\'s summary.'],
  '/mile/5': ['Pull the lever through each stage detent.', 'Multi-year stages including spec-in. Win reason captured at the end.'],
  '/mile/6': ['Tear off the complaint ticket and drop it on the account.', 'Owner and technical lead alerted; open issues sit beside the pipeline.'],
  '/mile/7': ['The crossing bell: Tietan™. Coat the tie, then sort hard hats into roles.', 'Engineering decides, operations influence, procurement arrives late.'],
  '/mile/8': ['Turn the dials. Drill into a stalled deal. Send the 7:00 summary.'],
  '/core': ['Drill, then pull the core up by its handle. Each layer is part of the solution.', 'Evaluators: the Scale House version names every system.'],
  '/network': ['Flip the big toggle: from everyone calling the same engineer to one coordinated account team.'],
  '/certificate': ['Every hands-on moment adds a passed test. At 8 of 8: SPECIFIED.', 'Print it as a leave-behind.'],
  '/scale-house': ['Passcode required. Requirements weighed on the truck scale, security gates, the haul, pricing.'],
}
