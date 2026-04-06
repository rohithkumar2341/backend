const express = require('express');
const router = express.Router();
const ngoController = require('../controllers/ngo.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const upload = require('../middleware/upload.middleware');

router.get('/:ngoId', auth, ngoController.getNGO);

// The following routes require the user to be authenticated and have the 'ngo' role
router.put('/me', auth, role('ngo'), ngoController.updateMe);
router.post('/me/logo', auth, role('ngo'), upload.single('logo'), ngoController.uploadLogo);

module.exports = router;
