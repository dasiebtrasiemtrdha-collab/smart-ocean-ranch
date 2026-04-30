import { patrolRepository } from '../repositories/index.js';
import { emitEvent } from '../socket.js';
import { notFound } from '../utils/httpError.js';

export const patrolService = {
  list(filters: { areaId?: string; status?: string }) {
    return patrolRepository.findMany({
      ...(filters.areaId ? { areaId: filters.areaId } : {}),
      ...(filters.status ? { status: filters.status } : {})
    });
  },

  async get(id: string) {
    const task = await patrolRepository.findById(id);
    if (!task) throw notFound('巡检任务不存在');
    return task;
  },

  async create(input: {
    name: string;
    areaId: string;
    content: string;
    plannedTime: Date;
    status?: string;
    executor: string;
    description?: string;
  }) {
    const task = await patrolRepository.create({
      ...input,
      status: input.status ?? 'pending'
    });
    emitEvent('patrol:update', task);
    return task;
  },

  async update(id: string, input: Record<string, unknown>) {
    await this.get(id);
    const task = await patrolRepository.update(id, input);
    emitEvent('patrol:update', task);
    return task;
  },

  async updateStatus(id: string, status: string) {
    return this.update(id, { status });
  },

  async remove(id: string) {
    await this.get(id);
    await patrolRepository.remove(id);
    emitEvent('patrol:update', { id, deleted: true });
    return { id };
  }
};
