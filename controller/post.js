const {Post, Category, User} = require("../models")
const fs = require('fs-extra')
const path = require('path')

const generateSlug = (title) => {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-')
}

const addPost = async (req, res, next) => {
    try {
        const {title, content, excerpt, category, tags, status} = req.body
        const {_id} = req.user
        const featuredImage = req.file ? req.file.path : null

        // Check if category exists
        const categoryExists = await Category.findById(category)
        if (!categoryExists) {
            res.code = 404
            throw new Error("Category not found")
        }

        // Generate unique slug
        let slug = generateSlug(title)
        const existingPost = await Post.findOne({slug})
        if (existingPost) {
            slug = slug + '-' + Date.now()
        }

        const newPost = new Post({
            title,
            content,
            excerpt,
            slug,
            featuredImage,
            category,
            author: _id,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
            status: status || 'draft'
        })

        await newPost.save()
        await newPost.populate('category author', 'title name email')

        res.status(201).json({
            code: 201,
            status: true,
            message: "Post created successfully",
            data: {post: newPost}
        })
    } catch (error) {
        // Clean up uploaded file if error occurs
        if (req.file) {
            fs.removeSync(req.file.path)
        }
        next(error)
    }
}

const getAllPosts = async (req, res, next) => {
    try {
        const {page = 1, limit = 10, category, author, search} = req.query
        const query = {}

        if (category) query.category = category
        if (author) query.author = author
        if (search) {
            query.$or = [
                {title: {$regex: search, $options: 'i'}},
                {content: {$regex: search, $options: 'i'}}
            ]
        }

        const posts = await Post.find(query)
            .populate('category', 'title')
            .populate('author', 'name email')
            .sort({createdAt: -1})
            .limit(limit * 1)
            .skip((page - 1) * limit)

        const total = await Post.countDocuments(query)

        res.status(200).json({
            code: 200,
            status: true,
            message: "Posts retrieved successfully",
            data: {
                posts,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
                total
            }
        })
    } catch (error) {
        next(error)
    }
}

const getPublishedPosts = async (req, res, next) => {
    try {
        const {page = 1, limit = 10, category, search} = req.query
        const query = {status: 'published'}

        if (category) query.category = category
        if (search) {
            query.$or = [
                {title: {$regex: search, $options: 'i'}},
                {content: {$regex: search, $options: 'i'}}
            ]
        }

        const posts = await Post.find(query)
            .populate('category', 'title')
            .populate('author', 'name email')
            .sort({createdAt: -1})
            .limit(limit * 1)
            .skip((page - 1) * limit)

        const total = await Post.countDocuments(query)

        res.status(200).json({
            code: 200,
            status: true,
            message: "Published posts retrieved successfully",
            data: {
                posts,
                totalPages: Math.ceil(total / limit),
                currentPage: page,
                total
            }
        })
    } catch (error) {
        next(error)
    }
}

const getPostBySlug = async (req, res, next) => {
    try {
        const {slug} = req.params

        const post = await Post.findOne({slug})
            .populate('category', 'title')
            .populate('author', 'name email')
            .populate('comments.user', 'name')

        if (!post) {
            res.code = 404
            throw new Error("Post not found")
        }

        // Increment views
        post.views += 1
        await post.save()

        res.status(200).json({
            code: 200,
            status: true,
            message: "Post retrieved successfully",
            data: {post}
        })
    } catch (error) {
        next(error)
    }
}

const updatePost = async (req, res, next) => {
    try {
        const {id} = req.params
        const {title, content, excerpt, category, tags, status} = req.body
        const {_id} = req.user

        const post = await Post.findById(id)
        if (!post) {
            res.code = 404
            throw new Error("Post not found")
        }

        // Check if category exists (if provided)
        if (category) {
            const categoryExists = await Category.findById(category)
            if (!categoryExists) {
                res.code = 404
                throw new Error("Category not found")
            }
        }

        // Handle image update
        if (req.file) {
            // Remove old image if exists
            if (post.featuredImage) {
                fs.removeSync(post.featuredImage)
            }
            post.featuredImage = req.file.path
        }

        // Update slug if title changed
        if (title && title !== post.title) {
            let newSlug = generateSlug(title)
            const existingPost = await Post.findOne({slug: newSlug, _id: {$ne: id}})
            if (existingPost) {
                newSlug = newSlug + '-' + Date.now()
            }
            post.slug = newSlug
        }

        post.title = title || post.title
        post.content = content || post.content
        post.excerpt = excerpt || post.excerpt
        post.category = category || post.category
        post.tags = tags ? tags.split(',').map(tag => tag.trim()) : post.tags
        post.status = status || post.status

        await post.save()
        await post.populate('category author', 'title name email')

        res.status(200).json({
            code: 200,
            status: true,
            message: "Post updated successfully",
            data: {post}
        })
    } catch (error) {
        // Clean up uploaded file if error occurs
        if (req.file) {
            fs.removeSync(req.file.path)
        }
        next(error)
    }
}

const deletePost = async (req, res, next) => {
    try {
        const {id} = req.params

        const post = await Post.findById(id)
        if (!post) {
            res.code = 404
            throw new Error("Post not found")
        }

        // Remove featured image if exists
        if (post.featuredImage) {
            fs.removeSync(post.featuredImage)
        }

        await Post.findByIdAndDelete(id)

        res.status(200).json({
            code: 200,
            status: true,
            message: "Post deleted successfully"
        })
    } catch (error) {
        next(error)
    }
}

const likePost = async (req, res, next) => {
    try {
        const {id} = req.params
        const {_id} = req.user

        const post = await Post.findById(id)
        if (!post) {
            res.code = 404
            throw new Error("Post not found")
        }

        const isLiked = post.likes.includes(_id)
        if (isLiked) {
            post.likes = post.likes.filter(like => like.toString() !== _id.toString())
        } else {
            post.likes.push(_id)
        }

        await post.save()

        res.status(200).json({
            code: 200,
            status: true,
            message: isLiked ? "Post unliked" : "Post liked",
            data: {likesCount: post.likes.length}
        })
    } catch (error) {
        next(error)
    }
}

const addComment = async (req, res, next) => {
    try {
        const {id} = req.params
        const {comment} = req.body
        const {_id} = req.user

        if (!comment) {
            res.code = 400
            throw new Error("Comment is required")
        }

        const post = await Post.findById(id)
        if (!post) {
            res.code = 404
            throw new Error("Post not found")
        }

        post.comments.push({
            user: _id,
            comment,
            createdAt: new Date()
        })

        await post.save()
        await post.populate('comments.user', 'name')

        res.status(200).json({
            code: 200,
            status: true,
            message: "Comment added successfully",
            data: {comments: post.comments}
        })
    } catch (error) {
        next(error)
    }
}

module.exports = {
    addPost,
    getAllPosts,
    getPublishedPosts,
    getPostBySlug,
    updatePost,
    deletePost,
    likePost,
    addComment
}
