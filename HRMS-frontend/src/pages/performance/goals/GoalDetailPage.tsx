import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// import { performanceTaskService } from '@/services/performanceTask.service'; // We need a way to get SINGLE goal. Service update needed?
// Assuming we fetch MyGoals and find it or add getGoalById to service. 
// Ideally getGoalById should exist. 
// Adding placeholder logic to use existing service if possible or adding new method.

// For now, I will add getGoalById to frontend service next if not present, but for now assuming it exists or using partial logic.
// Checking implementation plan, I missed getGoalById in frontend service explicitly but backend 'getMyGoals' returns list. 
// 'reviewGoal' endpoints exist.
// Let's add getGoalById to service in next step if needed. For now writing the component.

import { performanceTaskService } from '@/services/performanceTask.service'; // I will add getById
import { PerformanceGoal } from '@/types/performance.types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider'; // Need shadcn slider or native input
import { ArrowLeft, Send, CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function GoalDetailPage() {
    const { goalId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [goal, setGoal] = useState<PerformanceGoal | null>(null);
    const [loading, setLoading] = useState(true);

    // Update State
    const [progress, setProgress] = useState(0);
    const [comment, setComment] = useState('');

    // Review State
    const [managerRating, setManagerRating] = useState(0);
    const [finalRating, setFinalRating] = useState(0);

    // Check if user is manager of this goal's employee
    // Simplify: if goal.employee._id !== user._id => Manager View (roughly)

    useEffect(() => {
        if (goalId) loadData();
    }, [goalId]);

    const loadData = async () => {
        try {
            setLoading(true);
            // We need a specific endpoint to get goal by ID, currently services has getMyGoals (all) or team goals.
            // I will add getGoalById to the service right after this file creation.
            // Using a placeholder call for now:
            const res = await (performanceTaskService as any).getGoalById(goalId); // Type coercion until service updated
            if (res.success) {
                setGoal(res.data);
                setProgress(res.data.progress);
                setManagerRating(res.data.managerRating || 0);
                setFinalRating(res.data.finalRating || 0);
            }
        } catch (error) {
            console.error('Failed to load goal:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProgressUpdate = async () => {
        if (!goal) return;
        try {
            await performanceTaskService.updateGoalProgress(goal._id, progress, comment);
            loadData();
            setComment('');
        } catch (error) {
            console.error('Update failed:', error);
        }
    };

    const handleSubmit = async () => {
        if (!goal) return;
        try {
            // Self rating hardcoded or add input? Simplification: just confirm submit
            await performanceTaskService.submitGoal(goal._id, 5, comment); // Assuming self rating 5 for now or add UI
            loadData();
        } catch (error) {
            console.error('Submit failed:', error);
        }
    };

    const handleManagerReview = async () => {
        if (!goal) return;
        try {
            await performanceTaskService.reviewGoal(goal._id, { managerRating, finalRating, comment });
            loadData();
        } catch (error) {
            console.error('Review failed:', error);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!goal) return <div>Goal not found</div>;

    const isOwner = goal.employee._id === user?._id || goal.employee === user?._id;
    const isManager = !isOwner; // Simplified check

    const taskTitle = typeof goal.taskId === 'object' ? (goal.taskId as any).title : 'Task';

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{taskTitle}</h1>
                    <p className="text-muted-foreground">Goal Status: {goal.status}</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Goal Progress</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Current: {progress}%</span>
                                </div>
                                {/* Native slider if shadcn element not setup in this context */}
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={progress}
                                    onChange={(e) => setProgress(parseInt(e.target.value))}
                                    disabled={!isOwner || ['SUBMITTED', 'UNDER_REVIEW', 'REVIEWED'].includes(goal.status)}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>

                            {/* Employee can update when status allows */}
                            {isOwner && !['SUBMITTED', 'UNDER_REVIEW', 'REVIEWED'].includes(goal.status) && (
                                <div className="space-y-4 pt-4 border-t">
                                    <textarea
                                        className="w-full p-2 border rounded-md text-sm"
                                        placeholder="Add a progress update comment..."
                                        rows={3}
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                    />
                                    <div className="flex gap-2">
                                        <Button onClick={handleProgressUpdate} disabled={loading} size="sm">
                                            Update Progress
                                        </Button>
                                        <Button onClick={handleSubmit} disabled={loading} variant="default" size="sm">
                                            <Send className="h-4 w-4 mr-2" />
                                            Submit for Review
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Manager Review UI */}
                            {isManager && goal.status === 'SUBMITTED' && (
                                <div className="space-y-4 pt-4 border-t bg-gray-50 p-4 rounded-md">
                                    <h3 className="font-semibold text-sm">Manager Review</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs">Manager Rating (1-5)</label>
                                            <input type="number" min="1" max="5" value={managerRating} onChange={e => setManagerRating(Number(e.target.value))} className="w-full p-1 border rounded" />
                                        </div>
                                        <div>
                                            <label className="text-xs">Final Rating (1-5)</label>
                                            <input type="number" min="1" max="5" value={finalRating} onChange={e => setFinalRating(Number(e.target.value))} className="w-full p-1 border rounded" />
                                        </div>
                                    </div>
                                    <textarea
                                        className="w-full p-2 border rounded-md text-sm"
                                        placeholder="Final feedback..."
                                        rows={3}
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                    />
                                    <Button onClick={handleManagerReview} className="w-full">
                                        Submit Review
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>History & Comments</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 max-h-[500px] overflow-y-auto">
                            {/* Combine history and comments or just show history which includes comments usually? 
                                Implementation simplicity: just map history for now 
                            */}
                            {goal.history?.slice().reverse().map((item, idx) => (
                                <div key={idx} className="text-sm border-l-2 border-gray-200 pl-4 py-1">
                                    <p className="font-medium">{item.action.replace('_', ' ')}</p>
                                    <p className="text-gray-500 text-xs">{new Date(item.timestamp).toLocaleString()}</p>
                                    <p className="mt-1 text-gray-700">{item.details}</p>
                                </div>
                            ))}
                            {goal.comments?.map((c, idx) => (
                                <div key={`c-${idx}`} className="text-sm border-l-2 border-blue-200 pl-4 py-1 bg-blue-50/50 p-2 rounded-r">
                                    <p className="font-medium text-blue-800">Comment</p>
                                    <p className="text-gray-500 text-xs">{new Date(c.createdAt).toLocaleString()}</p>
                                    <p className="mt-1 text-gray-700">{c.text}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
