import React from 'react';
import { View } from '../types';
import {
  LayoutDashboard,
  ShoppingCart,
  FileText,
  Users,
  Settings,
  Menu,
  X,
} from 'lucide-react';

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
  logoUrl: string;
}

const navItems: { view: View; label: string; icon: React.ReactNode }[] = [
  { view: 'dashboard', label: 'Inicio', icon: <LayoutDashboard size={20} /> },
  { view: 'orders', label: 'Pedidos', icon: <ShoppingCart size={20} /> },
  { view: 'quotes', label: 'Cotizaciones', icon: <FileText size={20} /> },
  { view: 'clients', label: 'Clientes', icon: <Users size={20} /> },
  { view: 'settings', label: 'Configuración', icon: <Settings size={20} /> },
];

export default function Sidebar({ currentView, onNavigate, logoUrl }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleNav = (view: View) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-sand-800 text-white p-2.5 rounded-xl shadow-lg"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-30 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 w-[260px] bg-gradient-to-b from-sand-900 via-sand-800 to-sand-900 text-sand-100 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo / Brand */}
        <div className="p-6 pb-4 border-b border-sand-700/50">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="w-12 h-12 rounded-xl object-cover" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-sand-900 font-bold text-lg">
                RZ
              </div>
            )}
            <div>
              <h1 className="font-bold text-lg leading-tight">El Rey</h1>
              <p className="text-sand-400 text-xs tracking-wider uppercase">Zapoteco</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => {
            const isActive =
              currentView === item.view ||
              (item.view === 'orders' && (currentView === 'new-order' || currentView === 'view-order')) ||
              (item.view === 'quotes' && (currentView === 'new-quote' || currentView === 'view-quote')) ||
              (item.view === 'clients' && currentView === 'edit-client');

            return (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-gold-500/20 text-gold-400 shadow-lg shadow-gold-500/10'
                    : 'text-sand-300 hover:bg-sand-700/50 hover:text-sand-100'
                }`}
              >
                <span className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                  {item.icon}
                </span>
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-gold-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sand-700/50">
          <div className="text-center">
            <p className="text-sand-500 text-[10px] uppercase tracking-widest">Mezcal Artesanal</p>
            <p className="text-sand-600 text-[10px] mt-1">Oaxaca, México</p>
          </div>
        </div>
      </aside>
    </>
  );
}
