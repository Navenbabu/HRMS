import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { performanceService } from '@/services/performance.service';
import { PerformanceReview } from '@/types/performance.types';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ReviewForm from './ReviewForm';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function AdminReviewDetailPage() {
    const { reviewId } = useParams();
    const navigate = useNavigate();
    const [review, setReview] = useState<PerformanceReview | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (reviewId) {
            loadData();
        }
    }, [reviewId]);

    const loadData = async () => {
        try {
            setLoading(true);
            const res = await performanceService.getReviewById(reviewId!);
            if (res.success) {
                setReview(res.data);
            }
        } catch (error) {
            console.error('Failed to load review:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!review) {
        return (
            <div className="p-6">
                <div className="bg-red-50 border-l-4 border-red-400 p-4">
                    <p className="text-red-700">Review not found</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Review Details</h1>
                    <p className="text-muted-foreground">
                        {review.employee?.firstName} {review.employee?.lastName} — {typeof review.cycle === 'object' ? (review.cycle as any)?.title : ''}
                    </p>
                </div>
            </div>

            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Employee Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Name</p>
                                <p className="mt-1 text-sm text-gray-900">{review.employee?.firstName} {review.employee?.lastName}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Designation</p>
                                <p className="mt-1 text-sm text-gray-900">{review.employee?.designation}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Department</p>
                                <p className="mt-1 text-sm text-gray-900">{review.employee?.department}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Reviewer</p>
                                <p className="mt-1 text-sm text-gray-900">{review.reviewer?.firstName} {review.reviewer?.lastName}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Reuse the ReviewForm component, passing isManager=true to allow seeing Manager fields. 
            Since we are Admin, we generally want to see everything.
            However, ReviewForm might try to submit if we interact. 
            For now, we use it as a display component. Ideally we should create a read-only prop or ensuring we don't submit.
        */}
                <ReviewForm
                    review={review}
                    cycleId={typeof review.cycle === 'string' ? review.cycle : review.cycle?._id}
                    isManager={true} // Identify as manager to see manager fields
                    onUpdate={loadData}
                />
            </div>
        </div>
    );
}
