const mongoose = require("mongoose")

const postSchema = mongoose.Schema({
    title: {type: String, required: true},
    content: {type: String, required: true},
    excerpt: {type: String, required: true},
    slug: {type: String, required: true, unique: true},
    featuredImage: {type: String}, // path to image file
    category: {type: mongoose.Types.ObjectId, ref: "category", required: true},
    author: {type: mongoose.Types.ObjectId, ref: "user", required: true},
    tags: [{type: String}],
    status: {type: String, enum: ['draft', 'published'], default: 'draft'},
    views: {type: Number, default: 0},
    likes: [{type: mongoose.Types.ObjectId, ref: "user"}],
    comments: [{
        user: {type: mongoose.Types.ObjectId, ref: "user"},
        comment: String,
        createdAt: {type: Date, default: Date.now}
    }]
}, {timestamps: true})

const Post = mongoose.model("post", postSchema)
module.exports = Post
