import { axiosInstance } from './axiosInstance';

export const commentsService = {
    addComment: async (id: string, text: string) =>
        axiosInstance.post(`/blogs/${id}/comments`, { text }),

    getComments: async (blogId: string) => {
        const { data } = await axiosInstance.get(`/blogs/${blogId}/comments`);
        return data.comments ?? [];
    },

    updateComment: async (commentId: string, text: string) =>
        axiosInstance.put(`/comments/${commentId}`, { text }),

    deleteComment: async (blogId: string, commentId: string) =>
        axiosInstance.delete(`/blogs/${blogId}/comments/${commentId}`),

    likeComment: async (commentId: string) =>
        axiosInstance.put(`/comments/${commentId}/like`),

    addReply: async (blogId: string, commentId: string, text: string) =>
        axiosInstance.post(`/blogs/${blogId}/comments/${commentId}/replies`, { text }),

    getReplies: async (commentId: string) => {
        const { data } = await axiosInstance.get(`/comments/${commentId}/replies`);
        return data.replies ?? [];
    },

    updateReply: async (replyId: string, commentId: string, text: string) =>
        axiosInstance.put(`/comments/${commentId}/replies/${replyId}`, { text }),

    deleteReply: async (commentId: string, replyId: string) =>
        axiosInstance.delete(`/comments/${commentId}/replies/${replyId}`),

    likeReply: async (replyId: string) =>
        axiosInstance.put(`/replies/${replyId}/like`),
};