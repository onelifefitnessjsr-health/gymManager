import express from "express";
import * as authController from "../controllers/authController.js";
import { adminRecovery, memberRecovery } from "../controllers/passwordController.js";
import { memberPhoto } from "../middleware/multer.js";
import { requireMemberPortal } from "../middleware/memberPortal.js";
import { localDevelopment, localSetupEnabled, requireLocalBrowser, setupStatus, createLocalAdmin } from "../controllers/localAdminController.js";

const router = express.Router();

if (localSetupEnabled(process.env)) {
  router.route("/local-admin").all(requireLocalBrowser).get(setupStatus).post(createLocalAdmin);
}

// Login route
router.post("/login", authController.login);

// Legacy email signup is only available for local development without first-run setup.
if (localDevelopment(process.env) && !localSetupEnabled(process.env)) {
  router.post("/signup", requireLocalBrowser, authController.signup);
  router.post("/verify-otp", requireLocalBrowser, authController.otpVerification);
}

// Reset password: send OTP
router.post("/reset-password", adminRecovery.resetPassword);

// Reset password: verify OTP
router.post("/reset-password/verify-otp", adminRecovery.resetPswdOTP);

// Change password (after OTP verification)
router.post("/change-password", adminRecovery.changePassword);

// Reset password for User
router.post("/user-reset-password", requireMemberPortal, memberRecovery.resetPassword);

// Reset password OTP for User
router.post("/user-reset-password-otp", requireMemberPortal, memberRecovery.resetPswdOTP);

// Change password for User
router.post("/user-change-password", requireMemberPortal, memberRecovery.changePassword);

// Check if user is authenticated
router.get("/is-authenticated", authController.isAuthenticated);

// User register route
router.post("/user-register", memberPhoto(7), authController.userRegister);

// User login route
router.post("/user-login", requireMemberPortal, authController.userLogin);

// Logout route
router.post("/logout", authController.logout);

export default router;
