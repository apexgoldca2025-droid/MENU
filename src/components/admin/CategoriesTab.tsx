import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { AVAILABLE_ICONS } from '../../data/defaults';
import type { Category, SiteConfig } from '../../types/menu';
import { slugifyId } from '../../utils/menuLogic';
import { DynamicIcon } from '../IconLibrary';

interface CategoriesTabProps {
  categories: Category[];
  projectCounts: Map<string, number>;
  config: SiteConfig;
  onChangeCategories: (next: Category[]) => void;
}

export function CategoriesTab({
  categories,
  projectCounts,
  config,
  onChangeCategories,
}: CategoriesTabProps) {
  const [newName, setNewName] = useState('');
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newIcon, setNewIcon] = useState('globe');
  const [error, setError] = useState('');

  const inputStyle = {
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderColor: config.borderColor,
    color: config.textPrimaryColor,
  };

  const handleAdd = () => {
    const cleanName = newName.trim();
    if (!cleanName) {
      setError('Escribe el nombre de la pestaña.');
      return;
    }
    const next: Category = {
      id: slugifyId(cleanName, 'cat'),
      name: cleanName.slice(0, 40),
      sectionTitle: (newSectionTitle.trim() || cleanName).toUpperCase().slice(0, 64),
      icon: newIcon,
      order: categories.length,
    };
    onChangeCategories([...categories, next]);
    setNewName('');
    setNewSectionTitle('');
    setNewIcon('globe');
    setError('');
  };

  const handleUpdate = (id: string, patch: Partial<Category>) => {
    onChangeCategories(
      categories.map((cat) => (cat.id === id ? { ...cat, ...patch } : cat))
    );
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= categories.length) return;
    const copy = [...categories];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChangeCategories(copy.map((c, idx) => ({ ...c, order: idx })));
  };

  const handleDelete = (id: string) => {
    if (categories.length <= 1) {
      setError('Debe existir al menos una pestaña en el menú.');
      return;
    }
    const remaining = categories.filter((c) => c.id !== id).map((c, idx) => ({ ...c, order: idx }));
    onChangeCategories(remaining);
    setError('');
  };

  return (
    <div className="space-y-5">
      {/* Add new category form */}
      <div
        className="rounded-xl border p-4 space-y-3"
        style={{ backgroundColor: 'rgba(0,0,0,0.2)', borderColor: config.borderColor }}
      >
        <h3 className="font-display text-sm font-semibold" style={{ color: config.textPrimaryColor }}>
          Agregar nueva pestaña / sección
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            maxLength={40}
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Nombre pestaña (Ej: Clínicas)"
            aria-label="Nombre de la nueva pestaña"
            className="rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2"
            style={inputStyle}
          />
          <input
            type="text"
            maxLength={64}
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            placeholder="Título sección (Ej: SALUD & CLÍNICAS)"
            aria-label="Título de la nueva sección"
            className="rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2"
            style={inputStyle}
          />
          <select
            value={newIcon}
            onChange={(e) => setNewIcon(e.target.value)}
            aria-label="Icono de la nueva pestaña"
            className="rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2"
            style={inputStyle}
          >
            {AVAILABLE_ICONS.map((ic) => (
              <option key={ic.key} value={ic.key} className="bg-[#14171d] text-white">
                {ic.label}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-400" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl text-xs font-bold transition-transform active:scale-[0.98]"
          style={{ backgroundColor: config.accentColor, color: config.accentTextColor }}
        >
          <Plus className="w-4 h-4" />
          Agregar pestaña
        </button>
      </div>

      {/* Existing categories list */}
      <div className="space-y-2.5">
        <h3 className="font-display text-sm font-semibold" style={{ color: config.textPrimaryColor }}>
          Pestañas activas ({categories.length})
        </h3>
        {categories.map((cat, idx) => {
          const count = projectCounts.get(cat.id) ?? 0;
          return (
            <div
              key={cat.id}
              className="rounded-xl border p-3 flex flex-col gap-2.5"
              style={{ borderColor: config.borderColor, backgroundColor: 'rgba(255,255,255,0.02)' }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${config.accentColor}18`, color: config.accentColor }}
                >
                  <DynamicIcon name={cat.icon} className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium tabular-nums" style={{ color: config.textSecondaryColor }}>
                    {count} {count === 1 ? 'sitio vinculado' : 'sitios vinculados'}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={`Subir categoría ${cat.name}`}
                    className="w-8 h-8 rounded-lg border flex items-center justify-center disabled:opacity-30"
                    style={{ borderColor: config.borderColor, color: config.textPrimaryColor }}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={`Bajar categoría ${cat.name}`}
                    className="w-8 h-8 rounded-lg border flex items-center justify-center disabled:opacity-30"
                    style={{ borderColor: config.borderColor, color: config.textPrimaryColor }}
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    aria-label={`Eliminar categoría ${cat.name}`}
                    className="w-8 h-8 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/15 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={cat.name}
                  onChange={(e) => handleUpdate(cat.id, { name: e.target.value })}
                  aria-label={`Nombre visible de ${cat.name}`}
                  className="rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                  style={inputStyle}
                />
                <input
                  type="text"
                  maxLength={64}
                  value={cat.sectionTitle}
                  onChange={(e) => handleUpdate(cat.id, { sectionTitle: e.target.value })}
                  aria-label={`Título de sección de ${cat.name}`}
                  className="rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                  style={inputStyle}
                />
                <select
                  value={cat.icon}
                  onChange={(e) => handleUpdate(cat.id, { icon: e.target.value })}
                  aria-label={`Icono de ${cat.name}`}
                  className="rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                  style={inputStyle}
                >
                  {AVAILABLE_ICONS.map((ic) => (
                    <option key={ic.key} value={ic.key} className="bg-[#14171d] text-white">
                      {ic.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
