import { HomeIcon, ListIcon, DiceIcon, StatsIcon, GearIcon } from '../Icons';

export const NAV_ITEMS = [
  { to: '/',         label: 'Home',          short: 'Home',     Icon: HomeIcon,  end: true },
  { to: '/list',     label: 'My List',       short: 'My List',  Icon: ListIcon },
  { to: '/watch',    label: 'What to Watch', short: 'Pick',     Icon: DiceIcon },
  { to: '/stats',    label: 'Stats',         short: 'Stats',    Icon: StatsIcon },
  { to: '/settings', label: 'Settings',      short: 'Settings', Icon: GearIcon },
];
