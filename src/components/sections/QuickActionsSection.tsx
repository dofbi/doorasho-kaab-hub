import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { 
  FileText, 
  Vote, 
  GraduationCap, 
  MapPin, 
  AlertTriangle, 
  Phone, 
  Mail, 
  Calendar,
  Users,
  BookOpen,
  Shield,
  Globe,
  HelpCircle,
  MessageSquare,
  Search,
  Settings,
  Home,
  Info,
  CheckCircle,
  Clock,
  type LucideIcon,
} from "lucide-react";

interface QuickAction {
  icon: string;
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  link: string;
  color?: string;
}

interface QuickActionsSectionSettings {
  actions?: QuickAction[];
  columns?: 2 | 3 | 4;
  style?: 'cards' | 'minimal' | 'outlined';
}

interface QuickActionsSectionProps {
  title: string | null;
  content: string | null;
  settings: QuickActionsSectionSettings;
}

const ICON_MAP: Record<string, LucideIcon> = {
  FileText,
  Vote,
  GraduationCap,
  MapPin,
  AlertTriangle,
  Phone,
  Mail,
  Calendar,
  Users,
  BookOpen,
  Shield,
  Globe,
  HelpCircle,
  MessageSquare,
  Search,
  Settings,
  Home,
  Info,
  CheckCircle,
  Clock,
};

export function QuickActionsSection({ title, content, settings }: QuickActionsSectionProps) {
  const { language } = useLanguage();
  const actions = settings.actions || [];
  const columns = settings.columns || 3;
  const style = settings.style || 'cards';

  const getIcon = (iconName: string): LucideIcon => {
    return ICON_MAP[iconName] || FileText;
  };

  const getColumnClass = () => {
    switch (columns) {
      case 2: return 'grid-cols-1 sm:grid-cols-2';
      case 3: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
      case 4: return 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-4';
      default: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    }
  };

  const getCardClass = () => {
    switch (style) {
      case 'minimal': return 'border-0 shadow-none bg-transparent hover:bg-muted/50';
      case 'outlined': return 'border-2 shadow-none hover:border-primary';
      case 'cards':
      default: return 'hover:shadow-lg';
    }
  };

  if (actions.length === 0) return null;

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-12">{content}</p>
        )}
        <div className={`grid ${getColumnClass()} gap-6`}>
          {actions.map((action, index) => {
            const Icon = getIcon(action.icon);
            const actionTitle = language === 'so' 
              ? action.title_so || action.title 
              : action.title;
            const actionDescription = language === 'so'
              ? action.description_so || action.description
              : action.description;

            return (
              <Link to={action.link} key={index}>
                <Card className={`h-full transition-all duration-200 ${getCardClass()}`}>
                  <CardContent className="p-6 text-center flex flex-col items-center">
                    <div 
                      className="h-14 w-14 rounded-full flex items-center justify-center mb-4"
                      style={{ 
                        backgroundColor: action.color ? `${action.color}20` : 'hsl(var(--primary) / 0.1)',
                        color: action.color || 'hsl(var(--primary))'
                      }}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{actionTitle}</h3>
                    {actionDescription && (
                      <p className="text-sm text-muted-foreground">{actionDescription}</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
