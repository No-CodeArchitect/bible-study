export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'px-4 py-2.5 rounded-lg font-medium text-sm transition-colors min-h-[44px] disabled:opacity-50'
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-light active:bg-primary-dark',
    secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200 active:bg-slate-300',
    danger: 'bg-danger text-white hover:bg-red-600 active:bg-red-700',
    ghost: 'text-primary hover:bg-slate-100',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
