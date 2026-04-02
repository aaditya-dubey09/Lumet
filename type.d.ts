import type { ImageSourcePropType } from "react-native";

declare global {
    interface AppTab {
        name: string;
        title: string;
        icon: ImageSourcePropType;
    }

    interface TabIconProps {
        focused: boolean;
        icon: ImageSourcePropType;
    }

    interface Trending {
        id: string;
        image: string;
        title: string;
    }

    interface Blogs {
        id: string;
        image: string;
        title: string;
        Published: string;
        content: string;
        category?: string;
        tags?: string[];
    }

    interface BlogCardProps {
        item?: Trending;
        type: string;
        blogData?: Blogs;
    }

    interface ListHeadingProps {
        title: string;
    }
}

export { };