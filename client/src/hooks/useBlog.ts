import { useQuery } from '@tanstack/react-query';
import { blogService } from '@/services/blog.service';
import { interactionService } from '@/services/interaction.service';
import { commentsService } from '@/services/comments.service';

export function useBlogs() {
    return useQuery({
        queryKey: ['blogs'],
        queryFn: blogService.getAll,
    });
}

export function useBlog(blogId?: string) {
    return useQuery({
        queryKey: ['blog', blogId],
        queryFn: async () => {
            const blog = await blogService.getById(blogId as string);
            void blogService.incrementViewCount(blogId as string);
            return blog;
        },
        enabled: !!blogId,
    });
}

export function useSearchBlogs(query: string) {
    return useQuery({
        queryKey: ['blogs', 'search', query],
        queryFn: () => blogService.search(query),
        enabled: query.trim().length > 0,
    });
}

export function useBookmarks() {
    return useQuery({
        queryKey: ['bookmarks'],
        queryFn: interactionService.getBookmarks,
    });
}

export function useFollowing() {
    return useQuery({
        queryKey: ['following'],
        queryFn: interactionService.getFollowing,
    });
}

export function useComments(blogId?: string) {
    return useQuery({
        queryKey: ['comments', blogId],
        queryFn: () => commentsService.getComments(blogId as string),
        enabled: !!blogId,
    });
}