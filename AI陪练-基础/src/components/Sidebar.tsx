import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  BrainCircuit, 
  BookOpen, 
  User,
  Plus,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  onStartTraining?: () => void;
}

const menuGroups = [
  {
    title: '核心功能',
    items: [
      { id: 'dashboard', label: '工作台', icon: LayoutDashboard },
      { id: 'engine', label: '陪练场景', icon: BrainCircuit },
      { id: 'knowledge', label: '知识库', icon: BookOpen },
    ]
  },
  {
    title: '个人中心',
    items: [
      { id: 'profile', label: '我的记录', icon: User },
    ]
  }
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isCollapsed, 
  setIsCollapsed,
  onStartTraining
}) => {
  const [isHovering, setIsHovering] = useState(false);

  return (
    <aside 
      className={cn(
        "h-screen bg-white border-r border-brand-border flex flex-col transition-all duration-300 z-50 relative group",
        isCollapsed ? "w-20" : "w-64"
      )}
      onMouseEnter={() => isCollapsed && setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="p-6 flex items-center justify-between">
        {/* Logo 区域 - 点击可展开侧边栏 */}
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => isCollapsed && setIsCollapsed(false)}
        >
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center shrink-0">
            <BrainCircuit className="text-white" size={20} />
          </div>
          {!isCollapsed && (
            <h1 className="text-lg font-bold tracking-tight text-brand-dark leading-none">AI陪练</h1>
          )}
        </div>
        
        {/* 展开状态下的收起按钮 */}
        {!isCollapsed && (
          <button 
            onClick={() => setIsCollapsed(true)}
            className="p-2 hover:bg-brand-light-gray rounded-lg transition-colors text-brand-gray"
          >
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 mt-4 space-y-6">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <p className="px-5 text-[10px] font-bold text-brand-gray uppercase tracking-widest mb-2">
                {group.title}
              </p>
            )}
            {group.items.map((item) => (
              <div key={item.id} className="px-2">
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group/item relative",
                    activeTab === item.id 
                      ? "bg-brand-primary/10 text-brand-primary" 
                      : "text-brand-gray hover:text-brand-dark hover:bg-brand-light-gray",
                    isCollapsed && "justify-center px-0"
                  )}
                >
                  <item.icon size={20} strokeWidth={activeTab === item.id ? 2 : 1.5} className={cn(
                    activeTab === item.id ? "text-brand-primary" : "text-brand-gray group-hover/item:text-brand-dark",
                    "shrink-0"
                  )} />
                  {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
                  
                  {activeTab === item.id && !isCollapsed && (
                    <motion.div 
                      layoutId="active-pill"
                      className="absolute left-0 w-1 h-5 bg-brand-primary rounded-r-full"
                    />
                  )}

                  {isCollapsed && !isHovering && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover/item:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity duration-200 shadow-lg">
                      {item.label}
                    </div>
                  )}
                </button>
              </div>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-4 mt-auto space-y-4">
        <button 
          onClick={onStartTraining}
          className={cn(
            "w-full bg-brand-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:bg-brand-primary/90 shadow-sm",
            isCollapsed ? "h-10 w-10 mx-auto" : "py-2.5 px-4 text-xs"
          )}>
          <Plus size={16} strokeWidth={2.5} />
          {!isCollapsed && <span>开始新训练</span>}
        </button>
      </div>
    </aside>
  );
};
