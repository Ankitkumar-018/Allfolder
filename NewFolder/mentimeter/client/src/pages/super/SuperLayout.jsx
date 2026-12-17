import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, LayoutDashboard, Users, LogOut } from 'lucide-react';
import { useSuperAuth } from '../../context/SuperAuthContext';

const NAV = [
  { to: '/super',        icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/super/admins', icon: Users,            label: 'Admins'               },
];

export default function SuperLayout() {
  const { superAdmin, superLogout } = useSuperAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    superLogout();
    navigate('/super/login');
  };

  const displayName = superAdmin?.name || 'Super Admin';
  const displayEmail = superAdmin?.email || '';
  const initial = displayName[0]?.toUpperCase() || 'S';

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        className="w-60 min-h-screen bg-gray-900 border-r border-gray-800/60 flex flex-col"
      >
        {/* Logo */}
        <div className="px-5 py-6 flex items-center gap-3 border-b border-gray-800/60">
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
            <Shield size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-black text-base leading-none">SuperAdmin</p>
            <p className="text-gray-600 text-[10px] mt-0.5">Platform Control</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold
                 transition-all duration-200 group
                 ${isActive
                   ? 'bg-gradient-to-r from-emerald-600/30 to-teal-600/20 text-white border border-emerald-700/40 shadow-sm'
                   : 'text-gray-500 hover:text-gray-200 hover:bg-gray-800/60'}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="superActiveNav"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-emerald-500 rounded-r-full"
                    />
                  )}
                  <Icon size={17} className={`transition-colors ${isActive ? 'text-emerald-400' : 'group-hover:text-gray-200'}`} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User profile */}
        <div className="p-4 border-t border-gray-800/60">
          <div className="flex items-center gap-3 bg-gray-800/50 rounded-2xl px-3 py-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0 shadow-md">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate leading-tight">{displayName}</p>
              {displayEmail && <p className="text-xs text-gray-500 truncate">{displayEmail}</p>}
              <p className="text-xs text-emerald-500 font-semibold">Super Admin</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium
              text-gray-600 hover:text-red-400 hover:bg-red-900/20 transition-all duration-200"
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </motion.aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
