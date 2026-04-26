import { useState, useEffect, useMemo } from 'react';
import { IndianRupee, Package, Users, TrendingUp } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { formatCurrency } from '../constants';

// Define the structure coming from your Express /api/dashboard route
interface BackendStats {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    updatedAt: string;
}

export interface StatItem {
    label: string;
    value: string | number;
    change: string;
    icon: any;
    color: string;
    bg: string;
}

export const useDashboardStats = () => {
    const { user } = useAuthStore();
    const [data, setData] = useState<BackendStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setIsLoading(true);
                // Ensure you use your actual API BASE_URL here
                const response = await fetch(`${import.meta.env.VITE_API_URL}/api/dashboard`, {
                    method: "GET"
                });

                if (!response.ok) throw new Error('Failed to fetch dashboard stats');

                const result = await response.json();
                console.log(result);
                setData(result);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        if (isAdmin) {
            fetchStats();
        }
    }, [isAdmin]);

    const stats = useMemo(() => {
        // Default values if data hasn't loaded yet
        const revenue = data?.totalRevenue || 0;
        const orders = data?.totalOrders || 0;
        const customers = data?.totalCustomers || 0;

        const statsConfig: StatItem[] = [
            {
                label: 'Total Revenue',
                value: formatCurrency(revenue),
                change: '+12.5%', // In a production app, you'd store 'change' in the DB too
                icon: IndianRupee,
                color: 'text-emerald-600',
                bg: 'bg-emerald-50',
            },
            {
                label: 'Total Orders',
                value: orders.toLocaleString(),
                change: '+5.2%',
                icon: Package,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
            },
            {
                label: 'Total Customers',
                value: customers.toLocaleString(),
                change: '+18.1%',
                icon: Users,
                color: 'text-purple-600',
                bg: 'bg-purple-50',
            },
            {
                label: 'Market Demand',
                value: 'High',
                change: 'Stable',
                icon: TrendingUp,
                color: 'text-orange-600',
                bg: 'bg-orange-50',
            },
        ];

        return statsConfig;
    }, [data]);

    return {
        stats,
        isAdmin,
        isLoading,
        error,
        lastUpdated: data?.updatedAt
    };
};