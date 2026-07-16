import { useQuery } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/src/store/useAuthStore';

export function useUser(username?: string) {
    const token = useAuthStore((state) => state.accessToken);
    const cachedUser = useAuthStore((state) => state.user);

    const query = useQuery({
        queryKey: username ? ['profile', username] : ['me'],
        queryFn: username ? () => authService.getProfile(username) : () => authService.getMe(token ?? undefined),
        enabled: username ? Boolean(username) : !!token,
        initialData: username ? undefined : cachedUser ?? undefined,
        staleTime: 5 * 60 * 1000,
    });

    return {
        ...query,
        user: username ? query.data?.user ?? null : query.data ?? cachedUser ?? null,
    };
}