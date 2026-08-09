import { Link } from 'react-router-dom';
import type { MenuIcon } from '../data/menu';

type MenuCardProps = {
  title: string;
  description: string;
  href: string;
  icon: MenuIcon;
};

function Icon({ name }: { name: MenuIcon }) {
  if (name === 'radio') {
    return (
      <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none">
        <path
          d="M7 11a5 5 0 0 1 10 0M4 8a9 9 0 0 1 16 0M12 16h.01M8.5 14.5a5 5 0 0 0 7 0"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (name === 'foam') {
    return (
      <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none">
        <path
          d="M7 20h10M8 20l1-9h6l1 9M9 11V8a3 3 0 0 1 6 0v3M8 6h8M6 16h12"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === 'apr') {
    return (
      <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none">
        <path
          d="M9 9a3 3 0 0 1 6 0v3a3 3 0 0 1-6 0V9ZM8 11H6M18 11h-2M10 16v3M14 16v3M9 19h6M7 7a5 5 0 0 1 10 0M6 14a7 7 0 0 0 12 0"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === 'knowledge') {
    return (
      <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none">
        <path
          d="M6 5.5A2.5 2.5 0 0 1 8.5 3H20v16H8.5A2.5 2.5 0 0 0 6 21.5v-16ZM6 5.5A2.5 2.5 0 0 0 3.5 3H3v16h.5A2.5 2.5 0 0 1 6 21.5M9 7h7M9 11h6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (name === 'emergency') {
    return (
      <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3l9 16H3L12 3ZM12 9v4M12 17h.01"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 14a8 8 0 1 1 16 0M12 14l4-4M7 17h10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none">
      <path
        d="M9 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function MenuCard({ title, description, href, icon }: MenuCardProps) {
  return (
    <Link
      to={href}
      className="group relative flex min-h-[126px] items-center gap-4 overflow-hidden rounded-md border border-slate-300 bg-white p-4 shadow-panel transition hover:border-slate-400 active:scale-[0.99] sm:min-h-[136px] sm:p-5"
    >
      <span className="absolute inset-x-0 top-0 h-1 bg-operation-accent" />
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-[#26262b] text-white shadow-panel">
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[1.05rem] font-black leading-snug text-slate-950 sm:text-xl">
          {title}
        </span>
        <span className="mt-2 block text-sm font-bold leading-relaxed text-slate-600">
          {description}
        </span>
      </span>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-900 group-active:bg-red-50">
        <ChevronIcon />
      </span>
    </Link>
  );
}
