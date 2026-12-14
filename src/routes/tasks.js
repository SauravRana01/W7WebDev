const express = require('express');
const Task = require('../models/task');
const asyncHandler = require('../middleware/async-handler');
const { HttpError } = require('../middleware/errors');
const { createTaskSchema, updateTaskSchema, idSchema, parse } = require('../validators/task');

const router = express.Router();
const findTask = async (id) => {
  const validId = parse(idSchema, id);
  const task = await Task.findById(validId);
  if (!task) throw new HttpError(404, 'Task not found');
  return task;
};

router.post('/', asyncHandler(async (req, res) => {
  const body = parse(createTaskSchema, req.body);
  const task = await Task.create({ ...body, dueDate: body.dueDate ?? undefined });
  res.location(`/api/tasks/${task.id}`).status(201).json({ data: task });
}));

router.get('/', asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.completed !== undefined) {
    if (req.query.completed !== 'true' && req.query.completed !== 'false') throw new HttpError(400, 'Query parameter completed must be true or false');
    filter.isCompleted = req.query.completed === 'true';
  }
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ data: tasks, meta: { count: tasks.length } });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.status(200).json({ data: await findTask(req.params.id) });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const body = parse(createTaskSchema, req.body);
  const task = await findTask(req.params.id);
  Object.assign(task, body);
  await task.save();
  res.status(200).json({ data: task });
}));

router.patch('/:id', asyncHandler(async (req, res) => {
  const body = parse(updateTaskSchema, req.body);
  const task = await findTask(req.params.id);
  Object.assign(task, body);
  await task.save();
  res.status(200).json({ data: task });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const task = await findTask(req.params.id);
  await task.deleteOne();
  res.status(204).end();
}));

module.exports = router;
