import { axiosInstance } from './axiosInstance';
import { commentsService } from './comments.service';

export const blogService = {
    getAll: async () => {
        const { data } = await axiosInstance.get('/blogs');
        return data.blogs ?? [];
    },

    getById: async (id: string) => {
        const { data } = await axiosInstance.get(`/blogs/${id}`);
        return data.blog;
    },

    incrementViewCount: async (id: string) => {
        const { data } = await axiosInstance.get(`/blogs/${id}/view-count`);
        return data.blog;
    },

    search: async (query: string) => {
        const { data } = await axiosInstance.get('/blogs/search', {
            params: { q: query },
        });
        return data.blogs ?? [];
    },

    create: async (payload: any) => {
        const { data } = await axiosInstance.post('/blogs/create', payload);
        return data.blog;
    },

    update: async (id: string, payload: any) => {
        const { data } = await axiosInstance.put(`/blogs/${id}`, payload);
        return data.blog;
    },

    remove: async (id: string) => {
        const { data } = await axiosInstance.delete(`/blogs/${id}`);
        return data;
    },

    like: async (id: string) => axiosInstance.put(`/interactions/blogs/${id}/like`),

    getComments: commentsService.getComments,
};