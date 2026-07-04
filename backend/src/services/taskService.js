const { v4: uuidv4 } = require('uuid');
const taskRepository = require('../repositories/taskRepository');
const encryptionService = require('./encryptionService');

async function getTasks(userId) {
  return taskRepository.findAllByUser(userId);
}

async function getAllTasks() {
  return taskRepository.findAll();
}

async function createTask(userId, title) {
  return taskRepository.create({
    id: uuidv4(),
    user_id: userId,
    title,
    status: 'pending',
    created_at: new Date().toISOString(),
    completed_at: null,
  });
}

async function completeTask(taskId, user, token) {
  const task = taskRepository.findById(taskId);
  if (!task) {
    const err = new Error('Task not found');
    err.status = 404;
    throw err;
  }
  if (task.user_id !== user.sub) {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }
  if (task.status === 'completed') {
    const err = new Error('Task already completed');
    err.status = 409;
    throw err;
  }

  const completedAt = new Date().toISOString();
  taskRepository.markComplete(taskId, completedAt);

  const payload = {
    event_type: 'task_completed',
    task_id: task.id,
    user_id: user.sub,
    username: user.preferred_username,
    title: task.title,
    completed_at: completedAt,
  };

  let ciphertext;
  try {
    ciphertext = await encryptionService.encryptPayload(payload);
  } catch (err) {
    console.error('[integration] Failed to encrypt event via Vault:', err.message);
    return taskRepository.findById(taskId);
  }

  try {
    await sendToSistemaB(ciphertext, token);
  } catch (err) {
    console.error('[integration] Failed to send event to Sistema B:', err.message);
  }

  return taskRepository.findById(taskId);
}

async function sendToSistemaB(ciphertext, token) {
  const url = `${process.env.SISTEMA_B_URL}/api/integration/receive`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ciphertext }),
  });

  if (!res.ok) {
    console.error(`[integration] Sistema B responded ${res.status}`);
  }
}

async function deleteTask(taskId, userId) {
  const task = taskRepository.findById(taskId);
  if (!task) {
    const err = new Error('Task not found');
    err.status = 404;
    throw err;
  }
  if (task.user_id !== userId) {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }
  taskRepository.remove(taskId);
}

module.exports = { getTasks, getAllTasks, createTask, completeTask, deleteTask };
