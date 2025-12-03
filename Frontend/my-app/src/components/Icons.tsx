import React from 'react';
import { SvgIconProps } from '@mui/material/SvgIcon';

// Importar todos los iconos una sola vez
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteIcon from '@mui/icons-material/Delete';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import LogoutIcon from '@mui/icons-material/Logout';
import FlightIcon from '@mui/icons-material/Flight';
import PeopleIcon from '@mui/icons-material/People';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import FlightLandIcon from '@mui/icons-material/FlightLand';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoIcon from '@mui/icons-material/Info';
import PlaceIcon from '@mui/icons-material/Place';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SettingsIcon from '@mui/icons-material/Settings';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BookIcon from '@mui/icons-material/Book';
import BusinessIcon from '@mui/icons-material/Business';
// Iconos adicionales encontrados en las páginas
import BadgeIcon from '@mui/icons-material/Badge';
import PublicIcon from '@mui/icons-material/Public';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import WcIcon from '@mui/icons-material/Wc';
import HomeIcon from '@mui/icons-material/Home';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import SecurityIcon from '@mui/icons-material/Security';
import SendIcon from '@mui/icons-material/Send';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import DownloadIcon from '@mui/icons-material/Download';
import CloseIcon from '@mui/icons-material/Close';
import KeyIcon from '@mui/icons-material/Key';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import GroupIcon from '@mui/icons-material/Group';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import RouteIcon from '@mui/icons-material/Route';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import BookmarkAddIcon from '@mui/icons-material/BookmarkAdd';
import AddIcon from '@mui/icons-material/Add';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import EastIcon from '@mui/icons-material/East';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import ListIcon from '@mui/icons-material/List';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';

export type IconName = 
  | 'AdminPanelSettings'
  | 'PersonAdd'
  | 'Delete'
  | 'SupervisorAccount'
  | 'Logout'
  | 'Flight'
  | 'People'
  | 'FlightTakeoff'
  | 'FlightLand'
  | 'CalendarToday'
  | 'Person'
  | 'Search'
  | 'ShoppingCart'
  | 'CheckCircle'
  | 'Info'
  | 'Place'
  | 'Menu'
  | 'AccountCircle'
  | 'Email'
  | 'LocationOn'
  | 'Settings'
  | 'Dashboard'
  | 'Book'
  | 'Business'
  | 'Badge'
  | 'Public'
  | 'LocationCity'
  | 'Wc'
  | 'Home'
  | 'Lock'
  | 'Visibility'
  | 'VisibilityOff'
  | 'PhotoCamera'
  | 'Security'
  | 'Send'
  | 'VerifiedUser'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'Edit'
  | 'Save'
  | 'Download'
  | 'X'
  | 'Key'
  | 'Camera'
  | 'Users'
  | 'Calendar'
  | 'Plane'
  | 'User'
  | 'Eye'
  | 'EyeOff'
  | 'ArrowBack'
  | 'ArrowRight'
  | 'Route'
  | 'Trash'
  | 'Alert'
  | 'Clock'
  | 'ExpandMore'
  | 'ExpandLess'
  | 'BookmarkAdd'
  | 'Add'
  | 'CompareArrows'
  | 'East'
  | 'AttachMoney'
  | 'CreditCard'
  | 'List'
  | 'Close'
  | 'Chat';

const iconMap: Record<IconName, React.ComponentType<SvgIconProps>> = {
  AdminPanelSettings: AdminPanelSettingsIcon,
  PersonAdd: PersonAddIcon,
  Delete: DeleteIcon,
  SupervisorAccount: SupervisorAccountIcon,
  Logout: LogoutIcon,
  Flight: FlightIcon,
  People: PeopleIcon,
  FlightTakeoff: FlightTakeoffIcon,
  FlightLand: FlightLandIcon,
  CalendarToday: CalendarTodayIcon,
  Person: PersonIcon,
  Search: SearchIcon,
  ShoppingCart: ShoppingCartIcon,
  CheckCircle: CheckCircleIcon,
  Info: InfoIcon,
  Place: PlaceIcon,
  Menu: MenuIcon,
  AccountCircle: AccountCircleIcon,
  Email: EmailIcon,
  LocationOn: LocationOnIcon,
  Settings: SettingsIcon,
  Dashboard: DashboardIcon,
  Book: BookIcon,
  Business: BusinessIcon,
  Badge: BadgeIcon,
  Public: PublicIcon,
  LocationCity: LocationCityIcon,
  Wc: WcIcon,
  Home: HomeIcon,
  Lock: LockIcon,
  Visibility: VisibilityIcon,
  VisibilityOff: VisibilityOffIcon,
  PhotoCamera: PhotoCameraIcon,
  Security: SecurityIcon,
  Send: SendIcon,
  VerifiedUser: VerifiedUserIcon,
  ArrowLeft: ArrowBackIcon,
  Edit: EditIcon,
  Save: SaveIcon,
  Download: DownloadIcon,
  X: CloseIcon,
  Key: KeyIcon,
  Camera: CameraAltIcon,
  Users: GroupIcon,
  Calendar: CalendarTodayIcon,
  Plane: FlightIcon,
  User: PersonIcon,
  Eye: VisibilityIcon,
  EyeOff: VisibilityOffIcon,
  ArrowBack: ArrowBackIcon,
  ArrowRight: ArrowForwardIcon,
  Route: RouteIcon,
  Trash: DeleteOutlineIcon,
  Alert: WarningAmberIcon,
  Clock: AccessTimeIcon,
  ExpandMore: ExpandMoreIcon,
  ExpandLess: ExpandLessIcon,
  BookmarkAdd: BookmarkAddIcon,
  Add: AddIcon,
  CompareArrows: CompareArrowsIcon,
  East: EastIcon,
  AttachMoney: AttachMoneyIcon,
  CreditCard: CreditCardIcon,
  List: ListIcon,
  Close: CloseIcon,
  Chat: ChatBubbleIcon,
};

// Props del componente Icon
interface IconProps extends SvgIconProps {
  name: IconName;
}

/**
 * Componente centralizado para renderizar iconos
 * @param name - Nombre del icono a renderizar
 * @param props - Props adicionales para el icono (sx, fontSize, color, etc.)
 */
export const Icon: React.FC<IconProps> = ({ name, ...props }) => {
  const IconComponent = iconMap[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }
  
  return <IconComponent {...props} />;
};

// Hook para obtener un icono dinámicamente
export const useIcon = (name: IconName) => {
  return iconMap[name];
};

// Función helper para obtener un icono
export const getIcon = (name: IconName) => {
  return iconMap[name];
};

export default Icon;