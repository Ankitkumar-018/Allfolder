import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuth from '../hooks/useAuth';

const STEPS = [
  { icon: '📝', title: 'Create Account', desc: 'Sign up in seconds' },
  { icon: '🎯', title: 'Set Your Habits', desc: 'Define what you want to achieve' },
  { icon: '🔥', title: 'Build Streaks', desc: 'Track progress daily' },
  { icon: '🏆', title: 'Crush Goals', desc: 'Celebrate your wins' },
];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const strengthScore = form.password.length >= 8 ? (form.password.match(/[A-Z]/) && form.password.match(/[0-9]/) ? 3 : 2) : form.password.length >= 6 ? 1 : 0;
  const strengthLabels = ['', 'Weak', 'Good', 'Strong'];
  const strengthColors = ['', '#ef4444', '#f59e0b', '#10b981'];

  return (
    <div style={styles.page}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.wrapper}>
        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          style={styles.leftPanel}
        >
          <div style={styles.logoRow}>
            <motion.span
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              style={{ fontSize: '36px' }}
            >
              🎯
            </motion.span>
            <span style={styles.logoText}>HabitTracker</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 style={styles.heroTitle}>Start your<br /><span style={styles.gradientText}>transformation</span><br />today 🚀</h2>
            <p style={styles.heroDesc}>
              Join thousands of people who are already building life-changing habits with our smart tracker.
            </p>
          </motion.div>

          {/* Image */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
            style={styles.imageBox}
          >
            <img
              src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500&auto=format&fit=crop&q=80"
              alt="Success"
              style={styles.sideImage}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div style={styles.imageOverlay} />
            <div style={styles.imageBadge}>
              <span style={{ fontSize: '24px' }}>🔥</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: '18px' }}>21 Days</div>
                <div style={{ fontSize: '11px', opacity: 0.8 }}>to build a habit</div>
              </div>
            </div>
          </motion.div>

          {/* Journey Steps */}
          <div style={styles.steps}>
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                style={styles.step}
              >
                <div style={styles.stepIcon}>{step.icon}</div>
                <div>
                  <div style={styles.stepTitle}>{step.title}</div>
                  <div style={styles.stepDesc}>{step.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* RIGHT - Form */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          style={styles.rightPanel}
        >
          <div style={styles.formCard}>
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h1 style={styles.title}>Create Account ✨</h1>
              <p style={styles.subtitle}>Your habit journey starts here</p>
            </motion.div>

            {error && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={styles.errorBox}>
                ⚠️ {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} style={styles.form}>
              {[
                { label: 'Full Name', name: 'name', type: 'text', placeholder: 'Ankit Sharma', icon: '👤', delay: 0.4 },
                { label: 'Email Address', name: 'email', type: 'email', placeholder: 'you@example.com', icon: '📧', delay: 0.5 },
              ].map((field) => (
                <motion.div key={field.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: field.delay }}>
                  <label style={styles.label}>{field.label}</label>
                  <div style={styles.inputWrapper}>
                    <span style={styles.inputIcon}>{field.icon}</span>
                    <input
                      type={field.type}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required
                      style={styles.input}
                    />
                  </div>
                </motion.div>
              ))}

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                <label style={styles.label}>Password</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.inputIcon}>🔒</span>
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    required
                    style={{ ...styles.input, paddingRight: '48px' }}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
                {/* Password strength */}
                {form.password.length > 0 && (
                  <div style={styles.strengthRow}>
                    {[1, 2, 3].map((s) => (
                      <div
                        key={s}
                        style={{
                          ...styles.strengthBar,
                          background: strengthScore >= s ? strengthColors[strengthScore] : 'rgba(255,255,255,0.1)',
                        }}
                      />
                    ))}
                    <span style={{ color: strengthColors[strengthScore], fontSize: '11px', fontWeight: 600 }}>
                      {strengthLabels[strengthScore]}
                    </span>
                  </div>
                )}
              </motion.div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(168,85,247,0.5)' }}
                whileTap={{ scale: 0.97 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                style={styles.submitBtn}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <span style={styles.spinner} /> Creating account...
                  </span>
                ) : '🌟 Start My Journey'}
              </motion.button>
            </form>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} style={styles.footer}>
              Already have an account?{' '}
              <Link to="/login" style={styles.loginLink}>Login here →</Link>
            </motion.p>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} style={styles.terms}>
              By signing up, you agree to build amazing habits 💪
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    padding: '20px',
  },
  blob1: {
    position: 'absolute', bottom: '-100px', left: '-100px',
    width: '450px', height: '450px',
    background: 'radial-gradient(circle, rgba(168,85,247,0.25) 0%, transparent 70%)',
    borderRadius: '50%', filter: 'blur(60px)',
    animation: 'float 9s ease-in-out infinite',
  },
  blob2: {
    position: 'absolute', top: '-100px', right: '-100px',
    width: '400px', height: '400px',
    background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)',
    borderRadius: '50%', filter: 'blur(50px)',
    animation: 'float 11s ease-in-out infinite reverse',
  },
  wrapper: {
    display: 'flex',
    width: '100%',
    maxWidth: '1000px',
    gap: '32px',
    alignItems: 'flex-start',
    zIndex: 1,
    position: 'relative',
  },
  leftPanel: { flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', padding: '10px' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoText: {
    fontSize: '22px', fontWeight: 900, fontFamily: 'Poppins, sans-serif',
    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  heroTitle: { fontSize: '34px', fontWeight: 900, fontFamily: 'Poppins, sans-serif', color: '#f1f5f9', lineHeight: 1.25 },
  gradientText: {
    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  heroDesc: { color: '#94a3b8', fontSize: '14px', lineHeight: 1.7, marginTop: '10px' },
  imageBox: { borderRadius: '20px', overflow: 'hidden', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' },
  sideImage: { width: '100%', height: '180px', objectFit: 'cover', display: 'block' },
  imageOverlay: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(135deg, rgba(168,85,247,0.4), rgba(99,102,241,0.4))',
  },
  imageBadge: {
    position: 'absolute', bottom: '12px', left: '12px',
    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)',
    borderRadius: '12px', padding: '10px 14px',
    display: 'flex', alignItems: 'center', gap: '10px',
    border: '1px solid rgba(255,255,255,0.15)',
    color: '#fff',
  },
  steps: { display: 'flex', flexDirection: 'column', gap: '10px' },
  step: {
    display: 'flex', alignItems: 'center', gap: '12px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px', padding: '10px 14px',
  },
  stepIcon: { fontSize: '20px' },
  stepTitle: { fontSize: '13px', fontWeight: 700, color: '#e2e8f0' },
  stepDesc: { fontSize: '11px', color: '#64748b' },
  rightPanel: { flex: 1, maxWidth: '420px' },
  formCard: {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '24px', padding: '36px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
  },
  title: { fontSize: '26px', fontWeight: 800, fontFamily: 'Poppins, sans-serif', color: '#f1f5f9', marginBottom: '6px' },
  subtitle: { color: '#94a3b8', fontSize: '14px', marginBottom: '24px' },
  errorBox: {
    background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5', padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '13px',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  label: { display: 'block', fontSize: '12px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '6px' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '14px', fontSize: '16px', zIndex: 1 },
  input: {
    width: '100%', padding: '12px 14px 12px 42px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', transition: 'all 0.2s',
  },
  eyeBtn: { position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' },
  strengthRow: { display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' },
  strengthBar: { flex: 1, height: '3px', borderRadius: '2px', transition: 'background 0.3s' },
  submitBtn: {
    width: '100%', padding: '13px',
    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
    border: 'none', borderRadius: '12px', color: '#fff',
    fontSize: '15px', fontWeight: 700, cursor: 'pointer', marginTop: '4px',
    boxShadow: '0 4px 20px rgba(168,85,247,0.4)',
    fontFamily: 'Poppins, sans-serif',
  },
  spinner: {
    display: 'inline-block', width: '16px', height: '16px',
    border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
    borderRadius: '50%', animation: 'rotate 0.8s linear infinite',
  },
  footer: { textAlign: 'center', color: '#64748b', fontSize: '13px', marginTop: '20px' },
  loginLink: { color: '#a78bfa', fontWeight: 600, textDecoration: 'none' },
  terms: { textAlign: 'center', color: '#374151', fontSize: '11px', marginTop: '12px' },
};

export default Register;
