import * as React from "react";
import {
  Activity as ActivityIcon,
  AlertCircle as AlertCircleIcon,
  ArrowDown as ArrowDownIcon,
  ArrowRight as ArrowRightIcon,
  ArrowUpRight as ArrowUpRightIcon,
  Ban as BanIcon,
  Beaker as BeakerIcon,
  BookOpen as BookOpenIcon,
  Calendar as CalendarIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  ChevronRight as ChevronRightIcon,
  CircleCheck as CircleCheckIcon,
  Copy as CopyIcon,
  Database as DatabaseIcon,
  Droplets as DropletsIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  Factory as FactoryIcon,
  FileText as FileTextIcon,
  FlaskConical as FlaskConicalIcon,
  Gauge as GaugeIcon,
  Globe as GlobeIcon,
  Hash as HashIcon,
  HelpCircle as HelpCircleIcon,
  Info as InfoIcon,
  Languages as LanguagesIcon,
  Layers as LayersIcon,
  Leaf as LeafIcon,
  ListChecks as ListChecksIcon,
  Lock as LockIcon,
  Menu as MenuIcon,
  Microscope as MicroscopeIcon,
  Minus as MinusIcon,
  Moon as MoonIcon,
  Package as PackageIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
  Plus as PlusIcon,
  RefreshCw as RefreshCwIcon,
  Ruler as RulerIcon,
  Scale as ScaleIcon,
  Scroll as ScrollIcon,
  Search as SearchIcon,
  ShieldAlert as ShieldAlertIcon,
  ShieldCheck as ShieldCheckIcon,
  Snowflake as SnowflakeIcon,
  Sprout as SproutIcon,
  Sun as SunIcon,
  Thermometer as ThermometerIcon,
  Tractor as TractorIcon,
  TriangleAlert as TriangleAlertIcon,
  Truck as TruckIcon,
  Users as UsersIcon,
  Wheat as WheatIcon,
  Wind as WindIcon,
  X as XIcon,
  XCircle as XCircleIcon,
  type LucideProps,
} from "lucide-react";

/**
 * `.agents/rules/ui-copy-standards.md` §1 mandates Lucide only, at size 16 and a
 * thin stroke. Enforcing it in one module means no component can drift, and the
 * whole page keeps a single visual weight.
 */
export const ICON_SIZE = 16;
export const ICON_STROKE = 1.5;

export type IconProps = Omit<LucideProps, "size" | "strokeWidth"> & {
  size?: number;
  strokeWidth?: number;
};

function pin(Component: React.ComponentType<LucideProps>, name: string) {
  const Pinned = ({ size = ICON_SIZE, strokeWidth = ICON_STROKE, ...rest }: IconProps) => (
    <Component size={size} strokeWidth={strokeWidth} aria-hidden {...rest} />
  );
  Pinned.displayName = `Icon(${name})`;
  return Pinned;
}

export const Activity = pin(ActivityIcon, "Activity");
export const AlertCircle = pin(AlertCircleIcon, "AlertCircle");
export const ArrowDown = pin(ArrowDownIcon, "ArrowDown");
export const ArrowRight = pin(ArrowRightIcon, "ArrowRight");
export const ArrowUpRight = pin(ArrowUpRightIcon, "ArrowUpRight");
export const Ban = pin(BanIcon, "Ban");
export const Beaker = pin(BeakerIcon, "Beaker");
export const BookOpen = pin(BookOpenIcon, "BookOpen");
export const Calendar = pin(CalendarIcon, "Calendar");
export const Check = pin(CheckIcon, "Check");
export const ChevronDown = pin(ChevronDownIcon, "ChevronDown");
export const ChevronRight = pin(ChevronRightIcon, "ChevronRight");
export const CircleCheck = pin(CircleCheckIcon, "CircleCheck");
export const Copy = pin(CopyIcon, "Copy");
export const Database = pin(DatabaseIcon, "Database");
export const Droplets = pin(DropletsIcon, "Droplets");
export const Eye = pin(EyeIcon, "Eye");
export const EyeOff = pin(EyeOffIcon, "EyeOff");
export const Factory = pin(FactoryIcon, "Factory");
export const FileText = pin(FileTextIcon, "FileText");
export const FlaskConical = pin(FlaskConicalIcon, "FlaskConical");
export const Gauge = pin(GaugeIcon, "Gauge");
export const Globe = pin(GlobeIcon, "Globe");
export const Hash = pin(HashIcon, "Hash");
export const HelpCircle = pin(HelpCircleIcon, "HelpCircle");
export const Info = pin(InfoIcon, "Info");
export const Languages = pin(LanguagesIcon, "Languages");
export const Translator = pin(LanguagesIcon, "Translator");
export const Layers = pin(LayersIcon, "Layers");
export const Leaf = pin(LeafIcon, "Leaf");
export const ListChecks = pin(ListChecksIcon, "ListChecks");
export const Lock = pin(LockIcon, "Lock");
export const Menu = pin(MenuIcon, "Menu");
export const Microscope = pin(MicroscopeIcon, "Microscope");
export const Minus = pin(MinusIcon, "Minus");
export const Moon = pin(MoonIcon, "Moon");
export const Package = pin(PackageIcon, "Package");
export const Pause = pin(PauseIcon, "Pause");
export const Play = pin(PlayIcon, "Play");
export const Plus = pin(PlusIcon, "Plus");
export const RefreshCw = pin(RefreshCwIcon, "RefreshCw");
export const Ruler = pin(RulerIcon, "Ruler");
export const Scale = pin(ScaleIcon, "Scale");
export const Scroll = pin(ScrollIcon, "Scroll");
export const Search = pin(SearchIcon, "Search");
export const ShieldAlert = pin(ShieldAlertIcon, "ShieldAlert");
export const ShieldCheck = pin(ShieldCheckIcon, "ShieldCheck");
export const Snowflake = pin(SnowflakeIcon, "Snowflake");
export const Sprout = pin(SproutIcon, "Sprout");
export const Sun = pin(SunIcon, "Sun");
export const Thermometer = pin(ThermometerIcon, "Thermometer");
export const Tractor = pin(TractorIcon, "Tractor");
export const TriangleAlert = pin(TriangleAlertIcon, "TriangleAlert");
export const Truck = pin(TruckIcon, "Truck");
export const Users = pin(UsersIcon, "Users");
export const Wheat = pin(WheatIcon, "Wheat");
export const Wind = pin(WindIcon, "Wind");
export const X = pin(XIcon, "X");
export const XCircle = pin(XCircleIcon, "XCircle");
