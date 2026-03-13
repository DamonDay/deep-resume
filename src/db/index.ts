import Dexie, { Table } from 'dexie';
import { Company, Experience, Settings } from '../types';

class ResumeDatabase extends Dexie {
  companies!: Table<Company>;
  experiences!: Table<Experience>;
  settings!: Table<Settings>;

  constructor() {
    super('ResumeDB');
    this.version(1).stores({
      companies: '++id, name, createdAt, updatedAt',
      experiences: '++id, companyId, title, createdAt, updatedAt',
      settings: '++id',
    });
  }
}

export const db = new ResumeDatabase();
