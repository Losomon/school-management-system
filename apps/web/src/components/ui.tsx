import {
  type ButtonHTMLAttributes,
  type ForwardedRef,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import {
  X,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  AlertCircle,
  CheckCircle,
  Info,
  AlertTriangle,
  Search,
  XCircle,
  Eye,
  EyeOff,
  Copy,
  Download,
  MoreVertical,
  Bell,
  Menu,
  LogOut,
  User,
  Settings,
  Shield,
  Home,
  Users,
  BookOpen,
  Calendar,
  CreditCard,
  Truck,
  Package,
  HeartPulse,
  Building2,
  GraduationCap,
  ClipboardList,
  FileText,
  FolderOpen,
  House,
  Globe,
  Mail,
  MessageSquare,
  BarChart3,
  Cog,
  ArrowLeft,
  ArrowRight,
  Filter,
  Columns,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
  Archive,
  MailCheck,
  BellOff,
  LayoutDashboard,
  ShieldCheck,
  ArrowUpRight,
  FileCheck,
  PenSquare,
  Save,
  X as Cancel,
  Cloud,
  Lock,
  Unlock,
  Key,
  RotateCcw,
  Phone,
  Mail as MailIcon,
  MapPin,
  Briefcase,
  Award,
  Bus,
  Stethoscope,
  Book,
  ShieldAlert,
  ClipboardCheck,
  UserCheck,
  UserPlus,
  UserMinus,
  UserX,
  UserCog,
  Users2,
  LayoutGrid,
  ListChecks,
  Newspaper,
  Megaphone,
  Send,
  Inbox,
  Flag,
  Star,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  PlusCircle,
  MinusCircle,
  CheckSquare,
  Square,
  HelpCircle,
  ExternalLink,
  Link2,
  Image,
  Video,
  Music,
  File,
  Archive as ArchiveIcon,
  Hash,
  AtSign,
  DollarSign,
  Percent,
  Calculator,
  Receipt,
  Wallet,
  Banknote,
  Coins,
  PiggyBank,
  Calculator as CalculatorIcon,
  PieChart,
  BarChart2,
  LineChart,
  Activity,
  Zap,
  Rocket,
  Crown,
  Gem,
  Medal,
  Trophy,
  Ribbon,
  Award as Certificate,
  BadgeCheck,
  BadgePercent,
  BadgeHelp,
  BadgeInfo,
  BadgeAlert,
  BadgeX,
  UserCircle,
  UsersRound,
  UserRound,
  UserRoundPlus,
  UserRoundMinus,
  UserRoundCheck,
  UserRoundX,
  UserRoundCog,
  UserRoundSearch,
  School,
  Library,
  FlaskConical,
  Microscope,
  Beaker,
  TestTube,
  Dna,
  Brain,
  Cpu,
  HardDrive,
  Server,
  Database,
  Cloud as CloudIcon,
  Globe as GlobeIcon,
  Wifi,
  WifiOff,
  Signal,
  SignalLow,
  SignalMedium,
  SignalHigh,
  Battery,
  BatteryLow,
  BatteryMedium,
  Battery as BatteryHigh,
  Plug,
  Unplug,
  Power,
  PowerOff,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Monitor as Desktop,
  Printer,
  Scan as Scanner,
  Camera,
  Mic as Microphone,
  Speaker,
  Headphones,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Circle as Record,
  StopCircle,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  FastForward,
  Rewind,
  Shuffle,
  Repeat,
  Heart,
  Star as StarIcon,
  ThumbsUp,
  ThumbsDown,
  Flag as FlagIcon,
  Bookmark,
  BookmarkMinus,
  BookmarkPlus,
  Tag,
  Tags,
  Gift,
  Package as PackageIcon,
  Box,
  Truck as TruckIcon,
  Ship,
  Plane,
  Train,
  Car,
  Bike,
  Bus as BusIcon,
  Car as Taxi,
  MapPin as MapPinIcon,
  Navigation,
  Compass,
  Map,
  Globe as GlobeIcon2,
  Earth,
  Moon,
  Sun,
  CloudRain,
  CloudSnow,
  CloudSun,
  CloudLightning,
  Wind,
  Droplets,
  Flame,
  Leaf,
  Flower,
  Trees as Tree,
  Mountain,
  Waves as Wave,
  Anchor,
  Sailboat,
  Ship as Ferry,
  Train as Subway,
  Train as Tram,
  Train as Railway,
  Ticket,
  IdCard as Passport,
  IdCard,
  CreditCard as CreditCardIcon,
  Banknote as BanknoteIcon,
  Coins as CoinsIcon,
  Receipt as ReceiptIcon,
  FileText as Invoice,
  Calculator as CalculatorIcon2,
  PieChart as PieChartIcon,
  BarChart2 as BarChart2Icon,
  LineChart as LineChartIcon,
  Activity as ActivityIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Target as TargetIcon,
  Flag as FlagIcon2,
  Award as AwardIcon,
  Medal as MedalIcon,
  Trophy as TrophyIcon,
  Crown as CrownIcon,
  Gem as GemIcon,
  Sparkles,
  Wand2 as MagicWand,
  Wand2,
  Zap as ZapIcon,
  Bolt,
  Flashlight,
  Lamp,
  Flame as Candle,
  Flame as Fire,
  Droplet,
  Snowflake,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudMoon,
  CloudRain as CloudRainIcon,
  CloudSnow as CloudSnowIcon,
  CloudSun as CloudSunIcon,
  CloudLightning as CloudLightningIcon,
  Sunrise,
  Sunset,
  Sunrise as Horizon,
  Thermometer,
  ThermometerSun,
  ThermometerSnowflake,
  Droplets as Humidity,
  Wind as WindIcon,
  Compass as CompassIcon,
  Navigation2,
  MapPin as MapPinIcon2,
  Route,
  Navigation as NavigationIcon,
  Compass as CompassIcon2,
  Map as MapIcon,
  Globe as GlobeIcon3,
  Earth as EarthIcon,
  Moon as MoonIcon,
  Sun as SunIcon,
  Cloud as CloudIcon2,
  CloudRain as CloudRainIcon2,
  CloudSnow as CloudSnowIcon2,
  CloudSun as CloudSunIcon2,
  CloudLightning as CloudLightningIcon2,
  Wind as WindIcon2,
  Droplets as DropletsIcon,
  Flame as FlameIcon,
  Leaf as LeafIcon,
  Flower as FlowerIcon,
  Trees as TreeIcon,
  Mountain as MountainIcon,
  Waves as WaveIcon,
  Anchor as AnchorIcon,
  Sailboat as SailboatIcon,
  Ship as FerryIcon,
  Train as SubwayIcon,
  Train as TramIcon,
  Train as RailwayIcon,
  Ticket as TicketIcon,
  IdCard as PassportIcon,
  IdCard as IdCardIcon,
  CreditCard as CreditCardIcon2,
  Banknote as BanknoteIcon2,
  Coins as CoinsIcon2,
  Receipt as ReceiptIcon2,
  FileText as InvoiceIcon,
  Calculator as CalculatorIcon3,
  PieChart as PieChartIcon2,
  BarChart2 as BarChart2Icon2,
  LineChart as LineChartIcon2,
  Activity as ActivityIcon2,
  TrendingUp as TrendingUpIcon2,
  TrendingDown as TrendingDownIcon2,
  Target as TargetIcon2,
  Flag as FlagIcon3,
  Award as AwardIcon2,
  Medal as MedalIcon2,
  Trophy as TrophyIcon2,
  Crown as CrownIcon2,
  Gem as GemIcon2,
  Sparkles as SparklesIcon,
  Wand2 as MagicWandIcon,
  Wand2 as Wand2Icon,
  Zap as ZapIcon2,
  Bolt as BoltIcon,
  Flashlight as FlashlightIcon,
  Lamp as LampIcon,
  Flame as CandleIcon,
  Flame as FireIcon,
  Droplet as DropletIcon,
  Snowflake as SnowflakeIcon,
  CloudDrizzle as CloudDrizzleIcon,
  CloudFog as CloudFogIcon,
  CloudHail as CloudHailIcon,
  CloudMoon as CloudMoonIcon,
  CloudRain as CloudRainIcon3,
  CloudSnow as CloudSnowIcon3,
  CloudSun as CloudSunIcon3,
  CloudLightning as CloudLightningIcon3,
  Sunrise as SunriseIcon,
  Sunset as SunsetIcon,
  Sunrise as HorizonIcon,
  Thermometer as ThermometerIcon,
  ThermometerSun as ThermometerSunIcon,
  ThermometerSnowflake as ThermometerSnowflakeIcon,
  Droplets as HumidityIcon,
} from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      className = '',
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const baseClasses =
      'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed';

    const variantClasses = {
      primary: 'bg-primary text-white hover:bg-primary-hover focus:ring-primary',
      secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-400',
      danger: 'bg-danger text-white hover:bg-red-700 focus:ring-danger',
      ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-400',
      outline: 'border border-primary bg-white text-primary hover:bg-primary/5 focus:ring-primary',
    };

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2.5 text-sm',
      lg: 'px-6 py-3 text-base',
    };

    const widthClasses = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClasses} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
        ) : icon && iconPosition === 'left' ? (
          <span aria-hidden="true">{icon}</span>
        ) : null}
        {children}
        {icon && iconPosition === 'right' && <span aria-hidden="true">{icon}</span>}
      </button>
    );
  },
);

