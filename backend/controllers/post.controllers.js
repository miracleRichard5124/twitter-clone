import Notification from "../models/notification.model.js";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import { v2 as cloudinary } from "cloudinary";

export const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 }).populate({
            path: "user",
            select: "-password"
        })
            .populate({
                path: "comments.user",
                select: "-password"
            });

        if (posts.length === 0) {
            return res.status(200).json({ success: true, data: [] });
        }

        res.status(200).json({ success: true, data: posts });
    } catch (error) {
        console.error("Error in the getAll Posts Controller: ", error);
        res.status(500).json({ success: false, message: "internal Server Error" });
    }
};

export const createPost = async (req, res) => {
    try {
        const userId = req.user._id.toString();
        const { text } = req.body;
        let { img } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if ((!text || text.trim() === "") && (!img || img.trim() === "")) {
            return res.status(400).json({
                success: false,
                message: "Post must contain text or image"
            });
        }

        if (img) {
            try {
                // Basic validation (optional but useful)
                if (typeof img !== "string" || img.trim() === "") {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid image input"
                    });
                }

                const uploadedResponse = await cloudinary.uploader.upload(img);

                if (!uploadedResponse || !uploadedResponse.secure_url) {
                    return res.status(400).json({
                        success: false,
                        message: "Image upload failed"
                    });
                }

                img = uploadedResponse.secure_url;

            } catch (error) {
                console.error("Cloudinary upload error:", error.message);

                return res.status(400).json({
                    success: false,
                    message: "Invalid or unreachable image"
                });
            }
        }

        const newPost = new Post({
            user: userId,
            text,
            img
        });

        await newPost.save();
        res.status(201).json({ success: true, newPost })
    } catch (error) {
        console.error("Error in the createPost controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, message: "You are not authorized to delete this post" });
        }

        if (post.img) {
            const imgId = post.img.split("/").pop().split(".")[0];
            try {
                await cloudinary.uploader.destroy(imgId);
            } catch (err) {
                console.error("Cloudinary delete failed:", err.message);
            }
        }

        await Post.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: "Post deleted successfully" });
    } catch (error) {
        console.error("Error in deletePost Controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" })
    }
};

export const commentOnPost = async (req, res) => {
    try {
        const { text } = req.body;
        const postId = req.params.id;
        const userId = req.user._id;

        if (!text || text.trim() === "") {
            return res.status(400).json({ success: false, message: "Text cannot be empty" })
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" })
        }

        const comment = { user: userId, text };
        post.comments.push(comment);
        await post.save();

        res.status(200).json({ success: true, message: "comment succeefully added", data: post })
    } catch (error) {
        console.error("Error in the commentOnPost Controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" })
    }

};

export const likeUnlikePost = async (req, res) => {
    try {
        const userId = req.user._id;
        const { id: postId } = req.params;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found" });
        }

        const userLikedPost = post.likes.includes(userId);

        if (userLikedPost) {
            await Post.updateOne({ _id: postId }, { $pull: { likes: userId } });
            await User.updateOne({ _id: userId }, { $pull: { likedPosts: postId } });
        } else {
            await Post.updateOne({ _id: postId }, { $push: { likes: userId } });
            await User.updateOne({ _id: userId }, { $push: { likedPosts: postId } });

            const notification = new Notification({
                from: userId,
                to: post.user,
                type: "like"
            });

            await notification.save();

            res.status(200).json({ success: true, message: "Post liked successfully" })
        }
    } catch (error) {
        console.error("Error in likeUnlikePost Controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const getLikedPosts = async (req, res) => {
    const userId = req.params.id;

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const likedPosts = await Post.find({ _id: { $in: user.likedPosts } })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            });

        res.status(200).json({ success: true, data: likedPosts });
    } catch (error) {
        console.error("Error in the getLikePosts Controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

export const getFollowingPosts = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId).select("following");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (!user.following || user.following.length === 0) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        const followingPosts = await Post.find({ user: { $in: user.following } })
            .sort({ createdAt: -1 })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            });

        res.status(200).json({ success: true, data: followingPosts });
    } catch (error) {
        console.error("Error in getFollowingPosts Controller: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    };
};

export const getUserPosts = async (req, res) => {
    try {
        const { username } = req.params;

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const posts = await Post.find({ user: user._id })
            .sort({ createdAt: -1 })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            });

        res.status(200).json({ success: true, data: posts });
    } catch (error) {
        console.error("Error in getUserPosts: ", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};