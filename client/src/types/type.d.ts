import type { ImageSourcePropType } from "react-native";

declare global {
    interface AppTab {
        name: string;
        title: string;
        icon: ImageSourcePropType;
        activeIcon?: ImageSourcePropType;
    }

    interface TabIconProps {
        focused: boolean;
        icon: ImageSourcePropType;
        activeIcon?: ImageSourcePropType;
    }

    interface Trending {
        id: string;
        image: string;
        title: string;
    }

    interface Blogs {
        id: string;
        authorId?: string;
        author: string;
        username: string;
        authorImage?: string;
        authorBio?: string;
        image: string;
        title: string;
        Published: string;
        content: string;
        category?: string;
        tags?: string[];
    }

    interface Users {
        id: string;
        name: string;
        username: string;
        image: string;
        bio: string;
    }

    interface User {
        id: string;
        email: string;
        fullName: string;
        username: string;
        image?: string;
        bio?: string;
        isVerified?: boolean;
    }

    interface BlogCardProps {
        item?: Trending;
        type: string;
        blogData?: Blogs;
        readingTime?: number;
        onPress?: () => void;
    }

    interface ListHeadingProps {
        title: string;
    }
}

export { };
