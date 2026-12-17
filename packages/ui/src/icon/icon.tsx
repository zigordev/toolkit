import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  CircleUser,
  House,
  Languages,
  LogIn,
  LogOut,
  type LucideIcon,
  Menu,
  Minus,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { classNames } from '../internal/class-names.ts';

const glyphs = {
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevrons-up-down': ChevronsUpDown,
  'circle-alert': CircleAlert,
  'circle-check': CircleCheck,
  'circle-user': CircleUser,
  house: House,
  languages: Languages,
  'log-in': LogIn,
  'log-out': LogOut,
  menu: Menu,
  minus: Minus,
  'notebook-pen': NotebookPen,
  'panel-left-close': PanelLeftClose,
  'panel-left-open': PanelLeftOpen,
  plus: Plus,
  'rotate-ccw': RotateCcw,
  search: Search,
  settings: Settings,
  x: X,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof glyphs;

export const iconNames = Object.keys(glyphs) as IconName[];

export interface IconProps {
  readonly name: IconName;
  readonly className?: string;
}

export function Icon({ name, className }: IconProps) {
  const Glyph = glyphs[name];
  return <Glyph className={classNames('ds-icon', className)} aria-hidden="true" />;
}
