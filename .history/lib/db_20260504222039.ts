import Dexie, { Table } from 'dexie';

export interface Photo {
  id?: number;
  blob: Blob;
  createdAt: Date;
}

export class MyDatabase extends Dexie {
  photos!: Table<Photo>;

  constructor() {
    super('PhotoboothDB');
    this.version(1).stores({
      photos: '++id, createdAt'
    });
  }
}

export const db = new MyDatabase();