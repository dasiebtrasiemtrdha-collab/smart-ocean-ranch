import { videoRepository } from '../repositories/index.js';
import { notFound } from '../utils/httpError.js';

export const videoService = {
  list(filters: { areaId?: string }) {
    return videoRepository.findMany(filters.areaId ? { areaId: filters.areaId } : {});
  },

  async get(id: string) {
    const video = await videoRepository.findById(id);
    if (!video) throw notFound('视频源不存在');
    return video;
  },

  async update(id: string, input: Record<string, unknown>) {
    await this.get(id);
    return videoRepository.update(id, input);
  }
};
