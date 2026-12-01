const Router = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/middleware')
const router = new Router();

router.post('/create', userController.create)
router.post('/login', userController.login)
router.get('/', userController.getAll)
router.get('/check', authMiddleware, userController.check)

module.exports = router