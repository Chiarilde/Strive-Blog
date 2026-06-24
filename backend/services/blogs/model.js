import { Schema, model } from "mongoose";
const blogsSchema = new Schema(
    {
        category: {
            type: String,
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        cover: {
            type: String,
            required: true,
        },

        author: {
            type: Schema.Types.ObjectId,
            ref: "Author",
        },
    },
    {
        collection: "blogs",
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

blogsSchema.virtual("comments", {
    ref: "Comments",
    localField: "_id",
    foreignField: "blog",
});

export default model("Blog", blogsSchema);
