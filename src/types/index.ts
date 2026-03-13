export interface Experience {
  id?: number;
  companyId: number;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Company {
  id?: number;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Settings {
  id?: number;
  apiKey: string;
  apiBaseUrl: string;
  model: string;
}
