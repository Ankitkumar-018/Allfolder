const router = require('express').Router();
const { superAuth } = require('../middleware/superAuth');
const {
  superLogin,
  superSetup,
  getDashboard,
  getAllAdmins,
  getAdminDetail,
} = require('../controllers/superController');

// Public routes
router.post('/login', superLogin);
router.post('/setup', superSetup);

// Protected by superAuth
router.get('/dashboard', superAuth, getDashboard);
router.get('/admins', superAuth, getAllAdmins);
router.get('/admins/:adminId', superAuth, getAdminDetail);

module.exports = router;
