const express = require("express")
const router = express.Router()
const {categoryController} = require("../controller")
const {addCategoryValidator, idValidator} = require("../validators/category")
const validate = require("../validators/validate")
const isAuth = require("../middlewares/isAuth")
const isAdmin = require("../middlewares/isAdmin")

// Public routes
router.get("/", categoryController.getAllCategories)
router.get("/:id", idValidator, validate, categoryController.getCategoryById)

// Protected routes
router.post("/", isAuth, isAdmin, addCategoryValidator, validate, categoryController.addCategory)
router.put("/:id", isAuth, isAdmin, idValidator, validate, categoryController.updateCategory)
router.delete("/:id", isAuth, isAdmin, idValidator, validate, categoryController.deleteCategory)

module.exports = router
