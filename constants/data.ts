import { icons } from "./icons";
import images from "./images";

export const tabs: AppTab[] = [
    { name: "index", title: "Home", icon: icons.home },
    { name: "library", title: "Library", icon: icons.library },
    { name: "settings", title: "Settings", icon: icons.settings },
    { name: "profile", title: "Profile", icon: images.avatar },
];

export const Trending: Trending[] = [
    {
        id: "1",
        image: "https://images.unsplash.com/photo-1773158097627-cef40c9ca3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwzfHx8ZW58MHx8fHx8",
        title: "The Art of Slow Living",
    },
    {
        id: "2",
        image: "https://images.unsplash.com/photo-1773158097627-cef40c9ca3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwzfHx8ZW58MHx8fHx8", 
        title: "How Fintech is Reshaping the Financial Landscape",
    },
    {
        id: "3",
        image: "https://images.unsplash.com/photo-1773158097627-cef40c9ca3ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwzfHx8ZW58MHx8fHx8", 
        title: "the Beatiful World of Imperfect Design",
    }
]

export const Blogs: Blogs[] = [
    {
        id: "1",
        image: "https://plus.unsplash.com/premium_photo-1661921265709-7f63b001ef98?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8dGhlJTIwYXJ0JTIwb2YlMjBkb2luZyUyMG5vdGhpbmd8ZW58MHx8MHx8fDA%3D",
        title: "The Art of Doing Nothing",
        Published: "2025-03-20T10:00:00.000Z",
        content: "Discover the transformative power of embracing idleness in a world that glorifies busyness. This book explores how doing nothing can lead to increased creativity, improved mental health, and a deeper connection with oneself and others. Through engaging stories and practical advice, learn how to find joy and fulfillment in the art of doing nothing.",
        category: "Lifestyle",
        tags: ["self-help", "mindfulness", "wellness"],
    },
    {
        id: "2",
        image: "https://plus.unsplash.com/premium_photo-1669532597213-13f967a8a5aa?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8bW9ybmluZyUyMHJpdHVhbHN8ZW58MHx8MHx8fDA%3D",
        title: "Morning Rituals",
        Published: "2024-12-15T10:00:00.000Z",
        content: "Unlock the secrets to a successful day with 'Morning Rituals.' This book delves into the habits and routines of highly successful individuals, offering insights and practical tips to help you create your own morning ritual. From meditation and exercise to journaling and goal-setting, discover how to start your day with intention and purpose.",
        category: "Self-Improvement",
        tags: ["morning routine", "success", "habits"],
    },
    {
        id: "3",
        image: "https://plus.unsplash.com/premium_photo-1663126836111-76b5bbe4eb60?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTd8fG1vdW50YWlucyUyMHRoYXQlMjBicmVhdGhlfGVufDB8fDB8fHww",
        title: "Spaces That Breathe",
        Published: "2024-08-10T10:00:00.000Z",
        content: "Explore the concept of 'Spaces That Breathe' and how the design of our environments can impact our well-being. This book examines the principles of biophilic design, minimalism, and sustainable architecture, offering practical advice on how to create spaces that promote relaxation, creativity, and connection with nature.",
        category: "Design",
        tags: ["interior design", "architecture", "well-being"],
    },
    {
        id: "4",
        image: "https://plus.unsplash.com/premium_photo-1669532597213-13f967a8a5aa?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8bW9ybmluZyUyMHJpdHVhbHN8ZW58MHx8MHx8fDA%3D",
        title: "The Art of Living",
        Published: "2024-04-02T10:00:00.000Z",
        content: "Discover the secrets to a fulfilling life with 'The Art of Living.' This book explores the principles of mindfulness, gratitude, and intentional living, offering practical advice on how to cultivate a more meaningful and satisfying existence. Through personal anecdotes and expert insights, learn how to find balance and joy in everyday moments.",
        category: "Self-Improvement",
        tags: ["mindfulness", "gratitude", "wellness"],
    }
];