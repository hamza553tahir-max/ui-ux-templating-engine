import {
  Activity, AlignLeft, AppWindow, ArrowRight, ArrowUpRight, Award, BadgeCheck, ChartBar, Bell, Bookmark, Box, Boxes, Briefcase,
  Building2, Calendar, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, CircleDot, CircleHelp, Clock, Cloud, Code, Columns2,
  Columns3, Command, Copy, Cpu, CreditCard, Database, DollarSign, Download, ExternalLink, Eye, Feather, FileJson, Film, Filter, Folder,
  FormInput, Gauge, Gift, Globe, Grid3x3, Hash, Headphones, Heading, Heart, House, Image, Images, Inbox, Info, Key, Laptop, LayoutDashboard,
  LayoutGrid, LayoutTemplate, Leaf, Lightbulb, ChartLine, Link, List, ListChecks, ListOrdered, Loader, Lock, Mail, MapPin, Megaphone, Menu,
  MessageCircle, MessageSquare, Mic, Minus, Monitor, MousePointerClick, MoveVertical, Music, Newspaper, Package, Paintbrush, PanelBottom,
  PanelLeft, PanelRightOpen, PanelTop, PenTool, Percent, Phone, ChartPie, Play, Plus, Puzzle, Quote, Receipt, RefreshCw, Rocket, Rows3,
  Search, Send, Server, Settings, Share2, Shield, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal, Smartphone, Smile, Sparkles,
  Square, SquareCheck, SquareDashed, Star, Store, Table, Table2, Tag, Target, TextCursorInput, ThumbsUp, Timer, ToggleLeft, TrendingUp,
  TriangleAlert, Truck, Type, Upload, User, Users, Video, Wallet, Wrench, X, Zap, Navigation, Code2, Clipboard, Layers, Sun, Moon,
} from 'lucide-react';

/** Curated icon set (keeps bundles small). Widgets and the editor reference icons by name. */
export const ICONS = {
  Activity, AlignLeft, AppWindow, ArrowRight, ArrowUpRight, Award, BadgeCheck, BarChart: ChartBar, Bell, Bookmark, Box, Boxes, Briefcase,
  Building: Building2, Calendar, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, CircleDot, Help: CircleHelp, Clock, Cloud, Code, Code2,
  Columns2, Columns3, Command, Copy, Cpu, CreditCard, Database, DollarSign, Download, ExternalLink, Eye, Feather, FileJson, Film, Filter,
  Folder, FormInput, Gauge, Gift, Globe, Grid: Grid3x3, Hash, Headphones, Heading, Heart, Home: House, Image, Images, Inbox, Info, Key, Laptop,
  LayoutDashboard, LayoutGrid, LayoutTemplate, Leaf, Lightbulb, LineChart: ChartLine, Link, List, ListChecks, ListOrdered, Loader, Lock, Mail,
  MapPin, Megaphone, Menu, MessageCircle, MessageSquare, Mic, Minus, Monitor, MousePointerClick, MoveVertical, Music, Navigation, Newspaper,
  Package, Paintbrush, PanelBottom, PanelLeft, PanelRightOpen, PanelTop, PenTool, Percent, Phone, PieChart: ChartPie, Play, Plus, Puzzle,
  Quote, Receipt, RefreshCw, Rocket, Rows3, Search, Send, Server, Settings, Share2, Shield, ShieldCheck, ShoppingBag, ShoppingCart,
  SlidersHorizontal, Smartphone, Smile, Sparkles, Square, SquareCheck, SquareDashed, Star, Store, Table, Table2, Tag, Target,
  TextCursorInput, ThumbsUp, Timer, ToggleLeft, TrendingUp, Alert: TriangleAlert, Truck, Type, Upload, User, Users, Video, Wallet, Wrench, X,
  Zap, Clipboard, Layers, Sun, Moon,
};

export const ICON_NAMES = Object.keys(ICONS).sort();

export function Icon({ name, size = 20, className, strokeWidth = 2, label }) {
  const Cmp = ICONS[name] || ICONS.Box;
  return <Cmp size={size} className={className} strokeWidth={strokeWidth} aria-hidden={label ? undefined : true} aria-label={label} role={label ? 'img' : undefined} />;
}
