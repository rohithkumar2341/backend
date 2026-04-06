const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const auth = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.get('/me', auth, userController.getMe);
router.put('/me', auth, userController.updateMe);
router.post('/me/photo', auth, upload.single('photo'), userController.uploadPhoto);
router.get('/:userId', auth, userController.getProfile);
router.post('/follow/:ngoId', auth, userController.followNGO);
router.delete('/unfollow/:ngoId', auth, userController.unfollowNGO);

module.exports = router;
