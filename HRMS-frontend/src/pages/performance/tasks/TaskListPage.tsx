import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { performanceTaskService } from '@/services/performanceTask.service';
import { PerformanceTask } from '@/types/performance.types';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Users, BarChart, Eye, Trash2 } from 'lucide-react';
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

    const handleViewAssignees = (taskId: string) => {
        // Navigate to team goals dashboard filtered by this task
        navigate(`/performance/team-goals?taskId=${taskId}`);
    };

    const handleDeleteTask = async (taskId: string, taskTitle: string) => {
        if (!window.confirm(`Are you sure you want to delete the task "${taskTitle}"?\n\nThis will also delete all associated goals and cannot be undone.`)) {
            return;
        }

        try {
            await performanceTaskService.deleteTask(taskId);
            // Reload tasks after successful deletion
            loadTasks();
            alert('Task deleted successfully');
        } catch (error: any) {
            console.error('Delete task error:', error);
            alert(`Failed to delete task: ${error.response?.data?.message || error.message || 'Unknown error'}`);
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
                        <Card key={task._id} className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-2">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <CardTitle className="text-lg">{task.title}</CardTitle>
                                        <div className="flex gap-2 flex-wrap">
                                            <Badge variant={task.status === 'ACTIVE' ? 'default' : 'secondary'} className="text-xs">
                                                {task.status}
                                            </Badge>
                                            {task.priority && (
                                                <Badge
                                                    variant={task.priority === 'CRITICAL' || task.priority === 'HIGH' ? 'destructive' : 'outline'}
                                                    className="text-xs"
                                                >
                                                    {task.priority}
                                                </Badge>
                                            )}
                                            {task.taskType && (
                                                <Badge variant="outline" className="text-xs">
                                                    {task.taskType}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4 text-sm text-gray-500">
                                    {task.description && (
                                        <p className="text-sm text-gray-700 line-clamp-2">{task.description}</p>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        <span>{task.assigneesData?.length || task.assignees?.length || 0} Assignees</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <BarChart className="w-4 h-4" />
                                        <span>Weight: {task.weight}%</span>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full mt-2"
                                        onClick={() => handleViewAssignees(task._id)}
                                    >
                                        <Eye className="w-4 h-4 mr-2" />
                                        View Assignees
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        className="w-full mt-2"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteTask(task._id, task.title);
                                        }}
                                    >
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Delete Task
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
