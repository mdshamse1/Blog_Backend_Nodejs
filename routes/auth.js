const express = require("express");
const router = express.Router();
const { authController } = require("../controller");
const {signupValidator, signinValidator, emailValidator,verifyUserValitator,recoverPasswordValidator,chagnePasswordValidator, updateProfileValidator} = require("../validators/auth")
const validate = require("../validators/validate")
const isAuth = require("../middlewares/isAuth");
const { updateProfile } = require("../controller/auth");

router.post("/signup",signupValidator,validate, authController.singup)
router.post("/sigin", signinValidator,validate, authController.signin)
router.post("/send-verification-email",emailValidator, validate, authController.verifyCode)
router.post("/verify-user",verifyUserValitator, validate, authController.verifyUser)
router.post("/forgot-password-code",emailValidator,validate, authController.forgotPasswordCode)
router.post("/recover-password",recoverPasswordValidator, validate, authController.recoverPassword)

router.put("/change-password", chagnePasswordValidator, validate, isAuth, authController.changePassword)

router.put("/update-profile", isAuth, updateProfileValidator , validate,  authController.updateProfile)
module.exports = router;