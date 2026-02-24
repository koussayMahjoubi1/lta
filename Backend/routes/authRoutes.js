const express = require("express");
const router = express.Router();
const {authValidator} = require("../middlewares/validators")
const {authController} = require("../controllers/");
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/register',authValidator.validateRegister, authController.register);
router.post('/login',authValidator.validateLogin, authController.login);
router.post('/forgot-password', authController.requestPasswordReset);
router.post('/reset-password/:token',authController.resetPassword);
router.get('/verify-email/:token',authValidator.validateVerifyEmail, authController.verifyEmail);
router.get('/check-email',authValidator.validateCheckEmail, authController.checkUniqueEmail);
router.get('/check-username',authValidator.validateCheckUsername, authController.checkUniqueUsername)

module.exports = router;
