// src/constants/navigation.ts
import { 
  Home, Building2, Layers, Calendar, 
  Scale, ShieldAlert, Settings, HelpCircle, Landmark 
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'inicio', translationKey: 'menu.home', icon: Home },
  { id: 'propiedades', translationKey: 'menu.properties_and_units', icon: Building2 },
  { id: 'procesos', translationKey: 'menu.bulk_processes_and_billing', icon: Layers },
  { id: 'reservas', translationKey: 'menu.reservations_and_common_areas', icon: Calendar },
  { id: 'conciliacion', translationKey: 'menu.reconciliation_and_payments', icon: Landmark },
  { id: 'asambleas', translationKey: 'menu.assemblies_and_sanctions', icon: Scale },
  { id: 'auditoria', translationKey: 'menu.system_audit', icon: ShieldAlert },
  { id: 'configuracion', translationKey: 'menu.configuration', icon: Settings },
  { id: 'soporte', translationKey: 'menu.support', icon: HelpCircle },
] as const;