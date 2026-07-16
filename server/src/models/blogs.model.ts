import mongoose from 'mongoose';

const blogsSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    content: { type: String, required: true },
    summary: { type: String, trim: true },
    coverImage: {
        url: {
            type: String,
            required: true
        },
        public_id: {
            type: String,
            required: true
        }
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    category: {
        type: String,
        required: true,
        trim: true,
    }, // For internal categorization (e.g., "Tech", "Lifestyle")
    tags: {
        type: [String],
        required: true,
        trim: true,
    }, // User-defined tags (e.g., "#JavaScriptProject", "#Travel")
    views: { type: Number, default: 0 }
}, { timestamps: true });

blogsSchema.index({ status: 1, createdAt: -1 });
blogsSchema.index({ author: 1, status: 1, createdAt: -1 });
blogsSchema.index({ category: 1, status: 1, createdAt: -1 });
blogsSchema.index({ title: 'text', content: 'text', summary: 'text', category: 'text', tags: 'text' });

export default mongoose.model('Blog', blogsSchema);
