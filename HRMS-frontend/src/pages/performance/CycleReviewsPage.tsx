import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { performanceService } from '@/services/performance.service';
import { PerformanceReview, PerformanceCycle } from '@/types/performance.types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, Download } from 'lucide-react';

export default function CycleReviewsPage() {
    const { cycleId } = useParams();
    const navigate = useNavigate();
    const [reviews, setReviews] = useState<PerformanceReview[]>([]);
    const [loading, setLoading] = useState(true);
    const [cycle, setCycle] = useState<PerformanceCycle | null>(null);

    useEffect(() => {
        if (cycleId) {
            loadData();
        }
    }, [cycleId]);

    const loadData = async () => {
        try {
            setLoading(true);
            // Fetch cycle details to show title
            // We can iterate cycles to find the one, or just assume the service works.
            // Ideally we should have a getCycleById, but getCycles is what we have.
            const cyclesRes = await performanceService.getCycles();
            if (cyclesRes.success) {
                const found = cyclesRes.data.find(c => c._id === cycleId);
                if (found) setCycle(found);
            }

            const res = await performanceService.getAllCycleReviews(cycleId!);
            if (res.success) {
                setReviews(res.data);
            }
        } catch (error) {
            console.error('Failed to load reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'FINALIZED': return 'default'; // primary
            case 'SUBMITTED_BY_EMPLOYEE': return 'secondary'; // blue-ish
            case 'REVIEWED_BY_MANAGER': return 'secondary'; // purple-ish
            default: return 'outline'; // gray
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/performance/review')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Cycle Reviews</h1>
                    <p className="text-muted-foreground">
                        {cycle ? `${cycle.title} (${new Date(cycle.startDate).toLocaleDateString()} - ${new Date(cycle.endDate).toLocaleDateString()})` : 'Review Cycle'}
                    </p>
                </div>
                <div className="ml-auto">
                    {/* Export button placeholder */}
                    <Button variant="outline" disabled>
                        <Download className="mr-2 h-4 w-4" />
                        Export CSV
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Employee Reviews ({reviews.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-3">Employee</th>
                                    <th className="px-6 py-3">Designation</th>
                                    <th className="px-6 py-3">Department</th>
                                    <th className="px-6 py-3">Reviewer</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-center">Self Rating</th>
                                    <th className="px-6 py-3 text-center">Final Rating</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reviews.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                                            No reviews found for this cycle.
                                        </td>
                                    </tr>
                                ) : (
                                    reviews.map((review) => (
                                        <tr key={review._id} className="bg-white border-b hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {review.employee?.firstName} {review.employee?.lastName}
                                                <div className="text-xs text-gray-500">{review.employee?.email}</div>
                                            </td>
                                            <td className="px-6 py-4">{review.employee?.designation}</td>
                                            <td className="px-6 py-4">{review.employee?.department}</td>
                                            <td className="px-6 py-4">
                                                {review.reviewer?.firstName} {review.reviewer?.lastName}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant={getStatusColor(review.status)}>
                                                    {review.status.replace(/_/g, ' ')}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {review.selfRating || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold">
                                                {review.finalRating || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => navigate(`/performance/reviews/${review._id}`)}
                                                >
                                                    View Details
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
