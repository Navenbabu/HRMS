import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { performanceTaskService } from '@/services/performanceTask.service';
import { PerformanceTask } from '@/types/performance.types';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Users, BarChart } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function TaskListPage() {
    const navigate = useNavigate();
    const [tasks, setTasks] = useState<PerformanceTask[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTasks();
    }, []);

    const loadTasks = async () => {
        try {
            const res = await performanceTaskService.getTasks();
            if (res.success) {
                setTasks(res.data);
            }
        } catch (error) {
            console.error('Failed to load tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Performance Tasks</h1>
                    <p className="text-muted-foreground">Manage tasks and goals for your team</p>
                </div>
                <Button onClick={() => navigate('/performance/tasks/new')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Task
                </Button>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : tasks.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                    <p className="text-gray-500 mb-4">No tasks found</p>
                    <Button variant="outline" onClick={() => navigate('/performance/tasks/new')}>
                        Create your first task
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {tasks.map((task) => (
                        <Card key={task._id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/performance/tasks/${task._id}`)}>
                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <CardTitle className="text-lg">{task.title}</CardTitle>
                                        <Badge variant={task.status === 'ACTIVE' ? 'default' : 'secondary'} className="text-xs">
                                            {task.status}
                                        </Badge>
                                    </div>
                                    {task.scoringMode !== 'MANUAL' && (
                                        <Badge variant="outline" className="text-xs">
                                            {task.scoringMode}
                                        </Badge>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4 text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        <span>{task.assignees?.length || 0} Assignees</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <BarChart className="w-4 h-4" />
                                        <span>Weight: {task.weight}%</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
