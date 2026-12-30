'use client';

import { useState, useEffect, useCallback } from 'react';
import { toggleStatusAction } from '@/actions/propiedades-actions';
import { EstadoPropiedadEnum } from '@/prisma/generated/enums';
import { useAlertModal } from '@/components/hooks/use-alert-modal';
import { useConfirmModal } from '@/components/hooks/use-confirm-modal';

export interface ZonaNodo {
  id: number;
  nombre: string;
  padreId?: number | null;
  padre?: ZonaNodo | null;
}

export interface PropiedadAdmin {
  id: number;
  codigo: string;
  titulo: string;
  slug: string;
  precio: number;
  moneda: string;
  status: EstadoPropiedadEnum;
  isPublished: boolean;
  isUnlisted: boolean;
  isDestacada: boolean;
  videoUrl?: string | null;
  pdfUrl?: string | null;
  origen?: string | null;
  propietarioId?: number | null;
  colegaId?: number | null;
  propietario?: { id: number; nombre: string; apellido?: string | null } | null;
  colega?: { id: number; inmobiliaria: string; nombre: string } | null;
  updatedAt: string;
  deletedAt?: string | null;
  zonaId?: number | null;
  zona: ZonaNodo;
  tipoInmueble: { nombre: string; padre?: { slug: string } };
  imagenes: { url: string }[];
  direccionPersonalizada?: string | null;
  categoria: string;
  parqueIndustrial?: { id: number; nombre: string } | null;
}

export type SourceFilter = 'all' | 'ms_propia' | 'colega';
export type MissingMediaFilter = 'all' | 'no_images' | 'no_video' | 'no_pdf';

