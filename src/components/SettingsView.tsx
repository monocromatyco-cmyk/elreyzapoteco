import { useState, useRef } from 'react';
import { AppSettings } from '../types';
import {
  Settings,
  Upload,
  Save,
  Image,
  Building2,
} from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
}

export default function SettingsView({ settings, onSave }: SettingsViewProps) {
  const [form, setForm] = useState<AppSettings>({ ...settings });
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm({ ...form, logoUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="animate-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-sand-800 flex items-center gap-2">
          <Settings size={24} />
          Configuración
        </h1>
        <p className="text-sand-400 text-sm">Datos de la empresa y personalización</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Logo */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <h3 className="font-semibold text-sand-700 mb-4 text-sm uppercase tracking-wider flex items-center gap-2">
            <Image size={16} />
            Logo de la empresa
          </h3>
          
          <div className="flex items-center gap-6">
            {form.logoUrl ? (
              <img
                src={form.logoUrl}
                alt="Logo"
                className="w-24 h-24 rounded-2xl object-cover border-2 border-sand-200"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-sand-200 to-sand-300 flex items-center justify-center">
                <Building2 size={32} className="text-sand-400" />
              </div>
            )}
            
            <div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 bg-sand-100 text-sand-700 rounded-xl hover:bg-sand-200 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Upload size={16} />
                Subir logo
              </button>
              <p className="text-xs text-sand-400 mt-2">PNG, JPG. Recomendado 200×200px</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              {form.logoUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logoUrl: '' })}
                  className="text-xs text-danger hover:underline mt-1"
                >
                  Eliminar logo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Company Info */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6">
          <h3 className="font-semibold text-sand-700 mb-4 text-sm uppercase tracking-wider flex items-center gap-2">
            <Building2 size={16} />
            Datos de la empresa
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-sand-500 mb-1">Nombre de la empresa</label>
              <input
                type="text"
                value={form.companyName}
                onChange={e => setForm({ ...form, companyName: e.target.value })}
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
            <div>
              <label className="block text-sm text-sand-500 mb-1">Email</label>
              <input
                type="email"
                value={form.companyEmail}
                onChange={e => setForm({ ...form, companyEmail: e.target.value })}
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
            <div>
              <label className="block text-sm text-sand-500 mb-1">Teléfono</label>
              <input
                type="tel"
                value={form.companyPhone}
                onChange={e => setForm({ ...form, companyPhone: e.target.value })}
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
            <div>
              <label className="block text-sm text-sand-500 mb-1">Dirección</label>
              <input
                type="text"
                value={form.companyAddress}
                onChange={e => setForm({ ...form, companyAddress: e.target.value })}
                className="w-full px-4 py-3 border border-sand-200 rounded-xl bg-sand-50 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-sm text-success font-medium animate-fade-in">
              ✓ Configuración guardada
            </span>
          )}
          <button
            type="submit"
            className="px-8 py-3 bg-sand-800 text-white rounded-xl hover:bg-sand-700 transition-colors text-sm font-medium flex items-center gap-2"
          >
            <Save size={16} />
            Guardar configuración
          </button>
        </div>
      </form>
    </div>
  );
}
