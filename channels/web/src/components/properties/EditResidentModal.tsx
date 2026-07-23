// src/components/properties/EditResidentModal.tsx
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { User, Phone, Mail, FileText, X, Loader2 } from 'lucide-react';
import { residentService } from '../../services/resident.service';
import { useI18nStore } from '../../store/i18nStore';
import type { Resident } from '../../types/resident';

interface EditResidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedResident: Resident) => void;
  resident: Resident | null;
}

export const EditResidentModal = ({ isOpen, onClose, onSave, resident }: EditResidentModalProps) => {
  const t = useI18nStore((state) => state.t);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Resident>();

  // Cargar los datos del residente en el formulario cuando se abre el modal
  useEffect(() => {
    if (resident && isOpen) {
      reset({
        firstName: resident.firstName,
        lastName: resident.lastName,
        documentId: resident.documentId,
        phone: resident.phone,
        residentType: resident.residentType,
      });
    }
  }, [resident, isOpen, reset]);

  if (!isOpen || !resident) return null;

  const onSubmit = async (data: Resident) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      // Llamada PATCH: http://localhost:3000/residents/:id
      const updatedResident = await residentService.updateResident(resident.id, data);
      onSave(updatedResident); // Actualiza la tabla principal
      onClose(); // Cierra el modal
    } catch (error: any) {
      const serverMsg = error.response?.data?.message || 'Error al actualizar el residente.';
      setApiError(serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-lg bg-[#18222f] rounded-2xl p-6 shadow-[0_0_40px_rgba(34,211,238,0.15)] border border-slate-800/80 space-y-6">
        
        {/* Encabezado */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white tracking-wide">
            {t('properties.edit_resident.title', 'Editar Residente')}
          </h3>
          <button onClick={onClose} disabled={isSubmitting} className="p-1 hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400 hover:text-white" />
          </button>
        </div>

        {/* Alerta de Errores */}
        {apiError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-xl">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Nombres y Apellidos */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">Nombres</label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 h-4 w-4 text-gray-500" />
                <input
                  {...register('firstName', { required: 'El nombre es obligatorio' })}
                  type="text"
                  disabled={isSubmitting}
                  className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-emerald-500 transition-all disabled:opacity-50"
                />
              </div>
              {errors.firstName && <span className="text-[10px] text-red-400">{errors.firstName.message}</span>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">Apellidos</label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 h-4 w-4 text-gray-500" />
                <input
                  {...register('lastName', { required: 'El apellido es obligatorio' })}
                  type="text"
                  disabled={isSubmitting}
                  className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-emerald-500 transition-all disabled:opacity-50"
                />
              </div>
              {errors.lastName && <span className="text-[10px] text-red-400">{errors.lastName.message}</span>}
            </div>
          </div>

          {/* Documento y Teléfono */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">Documento (ID/RUT)</label>
              <div className="relative flex items-center">
                <FileText className="absolute left-3.5 h-4 w-4 text-gray-500" />
                <input
                  {...register('documentId', { required: 'El documento es obligatorio' })}
                  type="text"
                  disabled={isSubmitting}
                  className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-emerald-500 transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">Teléfono</label>
              <div className="relative flex items-center">
                <Phone className="absolute left-3.5 h-4 w-4 text-gray-500" />
                <input
                  {...register('phone')}
                  type="text"
                  disabled={isSubmitting}
                  className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-emerald-500 transition-all disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Email y Tipo de Residente */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">Tipo de Residente</label>
              <select
                {...register('residentType')}
                disabled={isSubmitting}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-all disabled:opacity-50 appearance-none"
              >
                <option value="Propietario">Propietario</option>
                <option value="Arrendatario">Arrendatario</option>
              </select>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-3 pt-5 justify-end border-t border-slate-800/60 mt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="bg-slate-700/60 hover:bg-slate-700 text-gray-300 hover:text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-all disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <span>Guardar Cambios</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};