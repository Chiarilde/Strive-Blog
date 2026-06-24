import { Router } from "express";
import createHttpError from "http-errors";
import Blog from "./model.js";
import Comment from "../comments/model.js";
import q2m from "query-to-mongo";
import cloudinaryUploader from "../../config/index.js";
import { JWTAuthMiddleware } from "../../lib/auth/index.js";
export const blogRoute = Router();

blogRoute.get("/", async (req, res, next) => {
    try {
        let { criteria } = q2m(req.query);
        console.log(criteria);
        let blogs = await Blog.find(criteria)
            .populate({
                path: "author",
                select: ["name", "lastName", "avatar"],
            })
            .populate({
                path: "comments",
                populate: {
                    path: "author",
                    model: "Author",
                    select: ["name", "lastName", "avatar"],
                },
            });
        res.send(blogs);
    } catch (error) {
        next(error);
    }
});

blogRoute.get("/:id", async (req, res, next) => {
    try {
        let blog = await Blog.findById(req.params.id)
            .populate({
                path: "author",
                select: ["name", "lastName", "avatar"],
            })
            .populate({
                path: "comments",
                populate: {
                    path: "author",
                    model: "Author",
                    select: ["name", "lastName", "avatar"],
                },
            });
        res.send(blog);
    } catch (error) {
        next(error);
    }
});

blogRoute.get("/:id/comments", JWTAuthMiddleware, async (req, res, next) => {
    try {
        let comments = await Comment.find({
            blog: req.params.id,
        }).populate({
            path: "author",
            model: "Author",
            select: ["name", "lastName", "avatar"],
        });
        res.send(comments);
    } catch (error) {
        next(error);
    }
});

blogRoute.get(
    "/:id/comments/:commentId",
    JWTAuthMiddleware,
    async (req, res, next) => {
        try {
            let comments = await Comment.find({
                blog: req.params.id,
                _id: req.params.commentId,
            }).populate({
                path: "author",
                model: "Author",
                select: ["name", "lastName", "avatar"],
            });
            res.send(comments);
        } catch (error) {
            next(error);
        }
    },
);

blogRoute.put("/:id", JWTAuthMiddleware, async (req, res, next) => {
    try {
        let blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        });
        res.send(blog);
    } catch (error) {
        next(error);
    }
});

blogRoute.put(
    "/:id/comments/:commentId",
    JWTAuthMiddleware,
    async (req, res, next) => {
        try {
            let comment = await Comment.findOneAndUpdate(
                {
                    blog: req.params.id,
                    _id: req.params.commentId,
                },
                req.body,
                { new: true },
            ).populate({
                path: "author",
                model: "Author",
                select: ["name", "lastName", "avatar"],
            });
            res.send(comment);
        } catch (error) {
            next(error);
        }
    },
);
blogRoute.patch(
    "/:id/cover",
    JWTAuthMiddleware,
    cloudinaryUploader,
    async (req, res, next) => {
        try {
            let updated = await Blog.findByIdAndUpdate(
                req.params.id,
                { cover: req.file.path },
                { new: true },
            );
            res.send(updated);
        } catch (error) {
            next(error);
        }
    },
);
blogRoute.delete("/:id", JWTAuthMiddleware, async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return next(createHttpError(404, "Blog not found"));
        }

        if (!blog.author || blog.author.toString() !== req.user._id) {
            return next(
                createHttpError(403, "You can only delete your own articles"),
            );
        }
        await Blog.deleteOne({ _id: req.params.id });

        await Comment.deleteMany({ blog: req.params.id });
        res.sendStatus(204);
    } catch (error) {
        next(error);
    }
});

blogRoute.delete(
    "/:id/comments/:commentId",
    JWTAuthMiddleware,
    async (req, res, next) => {
        try {
            await Comment.findOneAndDelete({
                blog: req.params.id,
                _id: req.params.commentId,
            });
            res.sendStatus(204);
        } catch (error) {
            next(error);
        }
    },
);

blogRoute.post("/", JWTAuthMiddleware, async (req, res, next) => {
    try {
        let blog = await Blog.create({ ...req.body, author: req.user._id });
        res.send(blog);
    } catch (error) {
        next(error);
    }
});

blogRoute.post("/:id", JWTAuthMiddleware, async (req, res, next) => {
    try {
        await Comment.create({
            ...req.body,
            blog: req.params.id,
            author: req.user._id,
        });
        let post = await Blog.findById(req.params.id).populate({
            path: "comments",
            populate: {
                path: "author",
                model: "Author",
                select: ["name", "lastName", "avatar"],
            },
        });
        res.send(post);
    } catch (error) {
        next(error);
    }
});
