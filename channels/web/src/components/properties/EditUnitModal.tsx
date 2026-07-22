// src/components/properties/EditUnitModal.tsx
import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Home, ArrowUpDown, X, Loader2 } from 'lucide-react';
import { addUnitSchema } from './unitsSchema';
import type { AddUnitFormValues } from './unitsSchema';
import { useI18nStore } from '../../store/i18nStore';
import { residentialUnitService } from '../../services/residentialUnit.service';
import type { ResidentialUnit } from '../../types/residentialUnit';

interface EditUnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedUnit: ResidentialUnit) => void;
  unit: ResidentialUnit | null;
}

export const EditUnitModal = ({ isOpen, onClose, onSave, unit }: EditUnitModalProps) => {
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
  });

  // Cargar datos de la unidad seleccionada en los campos del formulario
  useEffect(() => {
    if (unit) {
      reset({
        blockStreet: unit.blockStreet,
        houseNumber: unit.houseNumber,
        areaCoefficient: unit.areaCoefficient,
        isHabitated: unit.isHabitated,
      });
    }
  }, [unit, reset]);

  if (!isOpen || !unit) return null;

  const processSubmit = async (data: AddUnitFormValues) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      // Petición PATCH http://localhost:3000/residents/units/:id
      const updatedUnit = await residentialUnitService.updateUnit(unit.id, data);
      onSave(updatedUnit);
      onClose();
    } catch (error: any) {
      const serverMessage = error.response?.data?.message || 'Error al actualizar la unidad residencial';
      setApiError(serverMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="w-full max-w-md bg-[#18222f] rounded-2xl p-6 shadow-[0_0_40px_rgba(34,211,238,0.15)] border border-slate-800/80 space-y-6">
        
        {/* Encabezado */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white tracking-wide">
            {t('properties.edit_unit_modal.title', 'Edit Unit Details')}
          </h3>
          <button onClick={onClose} disabled={isSubmitting} className="p-1 hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400 hover:text-white" />
          </button>
        </div>

        {apiError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-xl">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(processSubmit)} className="space-y-4">
          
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
                className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500 transition-all disabled:opacity-50"
              />
            </div>
            {errors.blockStreet && <p className="text-[10px] text-red-500 pl-1">{errors.blockStreet.message}</p>}
          </div>

          {/* House Number & Level/Floor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500 transition-all disabled:opacity-50"
                />
              </div>
              {errors.houseNumber && <p className="text-[10px] text-red-500 pl-1">{errors.houseNumber.message}</p>}
            </div>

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
              className="w-full bg-[#111827]/50 border border-slate-700 text-white text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-all disabled:opacity-50"
            />
            {errors.areaCoefficient && <p className="text-[10px] text-red-500 pl-1">{errors.areaCoefficient.message}</p>}
          </div>

          {/* Habitated Status */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-gray-300 block mb-2">
              {t('properties.add_unit_modal.label_habitated_status', 'Habitated Status')}
            </label>
            <Controller
              name="isHabitated"
              control={control}
              render={({ field: { value, onChange } }) => (
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onChange(!value)}
                    disabled={isSubmitting}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none mt-0.5 ${
                      value ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.7)]' : 'bg-slate-600'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out ${
                        value ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-200 font-medium">
                      {value 
                        ? t('properties.edit_unit_modal.status_habitated', 'Currently Habitated') 
                        : t('properties.edit_unit_modal.status_vacant', 'Currently Vacant')}
                    </span>
                  </div>
                </div>
              )}
            />
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-3 pt-4 justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="bg-slate-700/60 hover:bg-slate-700 text-gray-300 hover:text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-all active:scale-98 disabled:opacity-50"
            >
              {t('properties.edit_unit_modal.btn_cancel', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs shadow-md shadow-blue-600/10 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>{t('properties.edit_unit_modal.btn_save', 'Save Changes')}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};