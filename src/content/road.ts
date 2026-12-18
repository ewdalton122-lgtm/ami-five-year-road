/** The Five-Year Road: one fictional test section, 2027 to 2032. Illustrative scenario; fictional people and places. */
export const ROAD = {
  place: 'Test Section 26 · County Road 1956 · Wabash Bend County, IN',
  placeNote: 'Fictional county, people and records. Products named are AMI public products.',
  startYear: 2027,
  lanes: { today: 'Today · the notebook', record: 'One shared record' },
}

export type Crack = {
  id: string; t: number; title: string; pain: string; fix: string; body: string
  mile?: number; route?: string; cy: number; len: number; kind: 'long' | 'trans' | 'gator' | 'block'
}

export const CRACKS: Crack[] = [
  { id: 'leads', t: 0.35, kind: 'long', cy: 330, len: 150, title: 'Trade-show leads go cold', pain: '37 badge scans went home in a shoebox. Two got a follow-up.', fix: 'Leads captured at the booth', body: 'Four fields on a phone, tagged to the show\'s campaign, follow-up queued automatically. The show gets credit when the deal closes.', mile: 1 },
  { id: 'notes', t: 0.9, kind: 'trans', cy: 360, len: 120, title: 'Site-visit notes stay in the truck', pain: 'The best intel of the season sits in a cab notebook and one person\'s memory.', fix: 'Log the visit by voice', body: 'Talk for twenty seconds after the visit. Account, contact role, product, trial date and next step land on the record.', mile: 2 },
  { id: 'results', t: 1.4, kind: 'block', cy: 395, len: 140, title: 'Trial results live in three inboxes', pain: 'Core results, photos and lab notes are spread across email threads. Nobody has the whole trial.', fix: 'One trial record', body: 'Sample request, core results, photos and five years of monitoring reminders on one record, visible to sales and research.', mile: 3 },
  { id: 'pointguard', t: 2.1, kind: 'long', cy: 340, len: 170, title: 'Two AMI people call the same engineer', pain: 'Research and sales both reach the county engineer the same week. Neither knows about the other.', fix: 'One account team', body: 'Everyone who works the account is on it, with one named owner and every conversation in the same timeline.', route: '/network' },
  { id: 'quiet', t: 2.6, kind: 'trans', cy: 380, len: 110, title: 'The deal goes quiet for seven months', pain: 'A year-two trial is going well, but nobody has called the county since spring.', fix: 'Stalled deals raise their hand', body: 'No activity for 21 days fires a next-step reminder, and the deal shows up in the leader\'s 7:00 summary.', mile: 4 },
  { id: 'retire', t: 2.95, kind: 'gator', cy: 370, len: 200, title: 'Walt retires. The notebook goes with him.', pain: 'Thirty-one years of relationships, trial history and promises leave the day he does.', fix: 'History stays with the account', body: 'Change the owner and every activity, contact role, trial and spec-in stage carries over. Day one for the new rep isn\'t day zero.', mile: 5 },
  { id: 'complaint', t: 3.6, kind: 'block', cy: 335, len: 130, title: 'A complaint sales never hears about', pain: 'A tack-coat complaint is logged for billing. The rep finds out at the next county meeting.', fix: 'Issues on the account', body: 'Complaints flow from the ERP into a case on the account. The owner and technical lead are alerted the same day.', mile: 6 },
  { id: 'where', t: 4.3, kind: 'long', cy: 400, len: 150, title: 'Leaders ask "where are we?" by email', pain: 'The pipeline lives in a spreadsheet that gets rebuilt every Monday.', fix: 'Dashboards that update themselves', body: 'Pipeline by stage, stalled deals, revenue by customer and a 7:00 summary, from the same record reps already use.', mile: 8 },
  { id: 'rail', t: 4.7, kind: 'trans', cy: 350, len: 120, title: 'Railroad contacts in a 400-row spreadsheet', pain: 'Big contact lists, long cycles, and nobody is sure who actually decides.', fix: 'Roles on every contact', body: 'Engineering decides, operations influence, procurement arrives late. It\'s mapped on the account, so the next call goes to the right person.', mile: 7 },
]

export type Entry = { t: number; text: string; icon?: string; strong?: boolean }
export const NOTEBOOK: Entry[] = [
  { t: 0, text: 'Dana O. (county eng.) — call back re: joint trial' },
  { t: 0.35, text: 'Show: 37 badges!! follow up' },
  { t: 0.9, text: 'CR 1956 visit — wants J-Band trial in May. spec sheet?' },
  { t: 1.4, text: 'Trial cores → emailed lab? ask Priya' },
  { t: 2.1, text: 'Priya also met Dana?? ask' },
  { t: 2.6, text: 'haven\'t called Dana since spring' },
]
export const RETIRE_T = 2.95
export const AFTER_RETIRE: Entry[] = [
  { t: 3.05, text: 'New rep, Maya: "Who\'s Dana? Was there a trial?"' },
  { t: 3.6, text: 'Complaint? First I\'ve heard.' },
  { t: 4.3, text: 'Boss wants a pipeline update by Monday.' },
]
export const RECORD: Entry[] = [
  { t: 0, icon: 'user', text: 'Dana Ortiz · Decision-maker · Wabash Bend County Hwy Dept' },
  { t: 0.35, icon: 'spark', text: 'Campaign: County Highway Conference · 37 leads → 6 opportunities' },
  { t: 0.9, icon: 'mic', text: 'Visit logged by voice · next step: spec sheet, due Fri' },
  { t: 1.4, icon: 'core', text: 'Trial TS-26 · cores, photos, lab results attached' },
  { t: 2.1, icon: 'user', text: 'Account team: rep · research · area manager · one owner' },
  { t: 2.6, icon: 'bolt', text: 'Stall alert after 21 quiet days → task: share year-2 results' },
  { t: 2.95, icon: 'arrow', text: 'Owner: Walt → Maya · 23 activities and 2 trials carried over', strong: true },
  { t: 3.6, icon: 'bolt', text: 'Case: tack tracking complaint · from ERP · closed in 3 days' },
  { t: 4.3, icon: 'cert', text: 'Leader dashboard · 7:00 daily summary' },
  { t: 4.7, icon: 'user', text: 'Tietan™: 412 rail contacts · roles mapped · trial → quote' },
  { t: 4.98, icon: 'check', text: 'Specified: J-Band® added to the county spec (illustrative)', strong: true },
]

export function seasonOf(t: number) {
  const f = t - Math.floor(t)
  if (f < 0.2 || f >= 0.95) return 'winter'
  if (f < 0.45) return 'spring'
  if (f < 0.7) return 'summer'
  return 'fall'
}
export const SEASON_LABEL: Record<string, string> = { winter: 'Winter · plows and salt', spring: 'Spring · thaw and rain', summer: 'Summer · paving season', fall: 'Fall · lettings and budgets' }
