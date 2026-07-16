import { icons } from "./icons";
import images from "./images";

export const tabs: AppTab[] = [
    { name: "index", title: "Home", icon: icons.home, activeIcon: icons.homeFill },
    { name: "search", title: "Search", icon: icons.search, activeIcon: icons.searchFill },
    { name: "create", title: "Create", icon: icons.add, activeIcon: icons.add },
    { name: "library", title: "Library", icon: icons.library, activeIcon: icons.libraryFill },
    { name: "profile", title: "Profile", icon: images.avatar, activeIcon: images.avatar },
];