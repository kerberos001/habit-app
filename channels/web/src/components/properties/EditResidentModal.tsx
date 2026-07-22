// src/components/properties/EditResidentModal.tsx
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown } from 'lucide-react';
import { addResidentSchema } from './schema';
import type { AddResidentFormValues } from './schema';
import type { Resident } from '../../types/resident';
import { useI18nStore } from '../../store/i18nStore'; // Importamos el store de i18n

interface EditResidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (values: AddResidentFormValues) => void;
  resident: Resident | null;
}

export const EditResidentModal = ({ isOpen, onClose, onSave, resident }: EditResidentModalProps) => {
  const t = useI18nStore((state) => state.t); // Obtenemos la función de traducción

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddResidentFormValues>({
    resolver: zodResolver(addResidentSchema),
  });

  useEffect(() => {
    if (resident) {
      reset({
        firstName: resident.firstName,
        lastName: resident.lastName,
        documentId: resident.documentId,
        phone: resident.phone,
        residentType: resident.residentType,
      });
    }
  }, [resident, reset]);

  if (!isOpen || !resident) return null;

  const onSubmit = (data: AddResidentFormValues) => {
    onSave(data);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-[#18222f] rounded-2xl p-6 shadow-[0_0_40px_rgba(34,211,238,0.15)] border border-slate-800/80 space-y-6">
        
        <div>
          <h3 className="text-lg font-bold text-white tracking-wide">
            {t('properties.edit_modal.title', 'Edit Resident Info')}
          </h3>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Fila 1: First Name & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.edit_modal.label_first_name', 'First Name')}
              </label>
              <input
                {...register('firstName')}
                type="text"
                placeholder={t('properties.edit_modal.placeholder_first_name', 'First Name')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white placeholder-gray-600 text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
              />
              {errors.firstName && <p className="text-[10px] text-red-500 pl-1">{errors.firstName.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.edit_modal.label_last_name', 'Last Name')}
              </label>
              <input
                {...register('lastName')}
                type="text"
                placeholder={t('properties.edit_modal.placeholder_last_name', 'Last Name')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white placeholder-gray-600 text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
              />
              {errors.lastName && <p className="text-[10px] text-red-500 pl-1">{errors.lastName.message}</p>}
            </div>
          </div>

          {/* Fila 2: Document ID & Phone Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.edit_modal.label_document_id', 'Document ID')}
              </label>
              <input
                {...register('documentId')}
                type="text"
                placeholder={t('properties.edit_modal.placeholder_document_id', 'Document ID')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white placeholder-gray-600 text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
              />
              {errors.documentId && <p className="text-[10px] text-red-500 pl-1">{errors.documentId.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300">
                {t('properties.edit_modal.label_phone', 'Phone Number')}
              </label>
              <input
                {...register('phone')}
                type="text"
                placeholder={t('properties.edit_modal.placeholder_phone', 'Phone')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white placeholder-gray-600 text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
              />
              {errors.phone && <p className="text-[10px] text-red-500 pl-1">{errors.phone.message}</p>}
            </div>
          </div>

          {/* Fila 3: Resident Type */}
          <div className="space-y-1.5 relative">
            <label className="text-xs font-semibold text-gray-300">
              {t('properties.edit_modal.label_resident_type', 'Resident Type')}
            </label>
            <div className="relative flex items-center">
              <select
                {...register('residentType')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 appearance-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all cursor-pointer"
              >
                <option value="Arrendatario">
                  {t('properties.edit_modal.option_tenant', 'Tenant')}
                </option>
                <option value="Propietario">
                  {t('properties.edit_modal.option_owner', 'Owner')}
                </option>
              </select>
              <ChevronDown className="absolute right-4 h-4 w-4 text-gray-500 pointer-events-none" />
            </div>
            {errors.residentType && <p className="text-[10px] text-red-500 pl-1">{errors.residentType.message}</p>}
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-transparent border border-slate-700 hover:bg-slate-800 text-gray-400 hover:text-white font-bold py-3 px-4 rounded-xl text-xs transition-all"
            >
              {t('properties.edit_modal.btn_cancel', 'Cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs shadow-md shadow-blue-600/10 transition-all"
            >
              {t('properties.edit_modal.btn_save', 'Save Changes')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};