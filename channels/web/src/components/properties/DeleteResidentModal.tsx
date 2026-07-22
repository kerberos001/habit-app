// src/components/properties/DeleteResidentModal.tsx
import { useState } from 'react';
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react';
import type { Resident } from '../../types/resident';
import { useI18nStore } from '../../store/i18nStore';
import { residentService } from '../../services/resident.service'; // Importamos el servicio

interface DeleteResidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  resident: Resident | null;
}

export const DeleteResidentModal = ({ isOpen, onClose, onConfirm, resident }: DeleteResidentModalProps) => {
  const t = useI18nStore((state) => state.t);
  
  // Estados para manejar la petición
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  if (!isOpen || !resident) return null;

  const handleDelete = async () => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      // Llamada real al endpoint DELETE concatenando el ID
      await residentService.deleteResident(resident.id);
      
      // Si es exitoso, llamamos a onConfirm para que el componente padre cierre el modal y actualice la tabla
      onConfirm();
    } catch (error: any) {
      // Captura de errores devueltos por el servidor
      const serverMessage = error.response?.data?.message || 'Error al eliminar el residente';
      setApiError(serverMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-md bg-[#18222f] rounded-2xl p-6 shadow-[0_0_50px_rgba(239,68,68,0.1)] border border-slate-800/80 space-y-6 text-center animate-scale-in">
        
        {/* Icono de Advertencia Centrado */}
        <div className="flex justify-center">
          <div className="p-3 bg-amber-500/10 rounded-full border border-amber-500/20">
            <AlertTriangle className="w-12 h-12 text-gray-400 stroke-[1.5]" />
          </div>
        </div>

        {/* Contenido de Texto */}
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white tracking-wide">
            {t('properties.delete_modal.title', 'Delete Resident?')}
          </h3>
          <p className="text-xs text-gray-400 leading-relaxed px-2">
            {t('properties.delete_modal.confirmation_prefix', 'Are you sure you want to delete ')}
            <span className="text-gray-200 font-semibold">{resident.firstName} {resident.lastName}</span>
            {t('properties.delete_modal.confirmation_suffix', '? This action cannot be undone and all associated data for this resident will be permanently removed from the system.')}
          </p>
          <p className="text-[11px] text-gray-500 font-medium">
            [{resident.residentType}, {resident.documentId}, {resident.phone}]
          </p>
        </div>

        {/* Alerta de error de la API */}
        {apiError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-xl mt-4">
            {apiError}
          </div>
        )}

        {/* Botones de Acción */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="flex-1 bg-slate-700/60 hover:bg-slate-700 text-gray-300 hover:text-white font-bold py-3 px-4 rounded-xl text-xs transition-all active:scale-98 disabled:opacity-50"
          >
            {t('properties.delete_modal.btn_cancel', 'Cancel')}
          </button>
          
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDelete}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl text-xs shadow-md shadow-red-600/10 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Eliminando...</span>
              </>
            ) : (
              <>
                <span>{t('properties.delete_modal.btn_confirm', 'Delete Resident')}</span>
                <Trash2 className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};