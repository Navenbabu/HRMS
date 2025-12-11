import React, { useEffect, useState } from 'react';
import { performanceTaskService } from '@/services/performanceTask.service';
import { PerformanceGoal } from '@/types/performance.types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function MyGoalsPage() {
    const navigate = useNavigate();
    const [goals, setGoals] = useState<PerformanceGoal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadGoals();
    }, []);

    const loadGoals = async () => {
        try {
            const res = await performanceTaskService.getMyGoals();
            if (res.success) {
                setGoals(res.data);
            }
        } catch (error) {
            console.error('Failed to load goals:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'REVIEWED': return 'default';
            case 'SUBMITTED': return 'secondary';
            case 'IN_PROGRESS': return 'outline';
            default: return 'outline';
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">My Goals</h1>
                <p className="text-muted-foreground">Track your assigned performance tasks</p>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : goals.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                    No active goals assigned to you at the moment.
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2">
                    {goals.map((goal) => {
                        const taskTitle = typeof goal.taskId === 'object' ? (goal.taskId as any).title : 'Unknown Task';
                        const dueDate = typeof goal.taskId === 'object' ? (goal.taskId as any).dueDate : null;

                        return (
                            <Card key={goal._id}>
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <CardTitle className="text-lg">{taskTitle}</CardTitle>
                                            <div className="text-sm text-gray-500">
                                                Due: {dueDate ? new Date(dueDate).toLocaleDateString() : 'N/A'}
                                            </div>
                                        </div>
                                        <Badge variant={getStatusVariant(goal.status)}>
                                            {goal.status.replace('_', ' ')}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span>Progress</span>
                                            <span>{goal.progress}%</span>
                                        </div>
                                        <Progress value={goal.progress} className="h-2" />
                                    </div>

                                    <div className="flex justify-between items-center pt-2">
                                        <div className="text-sm text-gray-500">
                                            {goal.finalRating ? `Final Rating: ${goal.finalRating}/5` : 'Not rated yet'}
                                        </div>
                                        <Button size="sm" variant="outline" onClick={() => navigate(`/performance/goals/${goal._id}`)}>
                                            Update / View
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
