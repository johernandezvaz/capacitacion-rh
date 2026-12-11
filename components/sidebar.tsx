"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Calendar, BarChart3, Users, Menu, X, ClipboardList, LogOut, Building2, CalendarDays, FileBarChart2, ClipboardCheck, TrendingUp, LineChart } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

export function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { user, plantName, signOut } = useAuth();

  const menuItems = [
    {
      name: 'Años y Cursos',
      href: '/',
      icon: Calendar,
      active: pathname === '/' || pathname.startsWith('/year') || pathname.startsWith('/course'),
    },
    {
      name: 'Empleados',
      href: '/employees',
      icon: Users,
      active: pathname === '/employees' || pathname.startsWith('/employee'),
    },
    {
      name: 'Reportes',
      href: '/reports',
      icon: BarChart3,
      active: pathname === '/reports',
    },
    {
      name: 'Entrenamiento',
      href: '/ojt',
      icon: ClipboardList,
      active: pathname.startsWith('/ojt'),
    },
    {
      name: 'Calendario de Cursos',
      href: '/dnc',
      icon: CalendarDays,
      active: pathname === '/dnc',
    },
    {
      name: 'DNC General',
      href: '/dnc/general',
      icon: FileBarChart2,
      active: pathname === '/dnc/general',
    },
    {
      name: 'Detecciones',
      href: '/detecciones',
      icon: ClipboardCheck,
      active: pathname === '/detecciones' || pathname.startsWith('/detecciones/'),
    },
    {
      name: 'Promedios Mensuales',
      href: '/reportes/promedios-mensuales',
      icon: LineChart,
      active: pathname === '/reportes/promedios-mensuales' || pathname.startsWith('/reportes/promedios-mensuales/'),
    },
  ];

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  const displayName = user?.name || user?.user_metadata?.name || user?.email || '';

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-3 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-pill bg-sidebar text-white shadow-elevation-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
        aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={isOpen}
        aria-controls="menu-lateral"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-ink-button/[0.45] z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        id="menu-lateral"
        className={`
          fixed left-0 top-0 h-screen w-64 bg-sidebar flex flex-col z-40
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="p-4 pl-20 pb-6 lg:pl-4">
          <Image
            src="/safe-demo_logo-blc-Photoroom.png"
            alt="Safe Demo Logo"
            width={180}
            height={60}
            className="w-auto h-12"
            priority
          />
        </div>

        <nav aria-label="Menú principal" className="flex-1 px-4 pb-4 overflow-y-auto">
          <ul className="space-y-1 pt-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={handleLinkClick}
                    aria-current={item.active ? 'page' : undefined}
                    className={`
                      flex h-10 items-center gap-3 px-4 rounded-pill text-body-sm-bold
                      transition-colors duration-200
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white
                      ${item.active
                        ? 'bg-primary text-white'
                        : 'text-sidebar-foreground hover:bg-white/[0.08] hover:text-white'
                      }
                    `}
                  >
                    <Icon className="h-[18px] w-[18px] flex-shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {plantName && (
            <div className="flex items-center gap-2 px-1">
              <Building2 className="w-4 h-4 text-white/60 flex-shrink-0" />
              <span className="text-white/60 text-caption truncate">{plantName}</span>
            </div>
          )}
          {displayName && (
            <div className="px-1">
              <p className="text-sidebar-foreground text-body-sm-bold truncate">{displayName}</p>
            </div>
          )}
          <button
            onClick={() => { setIsOpen(false); signOut(); }}
            className="w-full flex h-10 items-center gap-3 px-4 rounded-pill text-body-sm-bold text-sidebar-foreground hover:bg-white/[0.08] hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
