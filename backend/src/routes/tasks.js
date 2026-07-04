const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const taskController = require('../controllers/taskController');

router.use(auth);

router.get('/all', requireAdmin, taskController.listAll);
router.get('/', taskController.list);
router.post('/', taskController.create);
router.patch('/:id/complete', taskController.complete);
router.delete('/:id', taskController.remove);

module.exports = router;
