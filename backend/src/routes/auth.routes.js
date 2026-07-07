const router = require('express').Router();
const { register, login, me, updateProfile } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.post('/register', register);
router.post('/login',    login);
router.get('/me',        authenticate, me);
router.patch('/profile', authenticate, upload.single('avatar'), updateProfile);

module.exports = router;