import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import Bath from 'lucide-react-native/icons/bath';
import Bell from 'lucide-react-native/icons/bell';
import BellRing from 'lucide-react-native/icons/bell-ring';
import Briefcase from 'lucide-react-native/icons/briefcase';
import Building from 'lucide-react-native/icons/building';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChartCandlestick from 'lucide-react-native/icons/chart-candlestick';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import Check from 'lucide-react-native/icons/check';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ChevronsUpDown from 'lucide-react-native/icons/chevrons-up-down';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleDashed from 'lucide-react-native/icons/circle-dashed';
import CircleHelp from 'lucide-react-native/icons/circle-help';
import CirclePlay from 'lucide-react-native/icons/circle-play';
import CircleUser from 'lucide-react-native/icons/circle-user';
import CookingPot from 'lucide-react-native/icons/cooking-pot';
import Copy from 'lucide-react-native/icons/copy';
import Crown from 'lucide-react-native/icons/crown';
import Database from 'lucide-react-native/icons/database';
import DoorOpen from 'lucide-react-native/icons/door-open';
import Download from 'lucide-react-native/icons/download';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import ExternalLink from 'lucide-react-native/icons/external-link';
import Flag from 'lucide-react-native/icons/flag';
import Flame from 'lucide-react-native/icons/flame';
import Flower2 from 'lucide-react-native/icons/flower-2';
import Gift from 'lucide-react-native/icons/gift';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import GripVertical from 'lucide-react-native/icons/grip-vertical';
import HandHeart from 'lucide-react-native/icons/hand-heart';
import Heart from 'lucide-react-native/icons/heart';
import History from 'lucide-react-native/icons/history';
import Hotel from 'lucide-react-native/icons/hotel';
import House from 'lucide-react-native/icons/house';
import HouseHeart from 'lucide-react-native/icons/house-heart';
import HousePlus from 'lucide-react-native/icons/house-plus';
import Info from 'lucide-react-native/icons/info';
import KeyRound from 'lucide-react-native/icons/key-round';
import Languages from 'lucide-react-native/icons/languages';
import Layers from 'lucide-react-native/icons/layers';
import LayoutDashboard from 'lucide-react-native/icons/layout-dashboard';
import Link from 'lucide-react-native/icons/link';
import ListChecks from 'lucide-react-native/icons/list-checks';
import Lock from 'lucide-react-native/icons/lock';
import LogIn from 'lucide-react-native/icons/log-in';
import LogOut from 'lucide-react-native/icons/log-out';
import Mail from 'lucide-react-native/icons/mail';
import Megaphone from 'lucide-react-native/icons/megaphone';
import Menu from 'lucide-react-native/icons/menu';
import Minus from 'lucide-react-native/icons/minus';
import NotebookPen from 'lucide-react-native/icons/notebook-pen';
import OctagonX from 'lucide-react-native/icons/octagon-x';
import Palette from 'lucide-react-native/icons/palette';
import PanelLeftClose from 'lucide-react-native/icons/panel-left-close';
import PanelLeftOpen from 'lucide-react-native/icons/panel-left-open';
import Pause from 'lucide-react-native/icons/pause';
import Pencil from 'lucide-react-native/icons/pencil';
import Play from 'lucide-react-native/icons/play';
import Plus from 'lucide-react-native/icons/plus';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import ScrollText from 'lucide-react-native/icons/scroll-text';
import Search from 'lucide-react-native/icons/search';
import Send from 'lucide-react-native/icons/send';
import Server from 'lucide-react-native/icons/server';
import Settings from 'lucide-react-native/icons/settings';
import Share2 from 'lucide-react-native/icons/share-2';
import Shield from 'lucide-react-native/icons/shield';
import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import Sofa from 'lucide-react-native/icons/sofa';
import Sparkles from 'lucide-react-native/icons/sparkles';
import SquarePen from 'lucide-react-native/icons/square-pen';
import Sun from 'lucide-react-native/icons/sun';
import Swords from 'lucide-react-native/icons/swords';
import Target from 'lucide-react-native/icons/target';
import Ticket from 'lucide-react-native/icons/ticket';
import Toolbox from 'lucide-react-native/icons/toolbox';
import Trash from 'lucide-react-native/icons/trash';
import Trophy from 'lucide-react-native/icons/trophy';
import Undo2 from 'lucide-react-native/icons/undo-2';
import UserPlus from 'lucide-react-native/icons/user-plus';
import Users from 'lucide-react-native/icons/users';
import Wrench from 'lucide-react-native/icons/wrench';
import X from 'lucide-react-native/icons/x';
import type { ComponentType } from 'react';
import type { IconName } from './names.ts';

export interface GlyphProps {
  readonly size: number;
  readonly color: string;
}

export const glyphs: Record<IconName, ComponentType<GlyphProps>> = {
  'arrow-down': ArrowDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-up-right': ArrowUpRight,
  bath: Bath,
  bell: Bell,
  'bell-ring': BellRing,
  briefcase: Briefcase,
  building: Building,
  'calendar-days': CalendarDays,
  'chart-candlestick': ChartCandlestick,
  'chart-column': ChartColumn,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevrons-up-down': ChevronsUpDown,
  'circle-alert': CircleAlert,
  'circle-check': CircleCheck,
  'circle-dashed': CircleDashed,
  'circle-help': CircleHelp,
  'circle-play': CirclePlay,
  'circle-user': CircleUser,
  'cooking-pot': CookingPot,
  copy: Copy,
  crown: Crown,
  database: Database,
  'door-open': DoorOpen,
  download: Download,
  ellipsis: Ellipsis,
  'external-link': ExternalLink,
  flag: Flag,
  flame: Flame,
  'flower-2': Flower2,
  gift: Gift,
  'graduation-cap': GraduationCap,
  'grip-vertical': GripVertical,
  'hand-heart': HandHeart,
  heart: Heart,
  history: History,
  hotel: Hotel,
  house: House,
  'house-heart': HouseHeart,
  'house-plus': HousePlus,
  info: Info,
  'key-round': KeyRound,
  languages: Languages,
  layers: Layers,
  'layout-dashboard': LayoutDashboard,
  link: Link,
  'list-checks': ListChecks,
  lock: Lock,
  'log-in': LogIn,
  'log-out': LogOut,
  mail: Mail,
  megaphone: Megaphone,
  menu: Menu,
  minus: Minus,
  'notebook-pen': NotebookPen,
  'octagon-x': OctagonX,
  palette: Palette,
  'panel-left-close': PanelLeftClose,
  'panel-left-open': PanelLeftOpen,
  pause: Pause,
  pencil: Pencil,
  play: Play,
  plus: Plus,
  'refresh-cw': RefreshCw,
  'rotate-ccw': RotateCcw,
  'scroll-text': ScrollText,
  search: Search,
  send: Send,
  server: Server,
  settings: Settings,
  'share-2': Share2,
  shield: Shield,
  'shopping-basket': ShoppingBasket,
  'sliders-horizontal': SlidersHorizontal,
  sofa: Sofa,
  sparkles: Sparkles,
  'square-pen': SquarePen,
  sun: Sun,
  swords: Swords,
  target: Target,
  ticket: Ticket,
  toolbox: Toolbox,
  trash: Trash,
  trophy: Trophy,
  'undo-2': Undo2,
  'user-plus': UserPlus,
  users: Users,
  wrench: Wrench,
  x: X,
};
