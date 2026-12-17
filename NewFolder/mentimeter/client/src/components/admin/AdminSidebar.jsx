import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, BookOpen, LogOut, Zap, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin',         icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/quizzes', icon: BookOpen,         label: 'Quizzes'            },
];

export default function AdminSidebar({ onSearchOpen }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  return (
    <motion.aside
      initial={{ x: -24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className="w-60 min-h-screen bg-gray-900 border-r border-gray-800/60 flex flex-col"
    >
      {/* Logo */}
      <div className="px-5 py-6 flex items-center gap-3 border-b border-gray-800/60">
        <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-900/50">
          <Zap size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-black text-base leading-none">MasaiMeter</p>
          <p className="text-gray-600 text-[10px] mt-0.5">Quiz Platform</p>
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
                 ? 'bg-gradient-to-r from-brand-600/30 to-violet-600/20 text-white border border-brand-700/40 shadow-sm'
                 : 'text-gray-500 hover:text-gray-200 hover:bg-gray-800/60'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-500 rounded-r-full"
                  />
                )}
                <Icon size={17} className={`transition-colors ${isActive ? 'text-brand-400' : 'group-hover:text-gray-200'}`} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Search trigger */}
      <div className="px-3 pb-2">
        <button
          onClick={onSearchOpen}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-medium
            text-gray-500 hover:text-gray-200 hover:bg-gray-800/60 border border-gray-800/60
            hover:border-gray-700/60 transition-all duration-200 group"
        >
          <Search size={15} className="text-gray-600 group-hover:text-gray-300 transition-colors flex-shrink-0" />
          <span className="flex-1 text-left text-gray-600 group-hover:text-gray-300 transition-colors">
            Search quizzes...
          </span>
          <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-gray-600 text-[10px] font-mono flex-shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* User profile */}
      <div className="p-4 border-t border-gray-800/60">
        <div className="flex items-center gap-3 bg-gray-800/50 rounded-2xl px-3 py-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0 shadow-md">
            {admin?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate leading-tight">{admin?.name}</p>
            <p className="text-xs text-gray-500 truncate">{admin?.email}</p>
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
  );
}
