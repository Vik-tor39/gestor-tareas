const db = require('../db');

function findAllByUser(userId) {
  const { tasks } = db.read();
  return tasks
    .filter((t) => t.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function findById(id) {
  const { tasks } = db.read();
  return tasks.find((t) => t.id === id) || null;
}

function findAll() {
  const { tasks } = db.read();
  return tasks.slice().sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function create(task) {
  const data = db.read();
  data.tasks.push(task);
  db.write(data);
  return task;
}

function markComplete(id, completedAt) {
  const data = db.read();
  const task = data.tasks.find((t) => t.id === id);
  if (task) {
    task.status = 'completed';
    task.completed_at = completedAt;
    db.write(data);
  }
}

function remove(id) {
  const data = db.read();
  data.tasks = data.tasks.filter((t) => t.id !== id);
  db.write(data);
}

module.exports = { findAllByUser, findAll, findById, create, markComplete, remove };
