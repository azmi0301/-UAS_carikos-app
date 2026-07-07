const router = require('express').Router();
const { sendRequest, respondRequest, getMyRequests, getIncomingRequests } = require('../controllers/request.controller');
const { authenticate, ownerOnly } = require('../middleware/auth.middleware');

router.post('/',                        authenticate, sendRequest);
router.get('/my',                       authenticate, getMyRequests);
router.get('/incoming',                 authenticate, ownerOnly, getIncomingRequests);
router.patch('/:id/respond',            authenticate, ownerOnly, respondRequest);

module.exports = router;
