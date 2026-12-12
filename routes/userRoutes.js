const express = require('express');
const router = express.Router();

const { Login, Register, ChangePassword } = require('../controllers/userControllers');
const rateLimit = require('../middlewares/rateLimiter');
const { middleware } = require('../middlewares/Authmiddleware');

router.post('/login', rateLimit, Login);
router.post('/register', rateLimit, Register);
router.post('/change-password', middleware, ChangePassword);

module.exports = router;
