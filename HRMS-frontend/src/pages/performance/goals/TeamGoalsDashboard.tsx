import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { performanceTaskService } from '@/services/performanceTask.service';
import { PerformanceGoal } from '@/types/performance.types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export default function TeamGoalsDashboard() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const taskId = searchParams.get('taskId');

    const [goals, setGoals] = useState<PerformanceGoal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTeamGoals();
    }, [taskId]);

    const loadTeamGoals = async () => {
        try {
            const res = await performanceTaskService.getTeamGoals(taskId || undefined);
            if (res.success) {
                setGoals(res.data);
            }
        } catch (error) {
            console.error('Failed to load team goals:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'REVIEWED': return 'default';
            case 'SUBMITTED': return 'secondary'; // Needs review
            case 'IN_PROGRESS': return 'outline';
            default: return 'outline';
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Team Goals</h1>
                <p className="text-muted-foreground">Monitor and review your team's performance tasks</p>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : goals.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                    No active goals found for your team.
                </div>
            ) : (
                <div className="grid gap-6">
                    {goals.map((goal) => {
                        const employeeName = goal.employee ? `${goal.employee.firstName} ${goal.employee.lastName}` : 'Unknown';
                        const taskTitle = typeof goal.taskId === 'object' ? (goal.taskId as any).title : 'Task';

                        return (
                            <Card key={goal._id} className="overflow-hidden">
                                <CardContent className="p-0">
                                    <div className="flex items-center p-4 gap-4">
                                        <Avatar>
                                            <AvatarFallback>{employeeName.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-medium truncate">{employeeName}</h3>
                                                    <p className="text-sm text-gray-500 truncate">{taskTitle}</p>
                                                </div>
                                                <Badge variant={getStatusVariant(goal.status)}>
                                                    {goal.status.replace('_', ' ')}
                                                </Badge>
                                            </div>
                                            <div className="mt-2 flex items-center gap-4">
                                                <Progress value={goal.progress} className="h-2 flex-1" />
                                                <span className="text-xs text-gray-500 w-8 text-right">{goal.progress}%</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            {goal.status === 'SUBMITTED' ? (
                                                <Button size="sm" onClick={() => navigate(`/performance/goals/${goal._id}`)}>
                                                    Review
                                                </Button>
                                            ) : (
                                                <Button size="sm" variant="ghost" onClick={() => navigate(`/performance/goals/${goal._id}`)}>
                                                    View
                                                </Button>
                                            )}
                                        </div>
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
