import activity from "@/assets/icons/activity.png";
import add from "@/assets/icons/add.png";
import back from "@/assets/icons/back.png";
import github from "@/assets/icons/github.png";
import home from "@/assets/icons/home.png";
import homeFill from "@/assets/icons/home-fill.png";
import menu from "@/assets/icons/menu.png";
import plus from "@/assets/icons/plus.png";
import search from "@/assets/icons/search.png";
import arrow from "@/assets/icons/arrow.png";
import filter from "@/assets/icons/filter.png";
import settings from "@/assets/icons/setting.png";
import library from "@/assets/icons/library.png";

export const icons = {
    home,
    homeFill,
    arrow,
    search,
    filter,
    activity,
    settings,
    library,
    add,
    back,
    menu,
    plus,
    github,
} as const;

export type IconKey = keyof typeof icons;