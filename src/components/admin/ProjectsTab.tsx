import { useState } from 'react';
import { Check, Copy, Layers, Pencil, Plus, Trash2, X } from 'lucide-react';
import { AVAILABLE_ICONS } from '../../data/defaults';
import type { BulkDraftRow, Category, ProjectItem, SiteConfig } from '../../types/menu';
import {
  buildProjectsFromBulkRows,
  parseFeaturesText,
  sanitizePriceInput,
  sanitizeSafeUrl,
  slugifyId,
} from '../../utils/menuLogic';
import { DynamicIcon } from '../IconLibrary';

interface ProjectsTabProps {
  categories: Category[];
  projects: ProjectItem[];
  config: SiteConfig;
  onChangeProjects: (next: ProjectItem[]) => void;
}

const DEFAULT_FEATURES_TEXT =
  'Panel Administrador\nTasa BCV automática\nEditable a su gusto';

function createEmptyBulkRow(categoryId: string): BulkDraftRow {
  return {
    tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    categoryId,
    title: '',
    price: '25',
    demoUrl: '',
    icon: 'globe',
    previewImageUrl: '',
    description: '',
    featuresText: DEFAULT_FEATURES_TEXT,
  };
}

export function ProjectsTab({
  categories,
  projects,
  config,
  onChangeProjects,
}: ProjectsTabProps) {
  const [filterCatId, setFilterCatId] = useState<string>('all');
  const [showBulkMode, setShowBulkMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bulkRows, setBulkRows] = useState<BulkDraftRow[]>(() => [
    createEmptyBulkRow(categories[0]?.id || 'ecommerce'),
  ]);
  const [bulkError, setBulkError] = useState('');
  const [bulkSuccess, setBulkSuccess] = useState('');
  const [newFeatureInput, setNewFeatureInput] = useState('');

  const inputStyle = {
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderColor: config.borderColor,
    color: config.textPrimaryColor,
  };

  const filteredProjects =
    filterCatId === 'all'
      ? projects
      : projects.filter((p) => p.categoryId === filterCatId);

  const editingProject = editingId
    ? projects.find((p) => p.id === editingId) ?? null
    : null;

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onChangeProjects(projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleDeleteProject = (id: string) => {
    onChangeProjects(projects.filter((p) => p.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleDuplicateProject = (proj: ProjectItem) => {
    const clone: ProjectItem = {
      ...proj,
      id: slugifyId(`${proj.title}-copia`, 'site'),
      title: `${proj.title} (Copia)`.slice(0, 80),
      order: projects.filter((p) => p.categoryId === proj.categoryId).length,
    };
    onChangeProjects([...projects, clone]);
    setEditingId(clone.id);
  };

  const handleAddSingleQuick = () => {
    const defaultCat =
      filterCatId !== 'all' ? filterCatId : categories[0]?.id || 'ecommerce';
    const nextItem: ProjectItem = {
      id: slugifyId('nuevo-sitio', 'site'),
      categoryId: defaultCat,
      title: 'NUEVO SITIO WEB',
      description: 'Descripción breve del proyecto y sus beneficios principales.',
      features: ['Panel Administrador', 'Tasa BCV automática', 'Editable a su gusto'],
      price: 25,
      demoUrl: '',
      icon: 'globe',
      previewImageUrl: '',
      order: projects.filter((p) => p.categoryId === defaultCat).length,
    };
    onChangeProjects([...projects, nextItem]);
    setEditingId(nextItem.id);
    setShowBulkMode(false);
  };

  const handleBulkSubmit = () => {
    setBulkError('');
    setBulkSuccess('');
    const result = buildProjectsFromBulkRows(
      bulkRows,
      projects,
      categories[0]?.id || 'ecommerce'
    );
    if (result.errors.length > 0) {
      setBulkError(result.errors.join(' '));
      return;
    }
    if (result.created.length === 0) {
      setBulkError('Agrega al menos un enlace con título.');
      return;
    }
    onChangeProjects([...projects, ...result.created]);
    setBulkSuccess(
      `Se agregaron ${result.created.length} ${result.created.length === 1 ? 'sitio' : 'sitios'}. Recuerda presionar "Guardar cambios".`
    );
    setBulkRows([createEmptyBulkRow(categories[0]?.id || 'ecommerce')]);
  };

  return (
    <div className="space-y-4">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddSingleQuick}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-transform active:scale-[0.98]"
            style={{ backgroundColor: config.accentColor, color: config.accentTextColor }}
          >
            <Plus className="w-4 h-4" />
            Nuevo sitio
          </button>

          <button
            type="button"
            onClick={() => {
              setShowBulkMode((v) => !v);
              setBulkError('');
              setBulkSuccess('');
            }}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold transition-colors"
            style={{
              borderColor: showBulkMode ? config.accentColor : config.borderColor,
              color: showBulkMode ? config.accentColor : config.textPrimaryColor,
              backgroundColor: showBulkMode ? `${config.accentColor}12` : 'transparent',
            }}
          >
            <Layers className="w-4 h-4" />
            {showBulkMode ? 'Cerrar carga múltiple' : 'Agregar varios links'}
          </button>
        </div>

        <select
          value={filterCatId}
          onChange={(e) => setFilterCatId(e.target.value)}
          aria-label="Filtrar sitios por categoría"
          className="rounded-xl border pl-3 pr-7 py-2 text-xs font-medium focus:outline-none"
          style={inputStyle}
        >
          <option value="all" className="bg-[#14171d] text-white">
            Todas las categorías ({projects.length})
          </option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id} className="bg-[#14171d] text-white">
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Bulk add section */}
      {showBulkMode && (
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{ borderColor: `${config.accentColor}55`, backgroundColor: 'rgba(0,0,0,0.25)' }}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold" style={{ color: config.textPrimaryColor }}>
                Agregar uno o varios links a la vez
              </h3>
              <p className="text-xs mt-0.5" style={{ color: config.textSecondaryColor }}>
                Puedes elegir la misma o distinta categoría para cada fila. Cada sitio aparecerá con sus botones y lista verde.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setBulkRows((prev) => [
                  ...prev,
                  createEmptyBulkRow(prev[prev.length - 1]?.categoryId || categories[0]?.id || 'ecommerce'),
                ])
              }
              className="shrink-0 inline-flex items-center gap-1 min-h-[34px] px-3 rounded-lg border text-xs font-semibold"
              style={{ borderColor: config.borderColor, color: config.accentColor }}
            >
              <Plus className="w-3.5 h-3.5" />
              Otra fila
            </button>
          </div>

          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {bulkRows.map((row, idx) => (
              <div
                key={row.tempId}
                className="rounded-xl border p-3 space-y-2.5"
                style={{ borderColor: config.borderColor, backgroundColor: 'rgba(255,255,255,0.02)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: config.accentColor }}>
                    Enlace #{idx + 1}
                  </span>
                  {bulkRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setBulkRows((prev) => prev.filter((r) => r.tempId !== row.tempId))}
                      aria-label={`Quitar fila ${idx + 1}`}
                      className="text-xs text-rose-400 hover:underline inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Quitar
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={row.title}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) => (r.tempId === row.tempId ? { ...r, title: e.target.value } : r))
                      )
                    }
                    placeholder="Título del sitio *"
                    className="sm:col-span-2 rounded-lg border px-2.5 py-2 text-xs focus:outline-none"
                    style={inputStyle}
                  />
                  <select
                    value={row.categoryId}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) => (r.tempId === row.tempId ? { ...r, categoryId: e.target.value } : r))
                      )
                    }
                    className="rounded-lg border px-2.5 py-2 text-xs focus:outline-none"
                    style={inputStyle}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-[#14171d] text-white">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={row.price}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) => (r.tempId === row.tempId ? { ...r, price: e.target.value } : r))
                      )
                    }
                    placeholder="Precio $"
                    className="rounded-lg border px-2.5 py-2 text-xs tabular-nums focus:outline-none"
                    style={inputStyle}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="url"
                    value={row.demoUrl}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) => (r.tempId === row.tempId ? { ...r, demoUrl: e.target.value } : r))
                      )
                    }
                    placeholder="URL de demo (https://...)"
                    className="rounded-lg border px-2.5 py-2 text-xs focus:outline-none"
                    style={inputStyle}
                  />
                  <input
                    type="url"
                    value={row.previewImageUrl}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) =>
                          r.tempId === row.tempId ? { ...r, previewImageUrl: e.target.value } : r
                        )
                      )
                    }
                    placeholder="URL imagen vista previa (opcional)"
                    className="rounded-lg border px-2.5 py-2 text-xs focus:outline-none"
                    style={inputStyle}
                  />
                  <select
                    value={row.icon}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) => (r.tempId === row.tempId ? { ...r, icon: e.target.value } : r))
                      )
                    }
                    className="rounded-lg border px-2.5 py-2 text-xs focus:outline-none"
                    style={inputStyle}
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic.key} value={ic.key} className="bg-[#14171d] text-white">
                        Icono: {ic.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <textarea
                    rows={2}
                    value={row.description}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) => (r.tempId === row.tempId ? { ...r, description: e.target.value } : r))
                      )
                    }
                    placeholder="Descripción corta..."
                    className="rounded-lg border px-2.5 py-2 text-xs focus:outline-none"
                    style={inputStyle}
                  />
                  <textarea
                    rows={2}
                    value={row.featuresText}
                    onChange={(e) =>
                      setBulkRows((prev) =>
                        prev.map((r) => (r.tempId === row.tempId ? { ...r, featuresText: e.target.value } : r))
                      )
                    }
                    placeholder="Una característica por línea (mín. 3 recomendadas)"
                    className="rounded-lg border px-2.5 py-2 text-xs focus:outline-none"
                    style={inputStyle}
                  />
                </div>
              </div>
            ))}
          </div>

          {bulkError && (
            <p className="text-xs font-medium text-rose-400" role="alert">
              {bulkError}
            </p>
          )}
          {bulkSuccess && (
            <p className="text-xs font-medium" style={{ color: config.whatsappColor }} role="status">
              {bulkSuccess}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleBulkSubmit}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl text-xs font-bold"
              style={{ backgroundColor: config.whatsappColor, color: config.whatsappTextColor }}
            >
              <Check className="w-4 h-4" />
              Agregar {bulkRows.length === 1 ? 'enlace' : `${bulkRows.length} enlaces`}
            </button>
          </div>
        </div>
      )}

      {/* Selected project detailed editor */}
      {editingProject && (
        <div
          className="rounded-xl border p-4 space-y-3.5"
          style={{ borderColor: config.accentColor, backgroundColor: 'rgba(0,0,0,0.24)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold" style={{ color: config.accentColor }}>
              Editando: {editingProject.title || 'Sin título'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              aria-label="Cerrar editor del sitio"
              className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg"
              style={{ color: config.textSecondaryColor }}
            >
              <X className="w-4 h-4" />
              Listo
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium mb-1" style={{ color: config.textSecondaryColor }}>
                Título del sitio
              </label>
              <input
                type="text"
                maxLength={80}
                value={editingProject.title}
                onChange={(e) => updateProject(editingProject.id, { title: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-xs font-semibold focus:outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium mb-1" style={{ color: config.textSecondaryColor }}>
                Categoría
              </label>
              <select
                value={editingProject.categoryId}
                onChange={(e) => updateProject(editingProject.id, { categoryId: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#14171d] text-white">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium mb-1" style={{ color: config.textSecondaryColor }}>
                Precio ($)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={editingProject.price}
                onChange={(e) =>
                  updateProject(editingProject.id, {
                    price: sanitizePriceInput(e.target.value),
                  })
                }
                className="w-full rounded-lg border px-3 py-2 text-xs tabular-nums focus:outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium mb-1" style={{ color: config.textSecondaryColor }}>
                Link de la página web (VER DEMO abre este enlace directo)
              </label>
              <input
                type="url"
                maxLength={400}
                value={editingProject.demoUrl}
                onChange={(e) => updateProject(editingProject.id, { demoUrl: e.target.value })}
                onBlur={(e) =>
                  updateProject(editingProject.id, { demoUrl: sanitizeSafeUrl(e.target.value) })
                }
                placeholder="https://tudemo.com"
                className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium mb-1" style={{ color: config.textSecondaryColor }}>
                Imagen de vista previa (opcional, reemplaza al icono)
              </label>
              <input
                type="url"
                maxLength={500}
                value={editingProject.previewImageUrl}
                onChange={(e) =>
                  updateProject(editingProject.id, { previewImageUrl: e.target.value })
                }
                onBlur={(e) =>
                  updateProject(editingProject.id, {
                    previewImageUrl: sanitizeSafeUrl(e.target.value),
                  })
                }
                placeholder="https://tusitio.com/captura.jpg"
                className="w-full rounded-lg border px-3 py-2 text-xs focus:outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-medium mb-1.5" style={{ color: config.textSecondaryColor }}>
              Icono personalizado (si no usas imagen de vista previa)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_ICONS.map((ic) => {
                const active = editingProject.icon === ic.key;
                return (
                  <button
                    key={ic.key}
                    type="button"
                    title={ic.label}
                    aria-label={`Icono ${ic.label}`}
                    onClick={() => updateProject(editingProject.id, { icon: ic.key })}
                    className="w-9 h-9 rounded-lg border flex items-center justify-center transition-colors"
                    style={{
                      borderColor: active ? config.accentColor : config.borderColor,
                      backgroundColor: active ? `${config.accentColor}22` : 'rgba(255,255,255,0.03)',
                      color: active ? config.accentColor : config.textSecondaryColor,
                    }}
                  >
                    <DynamicIcon name={ic.key} className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium mb-1" style={{ color: config.textSecondaryColor }}>
              Descripción breve
            </label>
            <textarea
              rows={2}
              maxLength={240}
              value={editingProject.description}
              onChange={(e) => updateProject(editingProject.id, { description: e.target.value })}
              className="w-full rounded-lg border px-3 py-2 text-xs leading-relaxed focus:outline-none"
              style={inputStyle}
            />
          </div>

          {/* Checklist features editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium" style={{ color: config.textSecondaryColor }}>
                Lista de verificación en verde ({editingProject.features.length}/10)
              </span>
              <span className="text-[11px]" style={{ color: config.whatsappColor }}>
                Recomendado: 3 o más
              </span>
            </div>

            <div className="space-y-1.5">
              {editingProject.features.map((feat, fIdx) => (
                <div key={`${editingProject.id}-edit-feat-${fIdx}`} className="flex items-center gap-2">
                  <Check
                    className="w-4 h-4 shrink-0"
                    style={{ color: config.whatsappColor }}
                    strokeWidth={2.8}
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={feat}
                    onChange={(e) => {
                      const nextFeats = [...editingProject.features];
                      nextFeats[fIdx] = e.target.value;
                      updateProject(editingProject.id, { features: nextFeats });
                    }}
                    aria-label={`Característica ${fIdx + 1}`}
                    className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    aria-label={`Eliminar característica ${feat}`}
                    onClick={() =>
                      updateProject(editingProject.id, {
                        features: editingProject.features.filter((_, i) => i !== fIdx),
                      })
                    }
                    className="w-7 h-7 rounded-lg border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {editingProject.features.length < 10 && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  maxLength={100}
                  value={newFeatureInput}
                  onChange={(e) => setNewFeatureInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const cleaned = parseFeaturesText(newFeatureInput)[0];
                      if (cleaned) {
                        updateProject(editingProject.id, {
                          features: [...editingProject.features, cleaned],
                        });
                        setNewFeatureInput('');
                      }
                    }
                  }}
                  placeholder="Agregar característica (Ej: Dominio y hosting listo)"
                  className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => {
                    const cleaned = parseFeaturesText(newFeatureInput)[0];
                    if (cleaned) {
                      updateProject(editingProject.id, {
                        features: [...editingProject.features, cleaned],
                      });
                      setNewFeatureInput('');
                    }
                  }}
                  className="inline-flex items-center gap-1 min-h-[32px] px-3 rounded-lg text-xs font-bold shrink-0"
                  style={{ backgroundColor: config.whatsappColor, color: config.whatsappTextColor }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Añadir
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Existing links list with inline price edit */}
      <div className="space-y-2">
        {filteredProjects.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-6 text-center text-xs"
            style={{ borderColor: config.borderColor, color: config.textSecondaryColor }}
          >
            No hay sitios en esta categoría todavía. Usa &ldquo;Nuevo sitio&rdquo; o &ldquo;Agregar varios links&rdquo;.
          </div>
        ) : (
          filteredProjects.map((proj) => {
            const catName =
              categories.find((c) => c.id === proj.categoryId)?.name || 'Sin categoría';
            const isEditing = editingId === proj.id;
            return (
              <div
                key={proj.id}
                className="rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center gap-3"
                style={{
                  borderColor: isEditing ? config.accentColor : config.borderColor,
                  backgroundColor: isEditing ? `${config.accentColor}0d` : 'rgba(255,255,255,0.02)',
                }}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border"
                    style={{
                      backgroundColor: `${config.accentColor}16`,
                      borderColor: `${config.accentColor}28`,
                      color: config.accentColor,
                    }}
                  >
                    {proj.previewImageUrl ? (
                      <img
                        src={proj.previewImageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <DynamicIcon name={proj.icon} className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs sm:text-sm font-semibold truncate"
                      style={{ color: config.textPrimaryColor }}
                    >
                      {proj.title}
                    </p>
                    <p className="text-[11px] truncate" style={{ color: config.textSecondaryColor }}>
                      {catName} · {proj.features.length} checks verdes
                    </p>
                  </div>
                </div>

                {/* Inline price + actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1 rounded-lg border px-2 py-1" style={inputStyle}>
                    <span className="text-xs font-semibold" style={{ color: config.whatsappColor }}>
                      $
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      aria-label={`Precio de ${proj.title}`}
                      value={proj.price}
                      onChange={(e) =>
                        updateProject(proj.id, { price: sanitizePriceInput(e.target.value) })
                      }
                      className="w-14 bg-transparent text-xs font-semibold tabular-nums focus:outline-none"
                      style={{ color: config.textPrimaryColor }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : proj.id)}
                    aria-label={`Editar ${proj.title}`}
                    className="w-8 h-8 rounded-lg border flex items-center justify-center"
                    style={{
                      borderColor: isEditing ? config.accentColor : config.borderColor,
                      color: isEditing ? config.accentColor : config.textPrimaryColor,
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDuplicateProject(proj)}
                    aria-label={`Duplicar ${proj.title}`}
                    className="w-8 h-8 rounded-lg border flex items-center justify-center"
                    style={{ borderColor: config.borderColor, color: config.textSecondaryColor }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteProject(proj.id)}
                    aria-label={`Eliminar ${proj.title}`}
                    className="w-8 h-8 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/15 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
