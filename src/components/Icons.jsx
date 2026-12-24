import React from 'react';

/** Line icons, one stroke weight, inherit the text colour. Decorative by default. */
const make = (paths) => {
  const Icon = (props) => (
    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...props}>{paths}</svg>
  );
  return Icon;
};

export const HomeIcon     = make(<path d="M4 11l8-7 8 7v9H4z" />);
export const ListIcon     = make(<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />);
export const DiceIcon     = make(<><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M9 9h.01M15 9h.01M9 15h.01M15 15h.01M12 12h.01" /></>);
export const StatsIcon    = make(<path d="M5 20V10M12 20V4M19 20v-7" />);
export const GearIcon     = make(<><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>);
export const PlusIcon     = make(<path d="M12 5v14M5 12h14" />);
export const MinusIcon    = make(<path d="M5 12h14" />);
export const SearchIcon   = make(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>);
export const XIcon        = make(<path d="M6 6l12 12M18 6L6 18" />);
export const ChevronIcon  = make(<path d="M6 9l6 6 6-6" />);
export const TrashIcon    = make(<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />);
export const EditIcon     = make(<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />);
export const LinkIcon     = make(<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1" />);
export const CheckIcon    = make(<path d="M5 12l5 5 9-10" />);
export const DownloadIcon = make(<path d="M12 4v11M7 11l5 5 5-5M5 20h14" />);
export const UploadIcon   = make(<path d="M12 16V5M7 9l5-5 5 5M5 20h14" />);
export const AlertIcon    = make(<><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 17h.01" /></>);
export const FilterIcon   = make(<path d="M4 6h16M7 12h10M10 18h4" />);

/** The Sen Ensō logo. Same drawing as public/favicon.svg, with fixed colours on every theme. */
export const BrandMark = (props) => (
  <svg className="brand-mark" viewBox="0 0 200 200" aria-hidden="true" {...props}>
    <rect width="200" height="200" rx="44" fill="#f6efe2"/>
    <path fill="#201c24" d="M136 38C78 10 26 52 30 108c4 52 52 76 98 64 44-14 60-66 40-106 6 44-12 82-50 90-36 10-68-14-70-52-4-44 36-74 88-66Z"/>
    <g transform="translate(150 48)" fill="#e35b89">
    <path transform="rotate(0)" d="M0 0C-11-7-15-21-8-30L0-25 8-30C15-21 11-7 0 0Z"/>
    <path transform="rotate(72)" d="M0 0C-11-7-15-21-8-30L0-25 8-30C15-21 11-7 0 0Z"/>
    <path transform="rotate(144)" d="M0 0C-11-7-15-21-8-30L0-25 8-30C15-21 11-7 0 0Z"/>
    <path transform="rotate(216)" d="M0 0C-11-7-15-21-8-30L0-25 8-30C15-21 11-7 0 0Z"/>
    <path transform="rotate(288)" d="M0 0C-11-7-15-21-8-30L0-25 8-30C15-21 11-7 0 0Z"/>
    <circle r="5" fill="#ffd36e"/>
    </g>
    <path fill="#201c24" d="M84 76l48 28-48 28q10-28 0-56Z"/>
  </svg>
);
