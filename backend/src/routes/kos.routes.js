const router = require('express').Router();
const { getAllKos, getKosById, createKos, updateKos, deleteKos, getMyKos } = require('../controllers/kos.controller');
const { authenticate, ownerOnly } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// Publik
router.get('/',    getAllKos);
router.get('/:id', getKosById);

// Owner only
router.get('/owner/my',    authenticate, ownerOnly, getMyKos);
router.post('/',           authenticate, ownerOnly, upload.single('coverImage'), createKos);
router.patch('/:id',       authenticate, ownerOnly, upload.single('coverImage'), updateKos);
router.delete('/:id',      authenticate, ownerOnly, deleteKos);

module.exports = router;
