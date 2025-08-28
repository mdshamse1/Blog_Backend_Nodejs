const {check} = require("express-validator")
const validateEmail = require("./validateEmail")
const signupValidator = [
    check("name").notEmpty().withMessage("Name is required"),
    check("email").isEmail().withMessage("Not a valid email").notEmpty().withMessage("Email is required!"),
    check("password").isLength({min:6}).withMessage("should be min 6 char").notEmpty().withMessage("can not be empty")
]
const signinValidator = [
    check("email").isEmail().withMessage("Invalid email").notEmpty().withMessage("Email is required"),

    check("password").notEmpty().withMessage("password should not empty")
]
const emailValidator = [
    check("email").isEmail().withMessage("Invalid email").notEmpty().withMessage("Email is required")
]

const verifyUserValitator = [
    check("email").isEmail().withMessage("Invalid email").notEmpty().withMessage("Email is required"),
    check("code").notEmpty().withMessage("Code is required")
]

const recoverPasswordValidator = [
    check("email").isEmail().withMessage("Invalid email").notEmpty().withMessage("Email is required"),
    check("code").notEmpty().withMessage("Code is required"),
    check("password").isLength({min:6}).withMessage("should be min 6 char").notEmpty().withMessage("can not be empty")

]
const chagnePasswordValidator = [
    check("oldPassword").notEmpty().withMessage("Old password is required"),
    check("newPassword").notEmpty().withMessage("New password is required")
]

const updateProfileValidator = [
    check("email").custom(async(email)=>{
        if(email){
            const isvalidateEmail = validateEmail(email)
            if(!isvalidateEmail){
                throw new Error("Invalid email")
            }
        }
    })
]

module.exports = {signupValidator, signinValidator, emailValidator, verifyUserValitator, recoverPasswordValidator, chagnePasswordValidator, updateProfileValidator}