Button.displayName = 'Button';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  rightElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      success,
      leftIcon,
      rightIcon,
      rightElement,
      className = '',
      id: providedId,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="label mb-1.5">
            {label}
            {props.required && <span className="text-red-600" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={id}
            className={`${getInputClasses(error, success, leftIcon)} ${className}`}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            aria-invalid={error ? 'true' : 'false'}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
              {rightIcon}
            </div>
          )}
          {rightElement && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {rightElement}
            </div>
          )}
        </div>
        {error && (
          <p id={errorId} className="error-text" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="hint">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

function getInputClasses(error?: string, success?: boolean, leftIcon?: ReactNode) {
  const base = 'w-full min-h-11 rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 disabled:border-slate-200';
  const padding = leftIcon ? 'pl-10' : '';
  if (error) return `${base} ${padding} border-red-500 focus:border-red-500 focus:ring-red-500/20`;
  if (success) return `${base} ${padding} border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20`;
  return `${base} ${padding} border-slate-300 focus:border-primary focus:ring-primary/20`;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, success, className = '', id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="label mb-1.5">
            {label}
            {props.required && <span className="text-red-600" aria-hidden="true">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={`${getTextareaClasses(error, success)} ${className}`}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          aria-invalid={error ? 'true' : 'false'}
          {...props}
        />
        {error && (
          <p id={errorId} className="error-text" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="hint">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

function getTextareaClasses(error?: string, success?: boolean) {
  const base = 'w-full min-h-[100px] rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 resize-y disabled:bg-slate-50 disabled:text-slate-500 disabled:border-slate-200';
  if (error) return `${base} border-red-500 focus:border-red-500 focus:ring-red-500/20`;
  if (success) return `${base} border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20`;
  return `${base} border-slate-300 focus:border-primary focus:ring-primary/20`;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean;
  options: { value: string; label: string; disabled?: boolean }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, hint, error, success, options, placeholder, className = '', id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="label mb-1.5">
            {label}
            {props.required && <span className="text-red-600" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={id}
            className={`${getSelectClasses(error, success)} ${className}`}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            aria-invalid={error ? 'true' : 'false'}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
            <ChevronDown size={16} />
          </div>
        </div>
        {error && (
          <p id={errorId} className="error-text" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="hint">
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Select.displayName = 'Select';

function getSelectClasses(error?: string, success?: boolean) {
  const base = 'w-full min-h-11 rounded-lg border bg-white px-3 py-2.5 pr-10 text-sm text-slate-900 appearance-none transition-colors focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 disabled:border-slate-200 cursor-pointer';
  if (error) return `${base} border-red-500 focus:border-red-500 focus:ring-red-500/20`;
  if (success) return `${base} border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20`;
  return `${base} border-slate-300 focus:border-primary focus:ring-primary/20`;
}

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ required, children, className = '', ...props }, ref) => {
    return (
      <label ref={ref} className={`label ${className}`} {...props}>
        {children}
        {required && <span className="text-red-600 ml-0.5" aria-hidden="true">*</span>}
      </label>
    );
  },
);

Label.displayName = 'Label';

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, hint, error, indeterminate, className = '', id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate ?? false;
      }
    }, [indeterminate]);

    return (
      <div className="flex items-start gap-3">
        <input
          ref={(el) => {
            inputRef.current = el;
            if (ref) {
              if (typeof ref === 'function') ref(el);
              else ref.current = el;
            }
          }}
          type="checkbox"
          id={id}
          className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 cursor-pointer"
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          aria-invalid={error ? 'true' : 'false'}
          {...props}
        />
        <div className="flex-1 min-w-0">
          {label && (
            <label htmlFor={id} className="text-sm font-medium text-slate-700 cursor-pointer">
              {label}
            </label>
          )}
          {hint && !error && <p id={hintId} className="hint">{hint}</p>}
          {error && <p id={errorId} className="error-text" role="alert">{error}</p>}
        </div>
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';

export interface RadioGroupProps {
  label?: string;
  hint?: string;
  error?: string;
  options: { value: string; label: string; disabled?: boolean }[];
  name: string;
  value: string;
  onChange: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
}

export function RadioGroup({
  label,
  hint,
  error,
  options,
  name,
  value,
  onChange,
  orientation = 'vertical',
}: RadioGroupProps) {
  const errorId = useId();

  return (
    <fieldset className="w-full">
      {label && <legend className="label mb-2">{label}</legend>}
      <div
        className={orientation === 'horizontal' ? 'flex flex-wrap gap-4' : 'space-y-2'}
        role="radiogroup"
        aria-label={label}
        aria-describedby={error ? errorId : hint ? `${name}-hint` : undefined}
        aria-invalid={error ? 'true' : 'false'}
      >
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange(e.target.value)}
              disabled={option.disabled}
              className="h-4 w-4 border-slate-300 text-primary focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 cursor-pointer"
            />
            <span className="text-sm text-slate-700">{option.label}</span>
          </label>
        ))}
      </div>
      {hint && !error && <p id={`${name}-hint`} className="hint">{hint}</p>}
      {error && <p id={errorId} className="error-text" role="alert">{error}</p>}
    </fieldset>
  );
}

export interface SwitchProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, hint, error, className = '', id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;

    return (
      <div className="flex items-center gap-3">
        <label htmlFor={id} className="relative inline-flex items-center cursor-pointer">
          <input
            ref={ref}
            type="checkbox"
            id={id}
            className="sr-only peer"
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            aria-invalid={error ? 'true' : 'false'}
            {...props}
          />
          <div className="w-11 h-6 rounded-full bg-slate-300 peer-focus:ring-2 peer-focus:ring-primary/20 peer-focus:ring-offset-2 transition-colors peer-checked:bg-primary"></div>
          <div className="absolute left-1 top-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-white shadow-lg transition-transform peer-checked:translate-x-5"></div>
        </label>
        <div className="flex-1 min-w-0">
          {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
          {hint && !error && <p id={hintId} className="hint">{hint}</p>}
          {error && <p id={errorId} className="error-text" role="alert">{error}</p>}
        </div>
      </div>
    );
  },
);

