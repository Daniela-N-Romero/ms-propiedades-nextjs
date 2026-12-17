'use client';

import { useFormContext, Controller, useWatch } from 'react-hook-form';
import { PropertyFormValues } from '@/features/admin/form/schemas/property-schema';
import { getInputClass } from '../utils/form-utils';
import { ImageUploader } from './multimedia/image-uploader';
import { PdfUploader } from './multimedia/pdf-uploader';
import { MetaImageUploader } from './multimedia/meta-image-uploader';
import { useState } from 'react';

interface MultimediaSectionProps {
  propertyId: string;
}

export function MultimediaSection({ propertyId }: MultimediaSectionProps) {
  const { register, control, formState: { errors } } = useFormContext<PropertyFormValues>();
  const [isGalleryUploading, setIsGalleryUploading] = useState(false);
  // Suscripción en tiempo real a las imágenes subidas en la galería
  const imagenesGaleria = useWatch({
    control,
    name: 'imagenes',
  }) || [];

  return (
    <div id="multimedia" className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 space-y-3.5">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-orange-100 text-brand-orange font-bold text-sm">
          3
        </span>
        <h2 className="text-base font-bold text-slate-900">Galería de Fotos y Documentos</h2>
      </div>

      {/* GALERÍA SUPABASE */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
          Galería de Imágenes <span className="text-red-500">*</span>
        </label>
        <Controller
          name="imagenes"
          control={control}
          render={({ field }) => (
            <ImageUploader
              folderId={propertyId}
              imagenes={field.value || []}
              onChange={field.onChange}
              error={errors.imagenes?.message}
              onUploadingChange={setIsGalleryUploading}
            />
          )}
        />
        {errors.imagenes && (
          <span className="text-xs font-semibold text-red-500 mt-2 block">
            ❌ {errors.imagenes.message}
          </span>
        )}
      </div>

      <Controller
        name="imagenMetaUrl"
        control={control}
        render={({ field }) => (
          <MetaImageUploader
            folderId={propertyId}
            value={field.value}
            onChange={field.onChange}
            galleryImages={imagenesGaleria}
            isLoadingGallery={isGalleryUploading}
          />
        )}
      />

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          Video de YouTube (URL)
        </label>
        <input
          {...register('videoUrl')}
          placeholder="https://www.youtube.com/watch?v=..."
          className={getInputClass(!!errors.videoUrl)}
        />
      </div>

      {/* UPLOADER DE PDF */}
      <Controller
        name="pdfUrl"
        control={control}
        render={({ field }) => (
          <PdfUploader
            pdfUrl={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </div>

  );
}