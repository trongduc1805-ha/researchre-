export interface User {
  id: number;
  username: string;
  fullName: string;
}

export enum DocumentGroup {
  DOCUMENTS = 'Tài Liệu',
  DATA = 'Dữ Liệu',
  ANALYSIS_RESULTS = 'Kết Quả Phân Tích',
}

export interface ProjectTask {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  owner: string[];
  description: string;
  dependencies: number[];
  userId?: number;
  status: 'Chưa bắt đầu' | 'Đang thực hiện' | 'Hoàn thành';
  documentGroup?: DocumentGroup;
  completedBy?: string[]; // Array of fullNames of users who completed their part
  submissions?: { userFullName: string; documentId: number; documentGroup: DocumentGroup }[];
}

export interface ProjectPlan {
  tasks: ProjectTask[];
}

export interface ProjectDocument {
  id: number;
  refId?: string; // Auto-generated reference ID (e.g., DOC-001)
  name: string;
  type: 'pdf' | 'docx' | 'txt' | 'png' | 'jpeg' | 'xls' | 'csv' | 'other';
  uploadDate: string;
  size: string;
  fileContent?: string; // Base64 content for backwards compatibility
  fileUrl?: string; // Vercel Blob URL
  downloadUrl?: string; // Vercel Blob download URL
  author?: string;
  userId?: number;
  source?: string;
  summaryText?: string;
  summaryFileContent?: string; // Base64 content for backwards compatibility
  summaryFileUrl?: string; // Vercel Blob URL for summary file
  summaryDownloadUrl?: string; // Vercel Blob download URL for summary file
  summaryFileName?: string;
  notes?: string;
  sourceDataSetIds?: number[]; // IDs of data sets used for this analysis
  modelDocumentIds?: number[]; // IDs of documents (models) used for this analysis
}

export interface ProjectDataSet {
  id: number;
  refId?: string; // Auto-generated reference ID (e.g., DATA-001)
  name: string;
  creationDate: string;
  recordCount: number;
  fileContent?: string; // Base64 content for backwards compatibility
  fileUrl?: string; // Vercel Blob URL
  downloadUrl?: string; // Vercel Blob download URL
  author?: string;
  userId?: number;
  source?: string;
  notes?: string;
}

export enum TabOption {
  DASHBOARD = 'Bảng Điều Khiển',
  MY_TASKS = 'Công Việc Của Tôi',
  DOCUMENTS = 'Tài Liệu',
  DATA = 'Dữ Liệu',
  ANALYSIS_RESULTS = 'Kết Quả Phân Tích',
  ROADMAP = 'Lộ Trình Dữ Liệu',
}

export interface ChatMessage {
  id: number;
  sender: 'user' | 'ai';
  text?: string;
  task?: Partial<ProjectTask>;
  isLoading?: boolean;
}