Switch.displayName = 'Switch';

export interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'slate' | 'info';
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'slate' | 'info';
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

export function Badge({
  children,
  variant = 'slate',
  tone,
  size = 'md',
  dot = false,
  className = '',
}: BadgeProps) {
  const effectiveVariant = tone ?? variant;
  const variantClasses = {
    primary: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    warning: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    danger: 'bg-red-50 text-red-700 ring-red-600/20',
    slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
    info: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset ${variantClasses[effectiveVariant]} ${sizeClasses[size]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

export interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Avatar({ src, alt, name, size = 'md', className = '' }: AvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-lg',
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (src) {
    return (
      <img
        src={src}
        alt={alt || name || 'Avatar'}
        className={`rounded-full object-cover ${sizeClasses[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-700 font-medium ${sizeClasses[size]} ${className}`}
      aria-label={name}
    >
      {name ? getInitials(name) : '?'}
    </div>
  );
}

export interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'default' | 'sm';
}

export function Card({ children, className = '', padding = 'default' }: CardProps) {
  const paddingClasses = {
    none: '',
    default: 'p-5',
    sm: 'p-3',
  };

  return (
    <div className={`card ${paddingClasses[padding]} ${className}`}>{children}</div>
  );
}

export interface CardHeaderProps {
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function CardHeader({ children, className = '', action }: CardHeaderProps) {
  return (
    <div className={`card-header flex items-center justify-between ${className}`}>
      <div>{children}</div>
      {action && <div>{action}</div>}
    </div>
  );
}

export interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return <div className={`card-body ${className}`}>{children}</div>;
}

export interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return <div className={`card-footer ${className}`}>{children}</div>;
}

export interface AlertProps {
  children: ReactNode;
  variant?: 'error' | 'success' | 'info' | 'warning';
  kind?: 'error' | 'success' | 'info' | 'warning';
  className?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function Alert({ children, variant = 'error', kind, className = '', dismissible = false, onDismiss }: AlertProps) {
  const effectiveVariant = kind ?? variant;
  const variantClasses = {
    error: 'alert-error',
    success: 'alert-success',
    info: 'alert-info',
    warning: 'alert-warning',
  };

  const icons = {
    error: <AlertCircle size={16} aria-hidden="true" />,
    success: <CheckCircle size={16} aria-hidden="true" />,
    info: <Info size={16} aria-hidden="true" />,
    warning: <AlertTriangle size={16} aria-hidden="true" />,
  };

  return (
    <div
      role={effectiveVariant === 'error' ? 'alert' : 'status'}
      className={`alert ${variantClasses[effectiveVariant]} ${className} ${dismissible ? 'flex items-start justify-between gap-3' : ''}`}
    >
      <div className="flex gap-3">
        <span className="flex-shrink-0 mt-0.5">{icons[effectiveVariant]}</span>
        <div className="flex-1">{children}</div>
      </div>
      {dismissible && onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="flex-shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          aria-label="Dismiss"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
}

export function Modal({ isOpen, onClose, title, children, size = 'md', showCloseButton = true }: ModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (contentRef.current && !contentRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-[90vw]',
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby={title}>
      <div
        ref={contentRef}
        className={`modal-content ${sizeClasses[size]}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          {showCloseButton && (
            <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'full';
}

export function Drawer({ isOpen, onClose, title, children, size = 'md' }: DrawerProps) {
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    full: 'max-w-[90vw]',
  };

  return (
    <>
      <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={onClose} aria-hidden="true" />
      <aside
        className={`drawer open ${sizeClasses[size]} md:fixed md:inset-y-0 md:right-0 md:z-30 md:w-[var(--drawer-width, 24rem)]`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <h2 id="drawer-title" className="text-lg font-semibold text-slate-900">
              {title}
            </h2>
            <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-auto p-4">{children}</div>
        </div>
      </aside>
    </>
  );
}

export interface ToastProps {
  id: string;
  message: string;
  variant?: 'success' | 'error' | 'info' | 'warning';
  onClose: (id: string) => void;
  duration?: number;
}

export function Toast({ id, message, variant = 'info', onClose, duration = 5000 }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onClose(id), 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [id, onClose, duration]);

  if (!visible) return null;

  const variantClasses = {
    success: 'toast-success',
    error: 'toast-error',
    info: 'toast-info',
    warning: 'toast-warning',
  };

  const icons = {
    success: <CheckCircle size={20} aria-hidden="true" />,
    error: <AlertCircle size={20} aria-hidden="true" />,
    info: <Info size={20} aria-hidden="true" />,
    warning: <AlertTriangle size={20} aria-hidden="true" />,
  };

  return (
    <div className={`toast ${variantClasses[variant]} animate-slide-in`} role="alert">
      <span className="flex-shrink-0">{icons[variant]}</span>
      <p className="flex-1 text-sm">{message}</p>
      <button type="button" onClick={() => onClose(id)} className="flex-shrink-0 text-current hover:opacity-70">
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export interface ToastContainerProps {
  toasts: ToastProps[];
  onClose: (id: string) => void;
}

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 md:bottom-6 md:right-6" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={onClose} />
      ))}
    </div>
  );
}

export interface TableProps {
  children: ReactNode;
  className?: string;
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
}

export function Table({ children, className = '', striped = false, hoverable = true, bordered = true }: TableProps) {
  return (
    <div className={`table-container ${className}`}>
      <table className={`table ${striped ? 'even:bg-slate-50' : ''} ${hoverable ? '' : ''} ${bordered ? '' : ''}`}>
        {children}
      </table>
    </div>
  );
}

export interface TableHeaderProps {
  children: ReactNode;
  className?: string;
}

export function TableHeader({ children, className = '' }: TableHeaderProps) {
  return <thead className={className}>{children}</thead>;
}

export interface TableBodyProps {
  children: ReactNode;
  className?: string;
}

export function TableBody({ children, className = '' }: TableBodyProps) {
  return <tbody className={className}>{children}</tbody>;
}

export interface TableRowProps {
  children: ReactNode;
  className?: string;
  selected?: boolean;
  onClick?: () => void;
}

export function TableRow({ children, className = '', selected = false, onClick }: TableRowProps) {
  return (
    <tr
      className={`transition-colors ${selected ? 'bg-primary/5' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

export interface TableCellProps {
  children: ReactNode;
  className?: string;
  header?: boolean;
  scope?: 'col' | 'row' | 'colgroup' | 'rowgroup';
  align?: 'left' | 'center' | 'right';
}

export function TableCell({ children, className = '', header = false, scope, align = 'left' }: TableCellProps) {
  const Tag = header ? 'th' : 'td';
  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <Tag scope={scope} className={`${alignClasses[align]} ${header ? 'px-4 py-3' : 'px-4 py-3.5'} ${className}`}>
      {children}
    </Tag>
  );
}

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  showPageSize?: boolean;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  disabled = false,
  showPageSize = false,
  pageSizeOptions = [10, 25, 50, 100],
  onPageSizeChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  if (totalPages <= 1 && !showPageSize) return null;

  return (
    <nav aria-label="Pagination" className="pagination">
      <p className="pagination-info">Showing {first}–{last} of {total}</p>
      <div className="flex items-center gap-4">
        {showPageSize && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
              disabled={disabled}
              className="input py-1.5 px-2 text-sm w-auto"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="pagination-controls">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={disabled || page <= 1}
            className="pagination-btn"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <span aria-current="page" className="px-2 py-1 text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={disabled || page >= totalPages}
            className="pagination-btn"
            aria-label="Next page"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </nav>
  );
}

export interface TabsProps {
  defaultValue: string;
  onChange: (value: string) => void;
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'pills' | 'underline';
}

export function Tabs({ defaultValue, onChange, children, className = '', variant = 'default' }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  const handleChange = (value: string) => {
    setActiveTab(value);
    onChange(value);
  };

  return (
    <div className={className}>
      <div
        className={`tabs ${variant === 'pills' ? 'border-b-0' : ''} ${variant === 'underline' ? 'border-b-2' : ''}`}
        role="tablist"
      >
        {React.Children.map(children, (child) => {
          if (!React.isValidElement(child)) return null;
          return React.cloneElement(child as React.ReactElement<any>, {
            active: child.props.value === activeTab,
            onClick: () => handleChange(child.props.value),
          });
        })}
      </div>
      <div className="mt-4">
        {React.Children.map(children, (child) => {
          if (!React.isValidElement(child)) return null;
          return child.props.value === activeTab ? child.props.children : null;
        })}
      </div>
    </div>
  );
}

export interface TabProps {
  value: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function Tab({ value, label, icon, disabled, children, active, onClick }: TabProps) {
  const baseClasses =
    'px-4 py-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2';
  const activeClasses = active ? 'text-primary border-b-2 border-primary' : 'text-slate-600 hover:text-slate-900';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

  return (
    <button
      role="tab"
      aria-selected={active}
      aria-controls={`panel-${value}`}
      id={`tab-${value}`}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${activeClasses} ${disabledClasses}`}
    >
      {icon && <span className="inline-flex items-center gap-2">{icon}</span>}
      {label}
    </button>
  );
}

export interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  className?: string;
}

export interface DropdownItem {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
}

export function Dropdown({ trigger, items, align = 'right', className = '' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
        aria-expanded={open}
        aria-haspopup="true"
      >
        {trigger}
      </button>
      {open && (
        <div
          className={`dropdown-menu ${align === 'right' ? 'right-0' : 'left-0'} ${className}`}
          role="menu"
          onKeyDown={handleKeyDown}
        >
          {items.map((item, index) => {
            if (item.divider) {
              return <div key={`divider-${index}`} className="dropdown-divider" role="separator" />;
            }
            return (
              <button
                key={index}
                type="button"
                onClick={() => {
                  item.onClick();
                  setOpen(false);
                }}
                disabled={item.disabled}
                className={`dropdown-item w-full ${item.danger ? 'text-red-600 hover:bg-red-50' : ''} ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                role="menuitem"
              >
                {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                <span className="flex-1 text-left">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface BreadcrumbProps {
  items: { label: string; href?: string; current?: boolean }[];
  className?: string;
  separator?: ReactNode;
}

export function Breadcrumb({ items, className = '', separator = <ChevronRight size={14} aria-hidden="true" /> }: BreadcrumbProps) {
  return (
    <nav className={`breadcrumb ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-2">
        {items.map((item, index) => (
          <li key={index} className="breadcrumb-item flex items-center gap-2">
            {index > 0 && <span className="breadcrumb-separator" aria-hidden="true">{separator}</span>}
            {item.href && !item.current ? (
              <a href={item.href} className="text-sm text-slate-500 hover:text-slate-700 transition-colors">
                {item.label}
              </a>
            ) : (
              <span className={`text-sm ${item.current ? 'breadcrumb-current' : 'text-slate-500'}`} aria-current={item.current ? 'page' : undefined}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
  className?: string;
}

export function Skeleton({ variant = 'text', width, height, className = '' }: SkeletonProps) {
  const variantClasses = {
    text: 'h-4 w-full',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
    card: 'rounded-xl',
  };

  const sizeStyles: React.CSSProperties = {
    width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
    height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
  };

  return (
    <div
      className={`skeleton ${variantClasses[variant]} ${className}`}
      style={sizeStyles}
      aria-hidden="true"
    />
  );
}

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon = <FileText size={48} className="empty-state-icon" />, title, description, action, className = '' }: EmptyStateProps) {
  return (
    <div className={`empty-state ${className}`}>
      <div className="empty-state-icon">{icon}</div>
      <p className="empty-state-title">{title}</p>
      {description && <p className="text-sm text-slate-500">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
}

export function Tooltip({ content, children, position = 'top', delay = 200 }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<number>();

  const show = () => {
    timeoutRef.current = window.setTimeout(() => setVisible(true), delay);
  };

  const hide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setVisible(false);
  };

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-slate-900',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-slate-900',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-slate-900',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-slate-900',
  };

  return (
    <div className="relative inline-block" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      {visible && (
        <div
          className={`absolute z-20 ${positionClasses[position]} px-2 py-1.5 text-xs font-medium text-white bg-slate-900 rounded shadow-lg whitespace-nowrap animate-fade-in`}
          role="tooltip"
        >
          {content}
          <div className={`absolute w-0 h-0 border-4 border-transparent ${arrowClasses[position]}`} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export interface PopoverProps {
  trigger: ReactNode;
  content: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
}

export function Popover({ trigger, content, position = 'bottom', align = 'start' }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative inline-block" ref={popoverRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        {trigger}
      </button>
      {open && (
        <div
          className="absolute z-20 mt-2 min-w-[280px] rounded-lg border border-slate-200 bg-white shadow-lg p-4 animate-scale-in"
          role="dialog"
          aria-modal="true"
        >
          {content}
        </div>
      )}
    </div>
  );
}

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="space-y-4">
        <p className="text-slate-600">{message}</p>
        <div className="action-bar">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FormField({ label, hint, error, required, children, className = '' }: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div className={`form-group ${className}`}>
      <label htmlFor={id} className="label">
        {label}
        {required && <span className="text-red-600 ml-0.5" aria-hidden="true">*</span>}
      </label>
      <div id={id} aria-describedby={error ? errorId : hint ? hintId : undefined} aria-invalid={error ? 'true' : 'false'}>
        {children}
      </div>
      {error && <p id={errorId} className="error-text" role="alert">{error}</p>}
      {hint && !error && <p id={hintId} className="hint">{hint}</p>}
    </div>
  );
}

export interface InputGroupProps {
  children: ReactNode;
  className?: string;
}

export function InputGroup({ children, className = '' }: InputGroupProps) {
  return <div className={`flex ${className}`}>{children}</div>;
}

export interface InputGroupAddonProps {
  children: ReactNode;
  position: 'before' | 'after';
  className?: string;
}

export function InputGroupAddon({ children, position, className = '' }: InputGroupAddonProps) {
  return (
    <div
      className={`flex items-center px-3 text-slate-500 border border-slate-300 bg-slate-50 ${position === 'before' ? 'rounded-l-lg border-r-0' : 'rounded-r-lg border-l-0'} ${className}`}
    >
      {children}
    </div>
  );
}

export interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  onFilesChange: (files: File[]) => void;
  label?: string;
  hint?: string;
  error?: string;
  className?: string;
}

export function FileUpload({ accept, multiple, maxSize, onFilesChange, label, hint, error, className = '' }: FileUploadProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList) => {
    const fileArray = Array.from(files);
    if (maxSize) {
      const oversized = fileArray.filter((f) => f.size > maxSize);
      if (oversized.length > 0) {
        onFilesChange([]);
        return;
      }
    }
    onFilesChange(fileArray);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  return (
    <div className={className}>
      {label && <label className="label mb-1.5">{label}</label>}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`relative rounded-lg border-2 border-dashed transition-colors cursor-pointer ${dragging ? 'border-primary bg-primary/5' : 'border-slate-300 hover:border-primary/50'} ${error ? 'border-red-500' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-describedby={error ? 'file-error' : hint ? 'file-hint' : undefined}
        />
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <Cloud className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-slate-700">Drag & drop files here, or click to browse</p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
      </div>
      {error && <p id="file-error" className="error-text" role="alert">{error}</p>}
      {hint && !error && <p id="file-hint" className="hint">{hint}</p>}
    </div>
  );
}

export interface StepperProps {
  steps: { label: string; description?: string; icon?: ReactNode }[];
  currentStep: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({ steps, currentStep, onStepClick, className = '' }: StepperProps) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute top-3 left-0 right-0 h-0.5 bg-slate-200" aria-hidden="true" />
      <ol className="relative flex items-start">
        {steps.map((step, index) => (
          <li key={index} className="flex flex-col items-center flex-1">
            <button
              type="button"
              onClick={() => onStepClick?.(index)}
              disabled={index > currentStep + 1}
              className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                index < currentStep
                  ? 'bg-primary border-primary text-white'
                  : index === currentStep
                  ? 'bg-white border-primary text-primary'
                  : 'bg-white border-slate-300 text-slate-400'
              } ${index > currentStep + 1 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              aria-current={index === currentStep ? 'step' : undefined}
              aria-label={`Step ${index + 1}: ${step.label}`}
            >
              {index < currentStep ? (
                <Check size={12} aria-hidden="true" />
              ) : step.icon ? (
                <span className="text-sm" aria-hidden="true">{step.icon}</span>
              ) : (
                <span className="text-sm font-medium" aria-hidden="true">{index + 1}</span>
              )}
            </button>
            <div className="mt-2 w-full text-center">
              <p className={`text-xs font-medium ${index <= currentStep ? 'text-slate-900' : 'text-slate-500'}`}>
                {step.label}
              </p>
              {step.description && (
                <p className={`text-[10px] ${index <= currentStep ? 'text-slate-500' : 'text-slate-400'}`}>
                  {step.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: { value: number; label: string } | null;
  className?: string;
  loading?: boolean;
}

export function StatCard({ label, value, icon, trend, className = '', loading = false }: StatCardProps) {
  return (
    <div className={`stat-card ${className}`}>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          {loading ? <Skeleton variant="text" width="60" /> : value}
        </p>
        {trend && (
          <p className="mt-1 flex items-center gap-1 text-xs">
            <span className={`${trend.value >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {trend.value >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(trend.value)}%
            </span>
            <span className="text-slate-500">{trend.label}</span>
          </p>
        )}
      </div>
      {icon && <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">{icon}</span>}
    </div>
  );
}

export interface LoadingOverlayProps {
  isLoading: boolean;
  children: ReactNode;
  message?: string;
}

export function LoadingOverlay({ isLoading, children, message = 'Loading…' }: LoadingOverlayProps) {
  return (
    <div className="relative">
      {children}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10" role="status" aria-live="polite">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-white p-6 shadow-lg">
            <Loader2 size={32} className="animate-spin text-primary" aria-hidden="true" />
            <p className="text-sm text-slate-600">{message}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  className?: string;
}

export function SearchInput({ placeholder = 'Search…', value, onChange, onClear, className = '' }: SearchInputProps) {
  return (
    <div className="relative">
      <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`input pl-9 pr-10 ${className}`}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Clear search"
        >
          <XCircle size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  selection?: {
    selectedKeys: Set<string>;
    onSelectionChange: (keys: Set<string>) => void;
  };
  sorting?: {
    sortKey: string | null;
    sortDirection: 'asc' | 'desc';
    onSort: (key: string) => void;
  };
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  loading?: boolean;
  emptyMessage?: string;
  rowClassName?: (row: T) => string;
  className?: string;
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  accessor: (row: T) => ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string;
  renderHeader?: () => ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  selection,
  sorting,
  pagination,
  loading = false,
  emptyMessage = 'No data available',
  rowClassName,
  className = '',
}: DataTableProps<T>) {
  const handleSort = (key: string) => {
    if (sorting && columns.find((c) => c.key === key)?.sortable) {
      sorting.onSort(key);
    }
  };

  const handleSelectAll = () => {
    if (selection) {
      const allKeys = new Set(data.map(keyExtractor));
      selection.onSelectionChange(selection.selectedKeys.size === data.length ? new Set() : allKeys);
    }
  };

  const handleSelectRow = (key: string) => {
    if (selection) {
      const newSelection = new Set(selection.selectedKeys);
      if (newSelection.has(key)) {
        newSelection.delete(key);
      } else {
        newSelection.add(key);
      }
      selection.onSelectionChange(newSelection);
    }
  };

  if (loading) {
    return (
      <div className="table-container">
        <table className="table">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {selection && <th className="px-4 py-3 w-12" />}
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3" style={{ width: column.width }}>
                  <Skeleton variant="text" width="80" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                {selection && <td className="px-4 py-3"><Skeleton variant="circular" width={16} height={16} /></td>}
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3">
                    <Skeleton variant="text" width="100" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="table-container">
        <table className="table">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {selection && <th className="px-4 py-3 w-12" />}
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3" style={{ width: column.width }}>
                  {column.renderHeader ? column.renderHeader() : column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={columns.length + (selection ? 1 : 0)} className="px-4 py-12 text-center">
                <EmptyState title="No records found" description={emptyMessage} icon={<TableIcon size={48} className="empty-state-icon" />} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className={`table-container ${className}`}>
      <table className="table">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            {selection && (
              <th className="px-4 py-3 w-12">
                <Checkbox
                  checked={selection.selectedKeys.size === data.length && data.length > 0}
                  indeterminate={selection.selectedKeys.size > 0 && selection.selectedKeys.size < data.length}
                  onChange={handleSelectAll}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-3 cursor-pointer select-none"
                style={{ width: column.width, textAlign: column.align }}
                onClick={column.sortable ? () => handleSort(column.key) : undefined}
              >
                <div className="flex items-center gap-1">
                  {column.renderHeader ? column.renderHeader() : column.header}
                  {column.sortable && sorting && (
                    <span className="text-slate-400">
                      {sorting.sortKey === column.key
                        ? sorting.sortDirection === 'asc'
                          ? <ChevronUp size={12} />
                          : <ChevronDown size={12} />
                        : <span className="h-4 w-4" />}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((row) => {
            const rowKey = keyExtractor(row);
            const isSelected = selection?.selectedKeys.has(rowKey);
            return (
              <tr
                key={rowKey}
                className={`transition-colors hover:bg-slate-50/80 ${isSelected ? 'bg-primary/5' : ''} ${rowClassName?.(row) || ''} ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
                onClick={() => onRowClick?.(row)}
              >
                {selection && (
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={isSelected}
                      onChange={() => handleSelectRow(rowKey)}
                      aria-label={`Select row ${rowKey}`}
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3.5" style={{ textAlign: column.align || 'left' }}>
                    {column.accessor(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {pagination && (
        <Pagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onPageChange={pagination.onPageChange}
          onPageSizeChange={pagination.onPageSizeChange}
          showPageSize
        />
      )}
    </div>
  );
}

function TableIcon({ size = 24, className = '', ...props }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M3 3h18v18H3z" />
      <path d="M3 9h18" />
      <path d="M9 3v18" />
    </svg>
  );
}

export interface FormLayoutProps {
  children: ReactNode;
  className?: string;
  columns?: 1 | 2 | 3;
}

export function FormLayout({ children, className = '', columns = 1 }: FormLayoutProps) {
  const gridClasses = {
    1: '',
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
  };

  return (
    <div className={`form-section grid gap-5 ${gridClasses[columns]} ${className}`}>
      {children}
    </div>
  );
}

export interface ActionBarProps {
  children: ReactNode;
  className?: string;
}

export function ActionBar({ children, className = '' }: ActionBarProps) {
  return <div className={`action-bar ${className}`}>{children}</div>;
}

export interface FieldArrayProps<T> {
  items: T[];
  renderItem: (item: T, index: number, move: (from: number, to: number) => void, remove: (index: number) => void) => ReactNode;
  addItem: () => void;
  addLabel?: string;
  minItems?: number;
  maxItems?: number;
  className?: string;
}

export function FieldArray<T>({
  items,
  renderItem,
  addItem,
  addLabel = 'Add item',
  minItems = 0,
  maxItems,
  className = '',
}: FieldArrayProps<T>) {
  return (
    <div className={className}>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="flex flex-col items-center justify-center gap-1 text-slate-400">
              {index > 0 && (
                <button
                  type="button"
                  className="p-1 hover:text-slate-600 transition-colors"
                  aria-label="Move up"
                >
                  <ChevronUp size={16} />
                </button>
              )}
              {index < items.length - 1 && (
                <button
                  type="button"
                  className="p-1 hover:text-slate-600 transition-colors"
                  aria-label="Move down"
                >
                  <ChevronDown size={16} />
                </button>
              )}
            </div>
            <div className="flex-1">{renderItem(item, index, () => {}, () => {})}</div>
            {items.length > minItems && (
              <button
                type="button"
                className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                aria-label="Remove item"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
      </div>
      {(!maxItems || items.length < maxItems) && (
        <Button variant="outline" size="sm" onClick={addItem} className="mt-3">
          <Plus size={16} aria-hidden="true" />
          {addLabel}
        </Button>
      )}
    </div>
  );
}

export function formatCurrency(cents: number, currency = 'KES', locale = 'en-KE'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatNumber(value: number, locale = 'en-KE'): string {
  return new Intl.NumberFormat(locale).format(value);
}

export function formatDate(date: string | Date, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }, locale = 'en-KE'): string {
  return new Intl.DateTimeFormat(locale, options).format(new Date(date));
}

export function formatDateTime(date: string | Date, locale = 'en-KE'): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function formatRelativeTime(date: string | Date, locale = 'en-KE'): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date, { dateStyle: 'short' }, locale);
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timeoutId: number;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(fn: T, limit: number): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export const KEYBOARD_SHORTCUTS = {
  SEARCH: '/',
  NEW_RECORD: 'n',
  SAVE: 's',
  ESCAPE: 'Escape',
  ENTER: 'Enter',
} as const;

// Utility exports
export const inputCls = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors';

export function errMsg(error: unknown): string {
  if (error instanceof Response) return 'Request failed';
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') return error.message;
  return 'An unknown error occurred';
}

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({ label, hint, error, required, children, className = '' }: FieldProps) {
  return (
    <div className={`field ${className}`}>
      <label className="label mb-1.5">
        {label}
        {required && <span className="text-red-600" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  );
}

export interface PagerProps {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
  className?: string;
}

export function Pager({ page, totalPages, onPage, className = '' }: PagerProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const showStart = page > 3;
  const showEnd = page < totalPages - 2;

  const visiblePages = pages.filter((p) => {
    if (p === 1 || p === totalPages) return true;
    if (p >= page - 1 && p <= page + 1) return true;
    return false;
  });

  return (
    <nav className={`pager ${className}`} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPage(1)}
        disabled={page === 1}
        className="pager-btn"
        aria-label="First page"
      >
        <span aria-hidden="true">««</span>
      </button>
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="pager-btn"
        aria-label="Previous page"
      >
        <span aria-hidden="true">«</span>
      </button>
      {showStart && <span className="pager-ellipsis" aria-hidden="true">…</span>}
      {visiblePages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPage(p)}
          className={`pager-btn ${p === page ? 'pager-btn-active' : ''}`}
          aria-label={`Page ${p}`}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}
      {showEnd && <span className="pager-ellipsis" aria-hidden="true">…</span>}
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className="pager-btn"
        aria-label="Next page"
      >
        <span aria-hidden="true">»</span>
      </button>
      <button
        type="button"
        onClick={() => onPage(totalPages)}
        disabled={page === totalPages}
        className="pager-btn"
        aria-label="Last page"
      >
        <span aria-hidden="true">»»</span>
      </button>
    </nav>
  );
}

// Alias for Alert kind/variant compatibility
export interface AlertProps {
  children: ReactNode;
  variant?: 'error' | 'success' | 'info' | 'warning';
  kind?: 'error' | 'success' | 'info' | 'warning';
  className?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

// Alias for Badge tone/variant compatibility
export interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'slate' | 'info';
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'slate' | 'info';
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}