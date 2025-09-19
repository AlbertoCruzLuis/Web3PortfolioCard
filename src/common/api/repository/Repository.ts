export interface Repository<T, ID = number, CreateInput = Partial<T>> {
  create(item: CreateInput): Promise<T>;
  findFirstBy(filter: Partial<T>): Promise<T | null>;
  findManyBy(filter: Partial<T>): Promise<T[]>;
  update(id: ID, updates: Partial<T>): Promise<T | null>;
  delete(id: ID): Promise<T>;
  url: string;
}
