import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, HelpCircle, MessageSquare, ChevronRight, Calendar } from 'lucide-react';
import superApi from '../../services/superApi';
import Loader from '../../components/shared/Loader';

export default function AllAdmins() {
  const [admins,  setAdmins]  = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    superApi.get('/super/admins')
      .then(({ data }) => setAdmins(data.admins))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="min-h-full bg-gray-950 p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-black text-white mb-1">All Admins</h1>
          <p className="text-gray-500">
            {admins.length} admin{admins.length !== 1 ? 's' : ''} registered on the platform
          </p>
        </motion.div>

        {/* Admins list */}
        {admins.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gray-900/50 border border-dashed border-gray-800 rounded-3xl text-center py-16"
          >
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users size={28} className="text-gray-600" />
            </div>
            <p className="text-white font-bold text-lg mb-1">No admins yet</p>
            <p className="text-gray-600 text-sm">Admin accounts will appear here once registered</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {admins.map((admin, i) => (
              <motion.div
                key={admin._id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, type: 'spring', stiffness: 280, damping: 24 }}
                onClick={() => navigate(`/super/admins/${admin._id}`)}
                className="group flex items-center gap-4 bg-gray-900/60 hover:bg-gray-900
                  border border-gray-800/60 hover:border-emerald-700/50
                  rounded-2xl px-5 py-4 cursor-pointer transition-all duration-200"
              >
                {/* Avatar */}
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-base font-black text-white flex-shrink-0 shadow-md">
                  {admin.name?.[0]?.toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold truncate group-hover:text-emerald-200 transition-colors">
                    {admin.name}
                  </p>
                  <p className="text-gray-500 text-xs truncate">{admin.email}</p>
                </div>

                {/* Stats */}
                <div className="hidden sm:flex items-center gap-5 flex-shrink-0">
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <BookOpen size={13} className="text-teal-500" />
                    <span className="text-xs font-semibold text-gray-300">{admin.quizCount}</span>
                    <span className="text-xs text-gray-600">quizzes</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <HelpCircle size={13} className="text-cyan-500" />
                    <span className="text-xs font-semibold text-gray-300">{admin.questionCount}</span>
                    <span className="text-xs text-gray-600">questions</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <MessageSquare size={13} className="text-sky-500" />
                    <span className="text-xs font-semibold text-gray-300">{admin.responseCount}</span>
                    <span className="text-xs text-gray-600">responses</span>
                  </div>
                </div>

                {/* Date */}
                <div className="hidden md:flex items-center gap-1.5 text-gray-600 flex-shrink-0">
                  <Calendar size={12} />
                  <span className="text-xs">{new Date(admin.createdAt).toLocaleDateString()}</span>
                </div>

                <ChevronRight size={16} className="text-gray-700 group-hover:text-emerald-500 transition-colors flex-shrink-0" />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
