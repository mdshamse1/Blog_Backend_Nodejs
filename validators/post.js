const {check, param} = require("express-validator")
const mongoose = require("mongoose")

const addPostValidator = [
    check("title").notEmpty().withMessage("Title is required"),
    check("content").notEmpty().withMessage("Content is required"),
    check("excerpt").notEmpty().withMessage("Excerpt is required"),
    check("category").notEmpty().withMessage("Category is required")
        .custom(async(category) => {
            if(category && !mongoose.Types.ObjectId.isValid(category)){
                throw "Invalid category id"
            }
        })
]

const updatePostValidator = [
    check("category").optional().custom(async(category) => {
        if(category && !mongoose.Types.ObjectId.isValid(category)){
            throw "Invalid category id"
        }
    })
]

const idValidator = [
    param("id").custom(async(id) => {
        if(id && !mongoose.Types.ObjectId.isValid(id)){
            throw "Invalid post id"
        }
    })
]

module.exports = {addPostValidator, updatePostValidator, idValidator}
