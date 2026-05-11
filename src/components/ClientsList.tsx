import { useState } from 'react';
import { Client } from '../types';
import {
  Plus,
  Search,
  Users,
  Edit3,
  Trash2,
  Tag,
} from 'lucide-react';

interface ClientsListProps {
  clients: Client[];
  onNew: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ClientsList({ clients, onNew, onEdit, onDelete }: ClientsListProps) {
  const [search, setSearch] = useState('');

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-sand-800 flex items-center gap-2">
            <Users size={24} />
            Clientes
          </h1>
          <p className="text-sand-400 text-sm">{clients.length} clientes registrados</p>
        </div>
        <button
          onClick={onNew}
          className="px-5 py-2.5 bg-sand-800 text-white rounded-xl hover:bg-sand-700 transition-colors text-sm font-medium flex items-center gap-2"
        >
          <Plus size={16} />
          Nuevo cliente
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
        <input
          type="text"
          placeholder="Buscar cliente..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-sand-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400"
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand-200 p-12 text-center">
          <Users size={40} className="text-sand-300 mx-auto mb-3" />
          <p className="text-sand-400 font-medium">No hay clientes</p>
          <button
            onClick={onNew}
            className="mt-4 px-6 py-2.5 bg-sand-800 text-white rounded-xl hover:bg-sand-700 transition-colors text-sm font-medium"
          >
            Crear primer cliente
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((client, idx) => {
            const priceCount = Object.keys(client.customPrices || {}).length;
            
            return (
              <div
                key={client.id}
                className="animate-scale-in bg-white rounded-xl border border-sand-200 p-5 hover:shadow-md hover:border-sand-300 transition-all duration-200 group"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sand-800 truncate">{client.name}</h3>
                    <p className="text-xs text-sand-400 truncate">{client.email || 'Sin email'}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      onClick={() => onEdit(client.id)}
                      className="p-1.5 rounded-lg bg-sand-100 text-sand-500 hover:bg-sand-200 transition-colors"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('¿Eliminar este cliente?')) onDelete(client.id);
                      }}
                      className="p-1.5 rounded-lg bg-sand-100 text-sand-500 hover:bg-red-100 hover:text-danger transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5 text-sm">
                  {client.phone && (
                    <p className="text-sand-500">📞 {client.phone}</p>
                  )}
                  {client.rfc && (
                    <p className="text-sand-500">📄 RFC: {client.rfc}</p>
                  )}
                  {priceCount > 0 && (
                    <div className="flex items-center gap-1 text-gold-600">
                      <Tag size={12} />
                      <span className="text-xs font-medium">{priceCount} precios personalizados</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
