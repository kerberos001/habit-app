// src/components/dashboard/DashboardView.tsx
import { CheckCircle2, ArrowUp, ArrowDown } from 'lucide-react';
import { useI18nStore } from '../../store/i18nStore';

export const DashboardView = () => {
  const t = useI18nStore((state) => state.t);
console.log(t)
  return (
    <div className="space-y-6 text-gray-300">
      <div>
        {/* Título de área principal */}
        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
          {t('dashboard.main_area_title', 'MAIN DASHBOARD AREA')}
        </p>
      </div>

      {/* FILA 1: Tarjetas Métricas (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* KPI 1: Recaudación */}
        <div className="bg-[#18222f] border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between h-28">
          <p className="text-xs text-gray-400 font-medium">{t('dashboard.kpi.monthly_collection_rate', 'Recaudación del Mes (%)')}</p>
          <div className="flex items-baseline justify-between mt-2">
            <div className="flex items-baseline gap-1 text-2xl font-bold text-white">
              <span>92.5%</span>
              <ArrowUp className="w-4 h-4 text-blue-500 stroke-[3]" />
            </div>
            <div className="w-16 h-8 bg-gradient-to-t from-blue-600/20 to-transparent border-b-2 border-blue-500 rounded-b"></div>
          </div>
          <p className="text-[10px] text-gray-500 font-semibold mt-1">$146k / $160k</p>
        </div>

        {/* KPI 2: Ocupación */}
        <div className="bg-[#18222f] border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between h-28">
          <p className="text-xs text-gray-400 font-medium">{t('dashboard.kpi.total_occupancy', 'Ocupación Total')}</p>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-400">98.4%</span>
            <div className="w-16 h-8 bg-gradient-to-t from-emerald-500/20 to-transparent border-b-2 border-emerald-400 rounded-b"></div>
          </div>
          <p className="text-[10px] text-gray-500 font-semibold mt-1">748 / 760 Unidades</p>
        </div>

        {/* KPI 3: Residentes */}
        <div className="bg-[#18222f] border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between h-28">
          <p className="text-xs text-gray-400 font-medium">{t('dashboard.kpi.tenants_vs_owners', 'Arrendatarios vs Propietarios')}</p>
          <div className="space-y-2 mt-2">
            <div className="flex justify-between text-xs font-bold text-white">
              <span>65%</span>
              <span>35%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden flex">
              <div className="bg-emerald-400 h-full" style={{ width: '65%' }}></div>
              <div className="bg-blue-500 h-full" style={{ width: '35%' }}></div>
            </div>
          </div>
          <div className="flex gap-4 text-[9px] font-semibold text-gray-400 mt-1">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-400 rounded-sm"></span> 
              {t('dashboard.chart.owners', 'Propietarios')}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-blue-500 rounded-sm"></span> 
              {t('dashboard.chart.tenants', 'Arrendatarios')}
            </span>
          </div>
        </div>

        {/* KPI 4: Procesos Batch */}
        <div className="bg-[#18222f] border border-slate-800/60 p-4 rounded-xl flex items-center justify-between h-28">
          <div className="flex flex-col justify-between h-full py-1">
            <p className="text-xs text-gray-400 font-medium">{t('dashboard.kpi.batch_process_status', 'Estado de Procesos Batch')}</p>
            <div>
              <p className="text-2xl font-bold text-white">98%</p>
              <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
                {t('dashboard.chart.complete', 'COMPLETE')}
              </p>
            </div>
          </div>
          <CheckCircle2 className="w-12 h-12 text-emerald-400 stroke-[1.5]" />
        </div>
      </div>

      {/* FILA 2: Gráficos distribuidos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de Tendencias */}
        <div className="lg:col-span-2 bg-[#18222f] border border-slate-800/60 p-5 rounded-xl min-h-[300px] flex flex-col justify-between">
          <p className="text-xs font-bold text-white tracking-wide">
            {t('dashboard.trend_chart_title', 'Tendencia: Ingresos vs Cartera Vencida (Últimos 6 Meses)')}
          </p>
          <div className="flex-1 flex items-end justify-between px-4 pt-10 pb-2 relative border-b border-l border-slate-800/80 h-48">
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 flex-1">
                <div className="flex items-end gap-1 w-full justify-center h-32">
                  <div className="bg-blue-600 w-4 rounded-t-sm" style={{ height: `${40 + idx * 10}%` }}></div>
                  <div className="bg-emerald-500 w-3 rounded-t-sm" style={{ height: `${20 + (idx % 2) * 15}%` }}></div>
                </div>
                <span className="text-[10px] text-gray-500 font-semibold">{month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Distribución de Ingresos (Donut) */}
        <div className="bg-[#18222f] border border-slate-800/60 p-5 rounded-xl flex flex-col justify-between">
          <p className="text-xs font-bold text-white tracking-wide">
            {t('dashboard.revenue_distribution_chart_title', 'Distribución de Ingresos')}
          </p>
          <div className="flex-1 flex flex-col items-center justify-center p-4">
            <div className="relative w-32 h-32 rounded-full border-[12px] border-emerald-400 flex items-center justify-center">
              <div className="absolute inset-[-12px] rounded-full border-[12px] border-t-blue-500 border-r-purple-500 border-b-transparent border-left-transparent rotate-45"></div>
              <span className="text-sm font-bold text-white">$148,250</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[9px] font-semibold text-gray-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span> 
              {t('dashboard.chart.fee_collection', 'Alícuotas')} 68%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span> 
              {t('dashboard.chart.extraordinary_fees', 'Extraordinarios')} 15%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-400 rounded-full"></span> 
              {t('dashboard.chart.reservations', 'Reservas')} 12%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-amber-500 rounded-full"></span> 
              {t('dashboard.chart.fines', 'Multas')} 5%
            </span>
          </div>
        </div>
      </div>

      {/* FILA 3: Listas Inferiores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Faltas Justificadas */}
        <div className="bg-[#18222f] border border-slate-800/60 p-5 rounded-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800/40 pb-2">
            <p className="text-xs font-bold text-white">
              {t('dashboard.justified_absences_title', 'Faltas Justificadas por Verificar')}
            </p>
            <span className="text-[10px] text-gray-500 font-semibold">
              {t('dashboard.action.view_list', 'List')}
            </span>
          </div>
          <div className="space-y-2.5">
            {[
              { name: 'Carlos Gomez', reason: 'Ausencia Asamblea (Justificación Adjunta)', date: '10/06/2023' },
              { name: 'Maria Lopez', reason: 'Inasistencia Limpieza (Justificación Médica)', date: '27/05/2023' },
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-2.5 rounded-lg bg-[#131b26]/50 border border-slate-800/40">
                <div>
                  <p className="text-xs font-bold text-white">{item.name} <span className="text-gray-400 font-normal">- {item.reason}</span></p>
                  <p className="text-[10px] text-gray-500 font-medium mt-0.5">{item.date}</p>
                </div>
                <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-[10px] shadow-sm transition-colors">
                  {t('dashboard.action.verify', 'Verificar')}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Últimos Logs de Auditoría */}
        <div className="bg-[#18222f] border border-slate-800/60 p-5 rounded-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800/40 pb-2">
            <p className="text-xs font-bold text-white">
              {t('dashboard.recent_audit_logs_title', 'Últimos Logs de Auditoría')}
            </p>
            <span className="text-[10px] text-gray-500 font-semibold">
              {t('dashboard.action.view_list', 'List')}
            </span>
          </div>
          <div className="divide-y divide-slate-800/50">
            {[
              { desc: 'Actualización Coeficiente Torre A - Usuario Admin', time: '10:48' },
              { desc: 'Proceso Cron Batch Facturación', time: '09:15' },
              { desc: 'Creación Reserva Área Común - Juan D.', time: '08:01' },
              { desc: 'Creation PostgreSQL Auditrail - Usuario Admin', time: '08:01' },
            ].map((log, idx) => (
              <div key={idx} className="flex justify-between items-center py-2.5 text-xs">
                <span className="text-gray-300 font-medium truncate pr-4">{log.desc}</span>
                <span className="text-gray-500 font-semibold shrink-0">{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};