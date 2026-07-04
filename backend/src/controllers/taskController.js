const taskService = require('../services/taskService');

async function list(req, res, next) {
  try {
    const tasks = await taskService.getTasks(req.auth.sub);
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

async function listAll(req, res, next) {
  try {
    const tasks = await taskService.getAllTasks();
    res.json({ tasks, total: tasks.length });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { title } = req.body;
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title is required' });
    }
    const task = await taskService.createTask(req.auth.sub, title.trim());
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

async function complete(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const task = await taskService.completeTask(req.params.id, req.auth, token);
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await taskService.deleteTask(req.params.id, req.auth.sub);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, listAll, create, complete, remove };
