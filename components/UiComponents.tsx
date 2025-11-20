import React from 'react';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'outline' }> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-sm active:scale-95 flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-brand-blue text-white hover:bg-blue-700",
    secondary: "bg-brand-green text-white hover:bg-green-700",
    danger: "bg-brand-red text-white hover:bg-red-700",
    outline: "border-2 border-brand-blue text-brand-blue hover:bg-blue-50"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string }> = ({ children, className = '', title }) => (
  <div className={`bg-white p-6 rounded-2xl shadow-md border-b-4 border-brand-blue/10 ${className}`}>
    {title && <h3 className="text-xl font-bold text-gray-800 mb-4 font-fredoka">{title}</h3>}
    {children}
  </div>
);

export const Badge: React.FC<{ type: 'success' | 'warning' | 'error' | 'neutral'; children: React.ReactNode }> = ({ type, children }) => {
  const styles = {
    success: "bg-green-100 text-green-800",
    warning: "bg-brand-orange/20 text-orange-800",
    error: "bg-red-100 text-red-800",
    neutral: "bg-gray-100 text-gray-800"
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[type]}`}>
      {children}
    </span>
  );
};