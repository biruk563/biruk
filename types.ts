export interface FileAnalysis {
  title: string;
  summary: string;
  tags: string[];
  safe: boolean;
  magicDescription?: string;
}

export interface FileItem {
  id: string;
  originalName: string;
  size: number;
  type: string; // MIME type
  previewUrl?: string; // For images
  textContent?: string; // For text files
  analysis?: FileAnalysis;
  uploadedAt: number;
  status: 'uploading' | 'analyzing' | 'ready' | 'error';
}

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}

export enum FileTypeCategory {
  IMAGE = 'image',
  TEXT = 'text',
  CODE = 'code',
  OTHER = 'other'
}