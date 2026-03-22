export class DatabaseClient {
  async query<T>(_sql: string, _params: unknown[] = []): Promise<T[]> {
    return [];
  }
}
