'use client';

import Link from 'next/link';
import { formatPrecio } from '@/lib/utils-formatting';
import { useContactLinks } from '@/providers/config-provider';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { AlertModal } from '@/components/ui/alert-modal';
import {
  useDashboard,
  type PropiedadAdmin,
  type MissingMediaFilter,
} from '../hooks/use-dashboard';
import { ExportExcelModal } from './export-excel-modal';
import { StarButton } from './star-button';
import { PropertyActionsMenu } from './property-actions-menu';
import { DuplicatePropertyModal } from './duplicate-property-modal';

export function DashboardView() {
  const links = useContactLinks();
  const d = useDashboard();

  const getZonaJerarquia = (prop: PropiedadAdmin) => {
    const styles = `font-bold ${
      prop.zona?.padre?.padreId
        ? ''
        : 'bg-yellow-500 px-2 py-1 rounded-lg text-[10px] font-spartan uppercase tracking-wider'
    }`;
    return (
      <p className={styles}>
        {prop.zona?.padre?.padreId ? `📍 ${prop.zona.nombre}` : '⚠️ INCOMPLETA'}
      </p>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* HEADER SUPERIOR */}
      <div className="bg-slate-900 text-white py-4 px-6 mb-6 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="text-xs font-spartan font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-colors"
            >
              ← Menú
            </Link>
            <h1 className="text-lg font-spartan font-bold">Dashboard de Propiedades</h1>
          </div>
          <button
            onClick={() => d.setIsExcelModalOpen(true)}
            className="ml-auto mr-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-spartan font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            📊 Exportar Excel
          </button>
          <Link
            href="/admin/crear"
            className="px-4 py-2 bg-brand-orange hover:bg-amber-600 text-brand-dark font-spartan font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm"
          >
            + Crear Nueva Propiedad
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* PESTAÑAS ACTIVAS VS PAPELERA & ORIGEN */}
        <div className="flex flex-col md:flex-row border-b border-slate-300 bg-white rounded-2xl p-2 shadow-sm justify-between items-center gap-2">
          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={() => d.handleTabChange('activas')}
              className={`flex-1 md:flex-none py-2.5 px-6 rounded-xl font-spartan font-bold text-xs uppercase tracking-wider transition-all ${
                d.activeTab === 'activas'
                  ? 'bg-brand-dark text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              🏢 Propiedades Activas
            </button>
            <button
              onClick={() => d.handleTabChange('papelera')}
              className={`flex-1 md:flex-none py-2.5 px-6 rounded-xl font-spartan font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                d.activeTab === 'papelera'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-red-50'
              }`}
            >
              🗑️ Papelera de Reciclaje
            </button>
          </div>

          <div className="flex gap-1 bg-slate-200 p-1 rounded-xl w-full md:w-auto shadow-inner">
            <button
              onClick={() => d.handleSourceFilterChange('all')}
              className={`px-3 py-1.5 rounded-lg font-spartan font-bold text-[11px] uppercase tracking-wider transition-all ${
                d.currentSourceFilter === 'all' ? 'bg-brand-dark text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => d.handleSourceFilterChange('ms_propia')}
              className={`px-3 py-1.5 rounded-lg font-spartan font-bold text-[11px] uppercase tracking-wider transition-all ${
                d.currentSourceFilter === 'ms_propia'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              🏢 Cartera Propia
            </button>
            <button
              onClick={() => d.handleSourceFilterChange('colega')}
              className={`px-3 py-1.5 rounded-lg font-spartan font-bold text-[11px] uppercase tracking-wider transition-all ${
                d.currentSourceFilter === 'colega'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              🤝 De Colegas
            </button>
          </div>
        </div>

        {/* BARRA DE FILTROS */}
        <div className="bg-slate-300 p-4 rounded-2xl border border-slate-300 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-brand-dark">
          <div>
            <label className="block text-[10px] font-bold font-spartan uppercase mb-1">
              Buscar por Nombre / Código / Zona:
            </label>
            <input
              type="search"
              value={d.search}
              onChange={(e) => d.setSearch(e.target.value)}
              placeholder="Escriba para filtrar..."
              className="w-full px-3 py-2 border border-slate-400 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none focus:border-brand-dark placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold font-spartan uppercase mb-1">
              Mercado:
            </label>
            <select
              value={d.mercadoFilter}
              onChange={(e) => {
                d.setMercadoFilter(e.target.value);
                d.setPage(1);
              }}
              className="w-full px-3 py-2 border border-slate-400 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none focus:border-brand-dark"
            >
              <option value="">Todos los mercados</option>
              <option value="industrial">🏭 Industrial</option>
              <option value="comercial">🏢 Comercial</option>
              <option value="residencial">🏡 Residencial</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold font-spartan uppercase mb-1">
              Faltantes / Calidad:
            </label>
            <select
              value={d.missingMedia}
              onChange={(e) => d.setMissingMedia(e.target.value as MissingMediaFilter)}
              className="w-full px-3 py-2 border border-slate-400 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none focus:border-brand-dark"
            >
              <option value="all">Todas las propiedades</option>
              <option value="no_images">⚠️ Sin Fotos</option>
              <option value="no_video">🎥 Sin Video</option>
              <option value="no_pdf">📄 Sin PDF</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold font-spartan uppercase mb-1">
              Ordenar por:
            </label>
            <select
              value={d.sortBy}
              onChange={(e) => d.setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-slate-400 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none focus:border-brand-dark"
            >
              <option value="updatedAt_desc">Última modificación (Recientes)</option>
              <option value="updatedAt_asc">Última modificación (Antiguos)</option>
            </select>
          </div>
        </div>

        {/* TABLA DE PROPIEDADES */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {d.loading ? (
            <div className="p-12 text-center text-slate-400 text-xs font-semibold animate-pulse">
              📍 Cargando listado de propiedades...
            </div>
          ) : d.propiedades.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs font-semibold">
              {d.activeTab === 'papelera'
                ? 'La papelera de reciclaje está vacía.'
                : 'No se encontraron propiedades registradas.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-200 border-b border-slate-200 text-[12px] font-spartan font-bold uppercase text-brand-dark">
                    <th className="p-3">Portada</th>
                    <th className="p-3">Título / Ref</th>
                    <th className="p-3">Ubicación</th>
                    <th className="p-3">Precio</th>
                    <th className="p-3">Tipo</th>
                    {d.activeTab === 'activas' && <th className="p-3 text-center">Destacada</th>}
                    <th className="p-3 text-center">Video</th>
                    <th className="p-3 text-center">PDF</th>
                    <th className="p-3 text-center">Estado</th>
                    <th className="p-3 text-center">Visibilidad</th>
                    <th className="p-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {d.propiedades.map((prop) => (
                    <tr key={prop.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 w-16">
                        <img
                          src={prop.imagenes?.[0]?.url || '/images/placeholder.jpg'}
                          alt=""
                          className="w-12 h-12 object-cover rounded-lg bg-slate-100 border border-slate-200"
                        />
                      </td>
                      <td className="p-3 font-semibold max-w-2xs">
                        {prop.isPublished ? (
                          <Link
                            href={`/propiedades/${prop.slug}`}
                            target="_blank"
                            className="text-blue-700 hover:text-amber-600 font-bold flex items-center gap-1 leading-tight"
                          >
                            {prop.titulo}
                            <span className="font-extrabold text-[18px]">👆</span>
                          </Link>
                        ) : (
                          <span className="text-slate-700 font-extrabold leading-tight block">
                            {prop.titulo}
                          </span>
                        )}
                        <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                          REF: {prop.codigo}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-800">
                        {getZonaJerarquia(prop)}
                        {prop.parqueIndustrial && (
                          <span className="text-[9px] px-1 rounded bg-slate-300/60">
                            {prop.parqueIndustrial.nombre}
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-extrabold text-slate-900">
                        {formatPrecio(prop.precio, prop.moneda)}
                      </td>
                      <td className="p-3 font-semibold text-slate-600">
                        <p className="capitalize">{prop.tipoInmueble?.nombre}</p>
                        <span
                          className={`text-[10px] uppercase text-slate-800 p-1 rounded-lg ${
                            prop.categoria === 'venta' ? 'bg-cyan-300/50' : 'bg-brand-orange/50'
                          }`}
                        >
                          {prop.categoria}
                        </span>
                      </td>
                      {d.activeTab === 'activas' && (
                        <td className="px-4 py-3 text-center">
                          <StarButton propiedadId={prop.id} initialIsFeatured={prop.isDestacada} />
                        </td>
                      )}
                      <td className="p-3 text-center">
                        {prop.videoUrl && prop.videoUrl !== links.videoIndustrialDefault ? '✔️' : '❌'}
                      </td>
                      <td className="p-3 text-center">{prop.pdfUrl ? '✔️' : '❌'}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => d.togglePublishStatus(prop.id, prop.isPublished)}
                          disabled={d.activeTab === 'papelera'}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold font-spartan uppercase tracking-wider text-white transition-all disabled:opacity-50 ${
                            prop.isPublished
                              ? 'bg-emerald-500 hover:bg-emerald-600'
                              : 'bg-amber-500 hover:bg-amber-600'
                          }`}
                        >
                          {prop.isPublished ? 'Publicada' : 'Borrador'}
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => d.toggleUnlistedStatus(prop.id, Boolean(prop.isUnlisted))}
                          disabled={d.activeTab === 'papelera'}
                          className={`p-1.5 rounded-lg text-base transition-all border ${
                            prop.isUnlisted
                              ? 'bg-indigo-100 border-indigo-300 text-indigo-700'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                          }`}
                        >
                          {prop.isUnlisted ? '🔒' : '🌎'}
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <PropertyActionsMenu
                          prop={prop}
                          activeTab={d.activeTab}
                          copiedId={d.copiedId}
                          onCopyUrl={(e) => d.copyToClipboard(e, prop)}
                          onStatusChange={d.handleStatusChange}
                          onSoftDelete={d.handleSoftDelete}
                          onDuplicate={d.handleDuplicate}
                          onRestore={d.handleRestore}
                          onDeletePermanent={d.handleDeleteProperty}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINACIÓN */}
          {d.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 bg-slate-50 border-t border-slate-200">
              <span className="text-xs font-spartan font-bold text-slate-600">
                Mostrando página {d.page} de {d.totalPages} ({d.total} propiedades en total)
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => d.setPage((p) => Math.max(1, p - 1))}
                  disabled={d.page === 1}
                  className="px-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-spartan font-bold text-brand-dark uppercase tracking-wider hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ← Anterior
                </button>
                <button
                  onClick={() => d.setPage((p) => Math.min(d.totalPages, p + 1))}
                  disabled={d.page >= d.totalPages}
                  className="px-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-spartan font-bold text-brand-dark uppercase tracking-wider hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Siguiente →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ExportExcelModal
        isOpen={d.isExcelModalOpen}
        onClose={() => d.setIsExcelModalOpen(false)}
        activeTab={d.activeTab}
        mercados={[]}
      />
      <AlertModal
        isOpen={d.alertState.isOpen}
        onClose={d.closeAlert}
        title={d.alertState.title}
        message={d.alertState.message}
        type={d.alertState.type}
      />
      <ConfirmModal
        isOpen={d.confirmState.isOpen}
        onClose={d.closeConfirm}
        onConfirm={d.handleConfirm}
        title={d.confirmState.title}
        message={d.confirmState.message}
        confirmText={d.confirmState.confirmText}
        cancelText={d.confirmState.cancelText}
        type={d.confirmState.type}
        isLoading={d.confirmState.isLoading}
      />
      <DuplicatePropertyModal
        prop={d.duplicateTarget}
        onClose={() => d.setDuplicateTarget(null)}
        onSuccess={d.handleDuplicateSuccess}
      />
    </div>
  );
}