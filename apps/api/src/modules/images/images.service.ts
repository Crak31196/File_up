export class ImagesService {
  async execute(): Promise<{ module: string; ok: boolean }> {
    return { module: 'images', ok: true };
  }
}
