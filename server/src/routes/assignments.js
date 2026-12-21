import { Router } from 'express';
import { HttpError, validateAssignment, validateId } from '../validation.js';

export function assignmentRoutes(repository) {
  const router = Router();
  const found = value => {
    if (!value) throw new HttpError(404, 'Assignment not found.');
    return value;
  };
  router.param('id', (req, res, next, id) => {
    try { validateId(id); next(); } catch (error) { next(error); }
  });
  router.get('/', async (req, res) => res.json(await repository.list()));
  router.get('/:id', async (req, res) => res.json(found(await repository.get(req.params.id))));
  router.post('/', async (req, res) => {
    res.status(201).json(await repository.create(validateAssignment(req.body)));
  });
  router.patch('/:id', async (req, res) => {
    res.json(found(await repository.update(req.params.id, validateAssignment(req.body, true))));
  });
  router.delete('/:id', async (req, res) => {
    found(await repository.remove(req.params.id));
    res.status(204).end();
  });
  return router;
}
