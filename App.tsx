import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import UploadZone from './components/UploadZone';
import FileCard from './components/FileCard';
import { FileItem } from './types';
import { analyzeImageFile, analyzeTextFile } from './services/geminiService';
import { Search, Bell, User, Menu, X, Check, Zap } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Handle File Upload
  const handleFilesSelected = async (selectedFiles: File[]) => {
    const newFiles: FileItem[] = selectedFiles.map(file => ({
      id: Math.random().toString(36).substring(2, 9),
      originalName: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: Date.now(),
      status: 'uploading',
    }));

    setFiles(prev => [...newFiles, ...prev]);

    // Process each file
    newFiles.forEach(async (fileItem, index) => {
      const file = selectedFiles[index];
      
      // Basic Validation
      if (file.size > 5 * 1024 * 1024) {
        updateFileStatus(fileItem.id, 'error');
        showNotification(`File ${file.name} is too large (>5MB).`);
        return;
      }

      // Simulate Upload Delay
      await new Promise(resolve => setTimeout(resolve, 800));
      updateFileStatus(fileItem.id, 'analyzing');

      try {
        let analysisResult;
        let previewUrl;
        let textContent;

        if (file.type.startsWith('image/')) {
          const base64 = await fileToBase64(file);
          previewUrl = base64;
          // Remove data:image/xyz;base64, prefix
          const rawBase64 = base64.split(',')[1];
          analysisResult = await analyzeImageFile(rawBase64, file.type, file.name);
        } else if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md') || file.name.endsWith('.json') || file.name.endsWith('.js') || file.name.endsWith('.ts')) {
          const text = await fileToText(file);
          textContent = text.slice(0, 200); // Preview only
          analysisResult = await analyzeTextFile(text, file.name);
        } else {
          // Unknown type fallback
           analysisResult = {
             title: file.name,
             summary: "Binary or unsupported file type.",
             tags: ["file"],
             safe: true
           };
        }

        setFiles(prev => prev.map(f => {
          if (f.id === fileItem.id) {
            return {
              ...f,
              status: 'ready',
              previewUrl,
              textContent,
              analysis: analysisResult
            };
          }
          return f;
        }));
        showNotification(`Processed ${file.name} with Gemini!`);
        
      } catch (err) {
        console.error(err);
        updateFileStatus(fileItem.id, 'error');
      }
    });
  };

  const updateFileStatus = (id: string, status: FileItem['status']) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, status } : f));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const fileToText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const handleDelete = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    showNotification("File moved to trash");
  };

  const handleShare = (file: FileItem) => {
    const dummyLink = `https://nebulashare.app/s/${file.id}`;
    navigator.clipboard.writeText(dummyLink);
    showNotification("Link copied to clipboard!");
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const filteredFiles = files.filter(f => {
    if (activeTab === 'favorites') return false; // Not implemented logic
    if (activeTab === 'trash') return false; // Not implemented logic
    // Search logic
    const query = searchQuery.toLowerCase();
    return (
      f.originalName.toLowerCase().includes(query) ||
      f.analysis?.title.toLowerCase().includes(query) ||
      f.analysis?.tags.some(t => t.toLowerCase().includes(query))
    );
  });

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <div className={`${isMobileMenuOpen ? 'block absolute z-30 h-full' : 'hidden'} md:block`}>
        <Sidebar activeTab={activeTab} setActiveTab={(t) => { setActiveTab(t); setIsMobileMenuOpen(false); }} />
      </div>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0">
          <div className="flex items-center gap-3 md:hidden">
             <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-600">
               <Menu size={24} />
             </button>
             <span className="font-bold text-lg text-slate-800">NebulaShare</span>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search files, tags, or descriptions..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 border-none rounded-full py-2.5 pl-10 pr-4 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3 md:gap-5">
             <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full">
               <Bell size={20} />
               <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
             </button>
             <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold cursor-pointer">
               <User size={16} />
             </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  {activeTab === 'all' ? 'My Cloud' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  {files.length} items • sorted by newest
                </p>
              </div>
              <div className="flex items-center gap-2">
                 {/* Mobile Search */}
                 <div className="md:hidden relative">
                    <input 
                      type="text" 
                      placeholder="Search..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-40 bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-sm"
                    />
                 </div>
              </div>
            </div>

            {/* Upload Area */}
            {activeTab === 'all' && (
              <div className="mb-8">
                <UploadZone onFilesSelected={handleFilesSelected} />
              </div>
            )}

            {/* File Grid */}
            {filteredFiles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredFiles.map(file => (
                  <FileCard 
                    key={file.id} 
                    file={file} 
                    onDelete={handleDelete} 
                    onShare={handleShare}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                 <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4 text-slate-400">
                   <Search size={24} />
                 </div>
                 <h3 className="text-lg font-medium text-slate-700 mb-1">No files found</h3>
                 <p className="text-slate-500 text-sm">
                   {files.length === 0 ? "Start by uploading a file above." : "Try adjusting your search terms."}
                 </p>
              </div>
            )}
          </div>
        </main>
        
        {/* Toast Notification */}
        {notification && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-3 z-50 animate-bounce-in">
            <div className="bg-green-500 rounded-full p-0.5">
              <Check size={12} strokeWidth={3} />
            </div>
            <span className="text-sm font-medium">{notification}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
