import React from 'react';
import { FileText, Image as ImageIcon, MoreVertical, Share2, Download, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { FileItem } from '../types';

interface FileCardProps {
  file: FileItem;
  onDelete: (id: string) => void;
  onShare: (file: FileItem) => void;
}

const FileCard: React.FC<FileCardProps> = ({ file, onDelete, onShare }) => {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const isImage = file.type.startsWith('image/');
  
  return (
    <div className="group relative bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-4 transition-all duration-200 hover:shadow-md flex flex-col h-64">
      {/* Header / Status */}
      <div className="flex justify-between items-start mb-3">
        <div className={`p-2 rounded-lg ${isImage ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
          {isImage ? <ImageIcon size={20} /> : <FileText size={20} />}
        </div>
        <button className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100">
          <MoreVertical size={16} />
        </button>
      </div>

      {/* Content Preview area */}
      <div className="flex-1 overflow-hidden mb-3 relative rounded-md bg-slate-50 flex items-center justify-center border border-slate-100">
         {file.status === 'analyzing' && (
           <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 backdrop-blur-sm">
             <div className="flex flex-col items-center gap-2">
               <Loader2 size={24} className="animate-spin text-indigo-500" />
               <span className="text-xs font-medium text-indigo-500">AI Analyzing...</span>
             </div>
           </div>
         )}
         
         {isImage && file.previewUrl ? (
           <img src={file.previewUrl} alt={file.originalName} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
         ) : (
           <div className="text-center p-2">
             <p className="text-xs text-slate-400 break-words line-clamp-3">
               {file.textContent || "Binary File"}
             </p>
           </div>
         )}
      </div>

      {/* Info */}
      <div>
        <h3 className="text-sm font-semibold text-slate-800 truncate mb-1" title={file.analysis?.title || file.originalName}>
          {file.analysis?.title || file.originalName}
        </h3>
        <p className="text-xs text-slate-500 mb-2 line-clamp-1" title={file.analysis?.summary}>
           {file.status === 'ready' && file.analysis?.summary ? file.analysis.summary : formatSize(file.size)}
        </p>

        {/* Tags */}
        <div className="flex gap-1 overflow-hidden h-5">
          {file.analysis?.tags.slice(0, 2).map((tag, i) => (
            <span key={i} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
              {tag}
            </span>
          ))}
          {file.analysis?.magicDescription && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-600">
               <Sparkles size={8} className="mr-1"/> Magic
            </span>
          )}
        </div>
      </div>

      {/* Hover Actions */}
      <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white pl-2">
         <button 
           onClick={() => onShare(file)}
           className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 shadow-lg transform hover:scale-105 transition-all"
           title="Share"
         >
           <Share2 size={14} />
         </button>
         <button 
           onClick={() => onDelete(file.id)}
           className="p-2 bg-white text-red-500 border border-red-200 rounded-full hover:bg-red-50 shadow-sm"
           title="Delete"
         >
           <Trash2 size={14} />
         </button>
      </div>
    </div>
  );
};

export default FileCard;