import { Loader2 } from 'lucide-react';
import useAppStore from '../../store/appStore.js';

export function Button({ children, variant = 'primary', size = 'md', loading = false, icon: Icon, onClick, type = 'button', disabled, className = '' }) {
  const isDark = useAppStore((s) => s.isDark);

  const variants = {
    primary:   'bg-gradient-to-r from-[#00D4FF] to-[#0099BB] text-[#070B14] hover:shadow-[0_0_20px_rgba(0,212,255,0.4)]',
    secondary: isDark
      ? 'bg-white/8 border border-white/15 text-gray-300 hover:bg-white/12 hover:border-white/25'
      : 'bg-slate-100 border border-slate-300 text-slate-700 hover:bg-slate-200 hover:border-slate-400',
    danger:    'bg-[rgba(255,45,85,0.15)] border border-[rgba(255,45,85,0.35)] text-[#FF2D55] hover:bg-[rgba(255,45,85,0.25)]',
    ghost:     isDark ? 'text-gray-400 hover:text-white hover:bg-white/8' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200',
    success:   'bg-[rgba(48,209,88,0.15)] border border-[rgba(48,209,88,0.35)] text-[#30D158] hover:bg-[rgba(48,209,88,0.25)]',
  };
  const sizes = {
    xs: 'text-[10px] px-2.5 py-1 rounded-lg gap-1',
    sm: 'text-xs px-3 py-1.5 rounded-xl gap-1.5',
    md: 'text-sm px-4 py-2 rounded-xl gap-2',
    lg: 'text-base px-6 py-3 rounded-xl gap-2',
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 ${variants[variant]} ${sizes[size]} ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      style={{ fontFamily: 'Syne' }}>
      {loading ? <Loader2 size={14} className="animate-spin" /> : Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

export default Button;
