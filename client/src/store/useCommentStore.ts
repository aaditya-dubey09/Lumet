import { create } from 'zustand';

type CommentState = {
    comments: any[];
    addComment: (comment: any) => void;
    setComments: (comments: any[]) => void;
    editComment: (commentId: string, newText: string) => void;
    clearComments: () => void;
}

export const useCommentStore = create<CommentState>((set) => ({
    comments: [] as any[],
    addComment: (comment: any) => set((state) => ({ comments: [...state.comments, comment] })),
    setComments: (comments: any[]) => set({ comments }),
    clearComments: () => set({ comments: [] }),
    editComment: (commentId: string, newText: string) => set((state) => ({
        comments: state.comments.map((comment: any) =>
            comment.id === commentId ? { ...comment, text: newText } : comment
        ),
    })),
    deleteComment: (commentId: string) => set((state) => ({
        comments: state.comments.filter((comment: any) => comment.id !== commentId),
    })),
}));

