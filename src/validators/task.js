const { z } = require('zod');

const title = z.string().trim().min(1, 'Title is required').max(100, 'Title must be at most 100 characters');
const description = z.string().trim().optional();
const isCompleted = z.boolean().optional();
const dueDate = z.string().refine((value) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value) && !Number.isNaN(Date.parse(value)), 'Due date must be an ISO 8601 timestamp').nullable().optional();
const createTaskSchema = z.object({ title, description, isCompleted, dueDate }).strict();
const updateTaskSchema = z.object({ title: title.optional(), description, isCompleted, dueDate }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field must be provided');
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Task id must be a 24-character MongoDB ObjectId');

function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    const error = new Error('Request validation failed');
    error.status = 400;
    error.details = result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message }));
    throw error;
  }
  return result.data;
}
module.exports = { createTaskSchema, updateTaskSchema, idSchema, parse };
