import React, { useState } from 'react';
import { Bell, HelpCircle, User, ArrowLeft, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface TopBarProps {
  showBack?: boolean;
  onBack?: () => void;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({ 
  showBack, 
  onBack, 
  title, 
  subtitle,
  actions,
  badge
}) => {
  const [showLogout, setShowLogout] = useState(false);

  return (
    <header className={cn(
      "h-16 flex items-center justify-between px-8 sticky top-0 z-40 transition-all",
      showBack ? "bg-white border-b border-brand-border/50" : "bg-transparent"
    )}>
      <div className="flex items-center gap-4">
        {showBack && (
          <button 
            onClick={onBack}
            className="p-2 hover:bg-brand-light-gray rounded-full transition-colors text-brand-dark"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        <div>
          {title ? (
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-bold text-brand-dark">{title}</h2>
                {badge}
              </div>
              {subtitle && !showBack && <p className="text-[10px] text-brand-gray font-medium">{subtitle}</p>}
            </div>
          ) : (
            <div className="w-10 h-10" /> // Placeholder
          )}
        </div>
      </div>

      <div className="flex items-center gap-6">
        {actions}
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-brand-light-gray rounded-full transition-colors relative">
            <Bell size={20} strokeWidth={1.5} className="text-brand-gray" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          <button className="p-2 hover:bg-brand-light-gray rounded-full transition-colors">
            <HelpCircle size={20} strokeWidth={1.5} className="text-brand-gray" />
          </button>
        </div>
        
        <div className="h-4 w-px bg-brand-border"></div>
        
        <div 
          className="relative group"
          onMouseEnter={() => setShowLogout(true)}
          onMouseLeave={() => setShowLogout(false)}
        >
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="text-right">
              <p className="text-sm font-semibold text-brand-dark">张晓明</p>
              <p className="text-[10px] text-brand-gray font-medium">高级理财经理</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-brand-light-gray border border-brand-border flex items-center justify-center overflow-hidden group-hover:border-brand-primary transition-colors">
              <User size={20} className="text-brand-gray" />
            </div>
          </div>
          
          {/* 退出登录按钮 - 悬浮显示 */}
          <AnimatePresence>
            {showLogout && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-brand-border overflow-hidden z-50"
              >
                <button
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-sm text-brand-gray hover:text-red-600 transition-colors"
                  onClick={() => {
                    console.log('退出登录');
                  }}
                >
                  <LogOut size={16} />
                  <span className="font-medium">退出登录</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
