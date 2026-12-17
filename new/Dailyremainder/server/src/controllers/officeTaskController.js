import { asyncHandler } from '../utils/asyncHandler.js';
import * as officeTaskService from '../services/officeTaskService.js';

export const list = asyncHandler(async (req, res) => {
  const tasks = await officeTaskService.listOfficeTasks(req.userId, req.query);
  res.json({ tasks });
});

export const create = asyncHandler(async (req, res) => {
  const task = await officeTaskService.createOfficeTask(req.userId, req.body);
  res.status(201).json({ task });
});

export const update = asyncHandler(async (req, res) => {
  const task = await officeTaskService.updateOfficeTask(req.userId, req.params.id, req.body);
  res.json({ task });
});

export const remove = asyncHandler(async (req, res) => {
  await officeTaskService.deleteOfficeTask(req.userId, req.params.id);
  res.status(204).send();
});
