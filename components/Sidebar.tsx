import React from 'react';
import { Cloud, Clock, Share2, Trash2, Star, HardDrive } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'all', label: 'My Cloud', icon: <HardDrive size={18} /> },
    { id: 'recent', label: 'Recent', icon: <Clock size={18} /> },
    { id: 'favorites', label: 'Favorites', icon: <Star size={18} /> },
    { id: 'shared', label: 'Shared', icon: <Share2 size={18} /> },
    { id: 'trash', label: 'Trash', icon: <Trash2 size={18} /> },
  ];

  return (
    <div className="w-64 bg-white h-full border-r border-slate-200 flex flex-col py-6 hidden md:flex">
      <div className="px-6 mb-8 flex items-center gap-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
          <Cloud size={20} fill="currentColor" />
        </div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">NebulaShare</h1>
      </div>

      <div className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
              ${activeTab === item.id 
                ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div className="px-6 mt-auto">
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Storage</p>
          <div className="w-full bg-slate-200 rounded-full h-1.5 mb-2">
            <div className="bg-indigo-500 h-1.5 rounded-full w-[35%]"></div>
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>3.5 GB</span>
            <span>10 GB</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
