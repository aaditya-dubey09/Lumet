import { axiosInstance } from './axiosInstance';

export const interactionService = {
    getBookmarks: async () => {
        const { data } = await axiosInstance.get('/interactions/bookmarks');
        return data.bookmarks;
    },

    getBookmarkLists: async () => {
        const { data } = await axiosInstance.get('/interactions/bookmarks/lists');
        return data.lists ?? [];
    },

    createBookmarkList: async (listName: string) => {
        const { data } = await axiosInstance.post('/interactions/bookmarks/lists', { listName });
        return data.list;
    },

    addBookmark: async (blogId: string) => {
        const { data } = await axiosInstance.post(`/interactions/bookmarks/${blogId}`);
        return data.bookmarks;
    },

    removeBookmark: async (blogId: string) => {
        const { data } = await axiosInstance.delete(`/interactions/bookmarks/${blogId}`);
        return data.bookmarks;
    },

    getFollowing: async () => {
        const { data } = await axiosInstance.get('/interactions/following');
        return data.following ?? [];
    },

    followUser: async (userId: string) => {
        const { data } = await axiosInstance.post(`/interactions/follow/${userId}`);
        return data.follow;
    },

    unfollowUser: async (userId: string) => {
        const { data } = await axiosInstance.delete(`/interactions/follow/${userId}`);
        return data;
    },

    likeBlog: async (blogId: string) => axiosInstance.put(`/interactions/blogs/${blogId}/like`),
    getBlogLikes: async (blogId: string) => {
        const { data } = await axiosInstance.get(`/interactions/blogs/${blogId}/likes`);
        return data;
    },
};