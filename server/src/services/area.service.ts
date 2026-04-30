import { areaRepository } from '../repositories/index.js';
import { notFound } from '../utils/httpError.js';

export const areaService = {
  list() {
    return areaRepository.findMany();
  },

  async get(id: string) {
    const area = await areaRepository.findById(id);
    if (!area) throw notFound('养殖区不存在');
    return area;
  },

  create(input: {
    id?: string;
    name: string;
    type: string;
    cageCount: number;
    species: string;
    fishStock: number;
    location: string;
    waterBody?: number;
    feedPoints?: number;
    status?: string;
  }) {
    return areaRepository.create({
      id: input.id ?? `area-${Date.now()}`,
      name: input.name,
      type: input.type,
      cageCount: input.cageCount,
      species: input.species,
      fishStock: input.fishStock,
      location: input.location,
      waterBody: input.waterBody ?? 0,
      feedPoints: input.feedPoints ?? 0,
      status: input.status ?? 'normal'
    });
  },

  async update(id: string, input: Record<string, unknown>) {
    await this.get(id);
    return areaRepository.update(id, input);
  },

  async remove(id: string) {
    await this.get(id);
    await areaRepository.remove(id);
    return { id };
  }
};
