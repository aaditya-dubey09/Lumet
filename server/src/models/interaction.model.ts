import mongoose from "mongoose";

// Bookmark Lists
export const bookmarkListSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    listName: {
        type: String,
        default: 'Reading List'
    },
    blogs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Blog'
    }]
});

bookmarkListSchema.index({ user: 1, listName: 1 }, { unique: true });
export const BookmarkList = mongoose.model('BookmarkList', bookmarkListSchema);

// Blog Likes
const LikeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    blog: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Blog',
        required: true
    }
}, { timestamps: true });

LikeSchema.index({ user: 1, blog: 1 }, { unique: true });
LikeSchema.index({ blog: 1, createdAt: -1 });
export const Like = mongoose.model('Like', LikeSchema);

// Comments
const commentsSchema = new mongoose.Schema({
    blog: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Blog',
        required: true
    },
    text: {
        type: String,
        required: true,
        trim: true
    },
    commentedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
}, { timestamps: true });

commentsSchema.index({ blog: 1, createdAt: 1 });
commentsSchema.index({ commentedBy: 1, createdAt: -1 });

export const Comment = mongoose.model('Comment', commentsSchema);

// Comment Likes
const LikeCommentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    comment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
        required: true
    }
}, { timestamps: true });

LikeCommentSchema.index({ user: 1, comment: 1 }, { unique: true });
LikeCommentSchema.index({ comment: 1, createdAt: -1 });
export const LikeComment = mongoose.model('LikeComment', LikeCommentSchema);

// Replies
const replySchema = new mongoose.Schema({
    comment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
        required: true
    },
    text: {
        type: String,
        required: true,
        trim: true
    },
    repliedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
}, { timestamps: true });

replySchema.index({ comment: 1, createdAt: 1 });

export const Reply = mongoose.model('Reply', replySchema);

// Reply Likes
const LikeReplySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reply: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Reply',
        required: true
    }
}, { timestamps: true });

LikeReplySchema.index({ user: 1, reply: 1 }, { unique: true });
LikeReplySchema.index({ reply: 1, createdAt: -1 });
export const LikeReply = mongoose.model('LikeReply', LikeReplySchema);
