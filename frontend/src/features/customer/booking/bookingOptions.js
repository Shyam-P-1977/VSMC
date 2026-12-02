export const PROBLEM_CHIPS = [
  { id: 'engine_noise', label: 'Engine noise', icon: '🔊', keyword: 'engine' },
  { id: 'brakes', label: 'Brakes', icon: '🛑', keyword: 'brake' },
  { id: 'battery', label: 'Battery', icon: '🔋', keyword: 'battery' },
  { id: 'ac', label: 'AC', icon: '❄️', keyword: 'ac' },
  { id: 'oil_leak', label: 'Oil leak', icon: '💧', keyword: 'oil' },
  { id: 'warning_light', label: 'Warning light', icon: '⚠️', keyword: 'diagnostic' },
  { id: 'overheating', label: 'Overheating', icon: '🌡️', keyword: 'coolant' },
  { id: 'steering_suspension', label: 'Steering/suspension', icon: '🚗', keyword: 'suspension' },
  { id: 'tyres', label: 'Tyres', icon: '🛞', keyword: 'tyre' },
  { id: 'gear_clutch', label: 'Gear/clutch', icon: '⚙️', keyword: 'clutch' },
  { id: 'electrical', label: 'Electrical', icon: '⚡', keyword: 'electrical' },
  { id: 'smell_smoke', label: 'Smell/smoke', icon: '💨', keyword: 'exhaust' },
  { id: 'routine_service', label: 'Routine service', icon: '🔧', keyword: 'service' }
];

export const URGENCY_LEVELS = [
  { id: 'Routine', label: 'Routine (Within 1-2 weeks)', badge: 'teal' },
  { id: 'Soon', label: 'Soon (Within 2-3 days)', badge: 'yellow' },
  { id: 'Urgent', label: 'Urgent (Immediate attention)', badge: 'red' }
];

export const PROBLEM_STARTED_OPTIONS = [
  'Today', 'Last 2-3 days', 'About a week ago', 'Over a month ago'
];

export const PROBLEM_FREQUENCY_OPTIONS = [
  'Constantly (all the time)',
  'Intermittently (comes and goes)',
  'Only at high speeds',
  'Only when starting cold'
];
