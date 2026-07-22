// src/components/properties/AddUnitModal.tsx
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Home, Plus, Loader2 } from 'lucide-react';
import { addUnitSchema } from './unitsSchema';
import type { AddUnitFormValues } from './unitsSchema';
import { useI18nStore } from '../../store/i18nStore';
import { residentialUnitService } from '../../services/residentialUnit.service';
import type { ResidentialUnit } from '../../types/residentialUnit';

interface AddUnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newUnit: ResidentialUnit) => void;
}

export const AddUnitModal = ({ isOpen, onClose, onSave }: AddUnitModalProps) => {
  const t = useI18nStore((state) => state.t);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<AddUnitFormValues>({
    resolver: zodResolver(addUnitSchema),
    defaultValues: {
      blockStreet: '',
      houseNumber: '',
      areaCoefficient: 0.0185,
      isHabitated: false,
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data: AddUnitFormValues) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      // Petición POST http://localhost:3000/residents/units
      const createdUnit = await residentialUnitService.createUnit(data);
      onSave(createdUnit);
      reset();
      onClose();
    } catch (error: any) {
      const serverMessage = error.response?.data?.message || 'Error al crear la unidad residencial';
      setApiError(serverMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-md bg-[#18222f] rounded-2xl p-6 shadow-[0_0_40px_rgba(34,211,238,0.15)] border border-slate-800/80 space-y-6">
        
        <div>
          <h3 className="text-lg font-bold text-white tracking-wide">
            {t('properties.add_unit_modal.title', 'Add New Residential Unit')}
          </h3>
        </div>

        {apiError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-xl">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Block / Street Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300">
              {t('properties.add_unit_modal.label_block_street', 'Block/Street Name')}
            </label>
            <div className="relative flex items-center">
              <MapPin className="absolute left-3.5 h-4 w-4 text-gray-500 pointer-events-none" />
              <input
                {...register('blockStreet')}
                type="text"
                disabled={isSubmitting}
                placeholder={t('properties.add_unit_modal.placeholder_block_street', 'e.g., Calle Los Almendros')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white placeholder-gray-600 text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500 transition-all disabled:opacity-50"
              />
            </div>
            {errors.blockStreet && <p className="text-[10px] text-red-500 pl-1">{errors.blockStreet.message}</p>}
          </div>

          {/* House / Unit Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300">
              {t('properties.add_unit_modal.label_house_number', 'House/Unit Number')}
            </label>
            <div className="relative flex items-center">
              <Home className="absolute left-3.5 h-4 w-4 text-gray-500 pointer-events-none" />
              <input
                {...register('houseNumber')}
                type="text"
                disabled={isSubmitting}
                placeholder={t('properties.add_unit_modal.placeholder_house_number', 'e.g., Casa 45-B')}
                className="w-full bg-[#111827]/50 border border-slate-700 text-white placeholder-gray-600 text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500 transition-all disabled:opacity-50"
              />
            </div>
            {errors.houseNumber && <p className="text-[10px] text-red-500 pl-1">{errors.houseNumber.message}</p>}
          </div>

          {/* Area Coefficient */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-300">
              {t('properties.add_unit_modal.label_area_coefficient', 'Area Coefficient')}
            </label>
            <input
              {...register('areaCoefficient', { valueAsNumber: true })}
              type="number"
              step="0.0001"
              disabled={isSubmitting}
              placeholder="e.g., 0.0185"
              className="w-full bg-[#111827]/50 border border-slate-700 text-white placeholder-gray-600 text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-all disabled:opacity-50"
            />
            {errors.areaCoefficient && <p className="text-[10px] text-red-500 pl-1">{errors.areaCoefficient.message}</p>}
          </div>

          {/* Habitated Status */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-gray-300 block">
              {t('properties.add_unit_modal.label_habitated_status', 'Habitated Status')}
            </label>
            <Controller
              name="isHabitated"
              control={control}
              render={({ field: { value, onChange } }) => (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onChange(!value)}
                    disabled={isSubmitting}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      value ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.7)]' : 'bg-slate-600'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out ${
                        value ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className="text-xs text-gray-400 font-medium">
                    {t('properties.add_unit_modal.toggle_label', 'Set as Habitated')}
                  </span>
                </div>
              )}
            />
          </div>

          {/* Acciones */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="flex-1 bg-slate-700/60 hover:bg-slate-700 text-gray-300 hover:text-white font-bold py-3 px-4 rounded-xl text-xs transition-all active:scale-98 disabled:opacity-50"
            >
              {t('properties.add_unit_modal.btn_cancel', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs shadow-md shadow-blue-600/10 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>{t('properties.add_unit_modal.btn_submit', 'Add Unit')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};