export function useDashboard() {
  const [propiedades, setPropiedades] = useState<PropiedadAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Paginación
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Filtros
  const [activeTab, setActiveTab] = useState<'activas' | 'papelera'>('activas');
  const [currentSourceFilter, setCurrentSourceFilter] = useState<SourceFilter>('ms_propia');
  const [mercadoFilter, setMercadoFilter] = useState<string>('industrial');
  const [missingMedia, setMissingMedia] = useState<MissingMediaFilter>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt_desc');

  // Modales
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [duplicateTarget, setDuplicateTarget] = useState<{
    id: number;
    titulo: string;
  } | null>(null);

  const { alertState, showAlert, closeAlert } = useAlertModal();
  const { confirmState, showConfirm, closeConfirm, handleConfirm } = useConfirmModal();

  // Handlers que resetean búsqueda y página sin usar useEffect
  const handleTabChange = (tab: 'activas' | 'papelera') => {
    setActiveTab(tab);
    setSearch('');
    setDebouncedSearch('');
    setPage(1);
  };

  const handleSourceFilterChange = (source: SourceFilter) => {
    setCurrentSourceFilter(source);
    setSearch('');
    setDebouncedSearch('');
    setPage(1);
  };

  // Debounce para búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchPropiedades = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        tab: activeTab,
        page: page.toString(),
        limit: '25',
        source: currentSourceFilter,
        search: debouncedSearch,
        mercado: mercadoFilter,
        missingMedia,
        sortBy,
      });

      const res = await fetch(`/api/properties?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPropiedades(data.propiedades || []);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);
      }
    } catch (err) {
      console.error('Error cargando propiedades:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, currentSourceFilter, mercadoFilter, debouncedSearch, missingMedia, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPropiedades();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchPropiedades]);

  const togglePublishStatus = async (id: number, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/properties/${id}/toggle-published`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !currentStatus }),
      });
      const data = await res.json();

      if (res.ok) {
        setPropiedades((prev) =>
          prev.map((p) => (p.id === id ? { ...p, isPublished: !currentStatus } : p))
        );
      } else {
        showAlert(data.error || 'No se pudo cambiar el estado de la propiedad.', {
          title: 'Propiedad Incompleta',
          type: 'error',
        });
      }
    } catch {
      showAlert('Error de conexión al intentar actualizar el estado.', {
        title: 'Error de Red',
        type: 'error',
      });
    }
  };

  const handleStatusChange = async (id: number, newStatus: EstadoPropiedadEnum) => {
    try {
      setPropiedades((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
      );
      const res = await toggleStatusAction(id, newStatus);
      if (!res.success) {
        showAlert('Error al actualizar el estado en la BBDD', { type: 'error' });
        void fetchPropiedades();
      }
    } catch {
      void fetchPropiedades();
    }
  };

  const toggleUnlistedStatus = async (id: number, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/properties/${id}/toggle-unlisted`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isUnlisted: !currentStatus }),
      });
      if (res.ok) {
        setPropiedades((prev) =>
          prev.map((p) => (p.id === id ? { ...p, isUnlisted: !currentStatus } : p))
        );
      }
    } catch {
      showAlert('Error al cambiar la privacidad.', { type: 'error' });
    }
  };

  const copyToClipboard = async (e: React.MouseEvent, prop: PropiedadAdmin) => {
    e.preventDefault();
    e.stopPropagation();
    if (!prop.isPublished) return;

    try {
      await navigator.clipboard.writeText(`${window.location.origin}/propiedades/${prop.slug}`);
      setCopiedId(prop.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Error al copiar el enlace:', err);
    }
  };

  const handleSoftDelete = (id: number) => {
    showConfirm({
      title: '🗑️ Mover a la papelera',
      message: '¿Está seguro de que desea mover esta propiedad a la papelera de reciclaje?',
      confirmText: 'Mover a papelera',
      cancelText: 'Cancelar',
      type: 'warning',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
          if (res.ok) {
            setPropiedades((prev) => prev.filter((p) => p.id !== id));
          } else {
            showAlert('Error al mover a la papelera.', { type: 'error' });
          }
        } catch {
          showAlert('Error de conexión al mover a la papelera.', { type: 'error' });
        }
      },
    });
  };

  const handleRestore = async (id: number) => {
    try {
      const res = await fetch(`/api/properties/${id}`, { method: 'PATCH' });
      if (res.ok) {
        setPropiedades((prev) => prev.filter((p) => p.id !== id));
        showAlert('Propiedad restaurada exitosamente.', { type: 'success' });
      }
    } catch {
      showAlert('Error al restaurar la propiedad.', { type: 'error' });
    }
  };

  const handleDeleteProperty = (id: number, titulo: string) => {
    showConfirm({
      title: '¿Eliminar definitivamente?',
      message: `Vas a eliminar "${titulo}". Esta acción NO se podrá deshacer y quitará la propiedad del sitio web.`,
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger',
      onConfirm: async () => {
        const res = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
        if (res.ok) {
          setPropiedades((prev) => prev.filter((p) => p.id !== id));
        } else {
          showAlert('Error al borrar la propiedad', { type: 'error' });
        }
      },
    });
  };

  const handleDuplicate = (id: number) => {
    const prop = propiedades.find((p) => p.id === id);
    if (!prop) return;
    setDuplicateTarget({ id: prop.id, titulo: prop.titulo });
  };

  const handleDuplicateSuccess = () => {
    setDuplicateTarget(null);
    void fetchPropiedades();
    showAlert('Propiedad duplicada como borrador.', { type: 'success' });
  };

  return {
    propiedades,
    loading,
    copiedId,
    page,
    setPage,
    totalPages,
    total,
    activeTab,
    handleTabChange,
    currentSourceFilter,
    handleSourceFilterChange,
    mercadoFilter,
    setMercadoFilter,
    missingMedia,
    setMissingMedia,
    search,
    setSearch,
    sortBy,
    setSortBy,
    isExcelModalOpen,
    setIsExcelModalOpen,
    duplicateTarget,
    setDuplicateTarget,
    alertState,
    closeAlert,
    confirmState,
    closeConfirm,
    handleConfirm,
    togglePublishStatus,
    handleStatusChange,
    toggleUnlistedStatus,
    copyToClipboard,
    handleSoftDelete,
    handleRestore,
    handleDeleteProperty,
    handleDuplicate,
    handleDuplicateSuccess,
  };
}