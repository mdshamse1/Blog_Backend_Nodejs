const express = require("express")
const router = express.Router()
const {postController} = require("../controller")
const {addPostValidator, updatePostValidator, idValidator} = require("../validators/post")
const validate = require("../validators/validate")
const isAuth = require("../middlewares/isAuth")
const isAdmin = require("../middlewares/isAdmin")
const {upload} = require("../middlewares")

// Public routes
router.get("/", postController.getAllPosts)
router.get("/published", postController.getPublishedPosts)
router.get("/:slug", postController.getPostBySlug)

// Protected routes
router.post("/", isAuth, isAdmin, upload.single('featuredImage'), addPostValidator, validate, postController.addPost)
router.put("/:id", isAuth, isAdmin, upload.single('featuredImage'), idValidator, updatePostValidator, validate, postController.updatePost)
router.delete("/:id", isAuth, isAdmin, idValidator, validate, postController.deletePost)

// User interactions
router.post("/:id/like", isAuth, idValidator, validate, postController.likePost)
router.post("/:id/comment", isAuth, idValidator, validate, postController.addComment)

module.exports = router
