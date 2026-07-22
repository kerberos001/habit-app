// src/components/properties/AddResidentModal.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown } from 'lucide-react';
import { addResidentSchema } from './schema';
import type { AddResidentFormValues } from './schema';
import { useI18nStore } from '../../store/i18nStore';
import { residentService } from '../../services/resident.service'; // Importamos el servicio
import type { Resident } from '../../types/resident';

interface AddResidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newResident: Resident) => void; // Cambiado para recibir el objeto de la API
}

export const AddResidentModal = ({ isOpen, onClose, onSave }: AddResidentModalProps) => {
  const t = useI18nStore((state) => state.t);
  
  // Estados para controlar el flujo de la petición HTTP
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddResidentFormValues>({
    resolver: zodResolver(addResidentSchema),
    defaultValues: { firstName: '', lastName: '', documentId: '', phone: '' },
  });

  if (!isOpen) return null;

  const onSubmit = async (data: AddResidentFormValues) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      // Llamada real al endpoint POST
      const createdResident = await residentService.createResident(data);
      
      // Pasamos el residente devuelto por el backend a la lista del componente padre
      onSave(createdResident);
      reset();
      onClose();
    } catch (error: any) {
      // Captura de errores devueltos por el servidor
      const serverMessage = error.response?.data?.message || 'Error al guardar el residente';
      setApiError(serverMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-[#18222f] rounded-2xl p-6 shadow-[0_0_40px_rgba(34,211,238,0.15)] border border-slate-800/80 space-y-6">
        
        <div>
          <h3 className="text-lg font-bold text-white tracking-wide">
            {t('properties.add_modal.title', 'Add New Resident')}
          </h3>
        </div>

        {/* Alerta de error de la API */}
        {apiError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-xl">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.add_modal.label_first_name', 'First Name')}
              </label>
              <input
                {...register('firstName')}
                disabled={isSubmitting}
                type="text"
                placeholder={t('properties.add_modal.placeholder_first_name', 'First Name')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
              {errors.firstName && <p className="text-[10px] text-red-500 pl-1">{errors.firstName.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.add_modal.label_last_name', 'Last Name')}
              </label>
              <input
                {...register('lastName')}
                disabled={isSubmitting}
                type="text"
                placeholder={t('properties.add_modal.placeholder_last_name', 'Last Name')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
              {errors.lastName && <p className="text-[10px] text-red-500 pl-1">{errors.lastName.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.add_modal.label_document_id', 'Document ID')}
              </label>
              <input
                {...register('documentId')}
                disabled={isSubmitting}
                type="text"
                placeholder={t('properties.add_modal.placeholder_document_id', 'Document ID')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
              {errors.documentId && <p className="text-[10px] text-red-500 pl-1">{errors.documentId.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.add_modal.label_phone', 'Phone Number')}
              </label>
              <input
                {...register('phone')}
                disabled={isSubmitting}
                type="text"
                placeholder={t('properties.add_modal.placeholder_phone', 'Phone')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              />
              {errors.phone && <p className="text-[10px] text-red-500 pl-1">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5 relative">
            <label className="text-xs font-semibold text-gray-300">
              {t('properties.add_modal.label_resident_type', 'Resident Type')}
            </label>
            <div className="relative flex items-center">
              <select
                {...register('residentType')}
                disabled={isSubmitting}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 appearance-none focus:outline-none focus:border-blue-500 disabled:opacity-50 cursor-pointer"
                defaultValue=""
              >
                <option value="" disabled hidden>
                  {t('properties.add_modal.placeholder_resident_type', 'Select Type')}
                </option>
                <option value="Arrendatario" className="bg-[#18222f]">
                  {t('properties.add_modal.option_tenant', 'Tenant')}
                </option>
                <option value="Propietario" className="bg-[#18222f]">
                  {t('properties.add_modal.option_owner', 'Owner')}
                </option>
              </select>
              <ChevronDown className="absolute right-4 h-4 w-4 text-gray-500 pointer-events-none" />
            </div>
            {errors.residentType && <p className="text-[10px] text-red-500 pl-1">{errors.residentType.message}</p>}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="flex-1 bg-transparent border border-slate-700 text-gray-400 font-bold py-3 px-4 rounded-xl text-xs hover:text-white disabled:opacity-50"
            >
              {t('properties.add_modal.btn_cancel', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs shadow-md disabled:opacity-50 flex items-center justify-center"
            >
              {isSubmitting ? 'Saving...' : t('properties.add_modal.btn_submit', 'Add Resident')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};