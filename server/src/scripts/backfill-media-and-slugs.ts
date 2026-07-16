import 'dotenv/config';
import { connectDB } from '../configs/db.config.js';
import Blog from '../models/blogs.model.js';
import User from '../models/user.model.js';
import { createUniqueSlug } from '../utils/format.utility.js';

const toImageObject = (value: any, fallbackPublicId: string) => {
    if (!value) {
        return null;
    }

    if (typeof value === 'string') {
        return {
            url: value,
            public_id: fallbackPublicId,
        };
    }

    if (value?.url) {
        return {
            url: value.url,
            public_id: value.public_id ?? fallbackPublicId,
        };
    }

    return null;
};

const run = async () => {
    await connectDB();

    const blogsWithoutSlug = await Blog.find({
        $or: [
            { slug: { $exists: false } },
            { slug: null },
            { slug: '' },
        ],
    });

    for (const blog of blogsWithoutSlug) {
        blog.slug = await createUniqueSlug(blog.title);

        if (typeof blog.coverImage === 'string') {
            blog.coverImage = {
                url: blog.coverImage,
                public_id: `legacy-blog-cover-${blog._id}`,
            } as any;
        }

        await blog.save();
    }

    const users = await User.find({});

    for (const user of users) {
        const avatar = toImageObject((user as any).avatar, `legacy-avatar-${user._id}`);

        if (avatar) {
            (user as any).avatar = avatar;
        }

        if ((user as any).notificationSettings?.newStories !== undefined) {
            delete (user as any).notificationSettings.newStories;
        }

        await user.save();
    }

    console.log('Migration complete: backfilled blog slugs, normalized legacy image fields, and removed story-only notification flags.');
    process.exit(0);
};

void run().catch((error) => {
    console.error('Migration failed', error);
    process.exit(1);
});