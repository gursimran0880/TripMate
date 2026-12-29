import { ICON_PATHS } from './paths';

const icon = (name) => {
  const { d, tint, dots } = ICON_PATHS[name];
  // Decorative unless it has a label of its own
  function Icon({ strokeWidth = 1.8, ...props }) {
    return (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
        {...(props['aria-label'] ? { role: 'img' } : { 'aria-hidden': true })} {...props}>
        {tint && <path d={tint} fill="currentColor" stroke="none" opacity=".22" />}
        <path d={d} />
        {dots?.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />)}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
};

export const LayoutDashboard = icon('LayoutDashboard');
export const AiPlan = icon('AiPlan');
export const Bookmark = icon('Bookmark');
export const Camera = icon('Camera');
export const Map = icon('Map');
export const BedDouble = icon('BedDouble');
export const CloudSun = icon('CloudSun');
export const MessageSquareText = icon('MessageSquareText');
export const MessageSquarePlus = icon('MessageSquarePlus');
export const MessageCircle = icon('MessageCircle');
export const Wallet = icon('Wallet');
export const Assistant = icon('Assistant');
export const Compass = icon('Compass');
export const ListChecks = icon('ListChecks');
export const Backpack = icon('Backpack');
export const CalendarDays = icon('CalendarDays');
export const CalendarPlus = icon('CalendarPlus');
export const ImagePlus = icon('ImagePlus');
export const Coins = icon('Coins');
export const Receipt = icon('Receipt');
export const Lightbulb = icon('Lightbulb');
export const ShieldCheck = icon('ShieldCheck');
export const Star = icon('Star');
export const Wand = icon('Wand');
export const Mountain = icon('Mountain');
export const Gem = icon('Gem');
export const Family = icon('Family');
export const Plane = icon('Plane');
export const TrainFront = icon('TrainFront');
export const Bus = icon('Bus');
export const Car = icon('Car');
export const Taxi = icon('Taxi');
export const Ship = icon('Ship');
export const Bike = icon('Bike');
export const Footprints = icon('Footprints');
export const Fuel = icon('Fuel');
export const Landmark = icon('Landmark');
export const Utensils = icon('Utensils');
export const MapPin = icon('MapPin');
export const Navigation = icon('Navigation');
export const Route = icon('Route');
export const LocateFixed = icon('LocateFixed');
export const Globe = icon('Globe');
export const Sun = icon('Sun');
export const Moon = icon('Moon');
export const Cloud = icon('Cloud');
export const CloudRain = icon('CloudRain');
export const CloudDrizzle = icon('CloudDrizzle');
export const CloudLightning = icon('CloudLightning');
export const CloudFog = icon('CloudFog');
export const CloudOff = icon('CloudOff');
export const Snowflake = icon('Snowflake');
export const Droplets = icon('Droplets');
export const Thermometer = icon('Thermometer');
export const Wind = icon('Wind');
export const ArrowLeft = icon('ArrowLeft');
export const ArrowRight = icon('ArrowRight');
export const ArrowLeftRight = icon('ArrowLeftRight');
export const ChevronLeft = icon('ChevronLeft');
export const ChevronRight = icon('ChevronRight');
export const Check = icon('Check');
export const X = icon('X');
export const Plus = icon('Plus');
export const Menu = icon('Menu');
export const ExternalLink = icon('ExternalLink');
export const Maximize = icon('Maximize');
export const RotateCcw = icon('RotateCcw');
export const RefreshCw = icon('RefreshCw');
export const Search = icon('Search');
export const Trash = icon('Trash');
export const Pencil = icon('Pencil');
export const Save = icon('Save');
export const Send = icon('Send');
export const Mail = icon('Mail');
export const Lock = icon('Lock');
export const Key = icon('Key');
export const Eye = icon('Eye');
export const EyeOff = icon('EyeOff');
export const User = icon('User');
export const LogOut = icon('LogOut');
export const Clock = icon('Clock');
export const HelpCircle = icon('HelpCircle');
export const Zap = icon('Zap');
export const Phone = icon('Phone');
export const Mic = icon('Mic');
export const MicOff = icon('MicOff');
export const Volume = icon('Volume');
