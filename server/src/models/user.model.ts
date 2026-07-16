import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        select: false,
    },
    avatar: {
        url: { type: String, required: true },
        public_id: { type: String, required: true }
    },
    bio: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
    isPrivate: { type: Boolean, default: false },
    analyticsEnabled: { type: Boolean, default: true },
    notificationSettings: {
        likes: { type: Boolean, default: true },
        comments: { type: Boolean, default: true },
        reposts: { type: Boolean, default: true },
        mentions: { type: Boolean, default: true },
        follows: { type: Boolean, default: true },
        newPosts: { type: Boolean, default: true },
    },
    pushTokens: [
        {
            token: { type: String, required: true },
            platform: {
                type: String,
                enum: ['ios', 'android', 'web'],
                required: true,
            },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    refreshTokens: [
        {
            token: { type: String, required: true },
            deviceType: {
                type: String,
                enum: ['web', 'mobile'],
                required: true
            },
            createdAt: { type: Date, default: Date.now }
        }
    ],
}, { timestamps: true });

// TODO: Etiher remove this commented block or use it
// userSchema.pre('save', async function (next) {
//     if (!this.isModified('password')) return next();
//     const hashedPassword = await bcrypt.hash(this.password, 10);
//     this.password = hashedPassword;
//     return next();
// });

export default mongoose.model('User', userSchema);