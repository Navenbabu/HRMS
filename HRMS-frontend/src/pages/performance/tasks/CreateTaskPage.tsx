import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { performanceTaskService } from '@/services/performanceTask.service';
import { CreateTaskData } from '@/types/performance.types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';

// Simplified user select component or just fetching all employees for now
interface UserOption {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    designation: string;
    department: string;
}

const MAX_ASSIGNEES = 50;

export default function CreateTaskPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [employees, setEmployees] = useState<UserOption[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showAll, setShowAll] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const [formData, setFormData] = useState<CreateTaskData>({
        title: '',
        description: '',
        startDate: '',
        dueDate: '',
        weight: 0,
        visibility: 'PRIVATE',
        scoringMode: 'MANUAL',
        taskType: 'GOAL',
        priority: 'MEDIUM',
        department: undefined,
        evidenceRequired: false,
        allowSelfRating: true,
        assignees: []
    });

    useEffect(() => {
        loadEmployees();
    }, []);

    const loadEmployees = async () => {
        try {
            const res = await performanceTaskService.getAssignees();
            if (res.success) {
                setEmployees(res.data);
            }
        } catch (error) {
            console.error('Failed to load assignees', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            await performanceTaskService.createTask(formData);
            navigate('/performance/tasks');
        } catch (error) {
            console.error('Failed to create task:', error);
            // Show error toast
        } finally {
            setLoading(false);
        }
    };

    const toggleAssignee = (userId: string) => {
        setErrorMsg(null);
        setFormData(prev => {
            const current = prev.assignees || [];
            if (current.includes(userId)) {
                return { ...prev, assignees: current.filter(id => id !== userId) };
            } else {
                if (current.length >= MAX_ASSIGNEES) {
                    setErrorMsg(`Cannot assign more than ${MAX_ASSIGNEES} employees.`);
                    return prev;
                }
                return { ...prev, assignees: [...current, userId] };
            }
        });
    };

    return (
        <div className="p-6 max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Create Performance Task</h1>
                    <p className="text-muted-foreground">Define a new goal or task for your team</p>
                </div>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Task Title</label>
                            <input
                                type="text"
                                required
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                placeholder="e.g. Q4 Sales Target"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Description</label>
                            <textarea
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Details about this task..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Start Date</label>
                                <input
                                    type="date"
                                    required
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.startDate}
                                    onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Due Date</label>
                                <input
                                    type="date"
                                    required
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.dueDate}
                                    onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Task Type</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.taskType}
                                    onChange={e => setFormData({ ...formData, taskType: e.target.value as any })}
                                >
                                    <option value="GOAL">Goal</option>
                                    <option value="KPI">KPI</option>
                                    <option value="PROJECT">Project</option>
                                    <option value="BEHAVIORAL">Behavioral</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Priority</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.priority}
                                    onChange={e => setFormData({ ...formData, priority: e.target.value as any })}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="CRITICAL">Critical</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Weight (%)</label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.weight}
                                    onChange={e => setFormData({ ...formData, weight: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Visibility</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.visibility}
                                    onChange={e => setFormData({ ...formData, visibility: e.target.value as any })}
                                >
                                    <option value="PRIVATE">Private (Team only)</option>
                                    <option value="PUBLIC">Public</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Scoring Mode</label>
                                <select
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                    value={formData.scoringMode}
                                    onChange={e => setFormData({ ...formData, scoringMode: e.target.value as any })}
                                >
                                    <option value="MANUAL">Manual Review</option>
                                    <option value="AUTO">Auto-Calculated</option>
                                    <option value="HYBRID">Hybrid</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.evidenceRequired}
                                    onChange={e => setFormData({ ...formData, evidenceRequired: e.target.checked })}
                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <span className="text-sm font-medium">Evidence Required</span>
                            </label>
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.allowSelfRating}
                                    onChange={e => setFormData({ ...formData, allowSelfRating: e.target.checked })}
                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <span className="text-sm font-medium">Allow Self-Rating</span>
                            </label>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Assign Employees</label>

                            <div className="flex gap-2 items-center">
                                <input
                                    type="text"
                                    placeholder="Search by name, designation or department..."
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setSearchQuery(value);
                                        // Auto-hide "Show All" list when search is cleared, falling back to "Selected Only"
                                        if (!value) setShowAll(false);
                                        setErrorMsg(null);
                                    }}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setErrorMsg(null);
                                        const query = searchQuery.toLowerCase();
                                        const visibleEmployees = employees.filter(u =>
                                            // Enhanced filter logic for Select All:
                                            // If search -> matches query
                                            // If showAll -> all
                                            // If neither -> only selected
                                            (searchQuery && (
                                                u.firstName.toLowerCase().includes(query) ||
                                                u.lastName.toLowerCase().includes(query) ||
                                                u.designation.toLowerCase().includes(query) ||
                                                u.department?.toLowerCase().includes(query)
                                            )) ||
                                            showAll ||
                                            (!searchQuery && !showAll && formData.assignees.includes(u._id))
                                        );

                                        const visibleIds = visibleEmployees.map(u => u._id);

                                        setFormData(prev => {
                                            const current = prev.assignees || [];
                                            const remaining = MAX_ASSIGNEES - current.length;
                                            const newIds = visibleIds.filter(id => !current.includes(id));

                                            if (newIds.length > remaining) {
                                                const toAdd = newIds.slice(0, remaining);
                                                setErrorMsg(`Limit reached. Added partial selection (${toAdd.length}).`);
                                                return { ...prev, assignees: [...current, ...toAdd] };
                                            }
                                            return { ...prev, assignees: [...current, ...newIds] };
                                        });
                                    }}
                                >
                                    Select All
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setFormData({ ...formData, assignees: [] });
                                        setErrorMsg(null);
                                    }}
                                >
                                    Clear
                                </Button>
                                {showAll && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setShowAll(false)}
                                    >
                                        Hide List
                                    </Button>
                                )}
                            </div>

                            {errorMsg && <p className="text-xs text-red-500 font-medium">{errorMsg}</p>}

                            {!searchQuery && !showAll && (!formData.assignees || formData.assignees.length === 0) ? (
                                <div className="text-center p-4 border rounded-md border-dashed text-gray-500">
                                    <p className="text-sm">Start typing to search employees</p>
                                    <button
                                        type="button"
                                        onClick={() => setShowAll(true)}
                                        className="text-primary hover:underline text-sm mt-1 font-medium"
                                    >
                                        or Show All Employees
                                    </button>
                                </div>
                            ) : (
                                <div className="border rounded-md p-4 max-h-60 overflow-y-auto space-y-2">
                                    {employees
                                        .filter(user => {
                                            const query = searchQuery.toLowerCase();
                                            const isSelected = formData.assignees?.includes(user._id);

                                            // Logic:
                                            // 1. If searching, match query (always).
                                            // 2. If NOT searching:
                                            //    a. If showAll is true, show everyone.
                                            //    b. If showAll is false, show ONLY selected.

                                            if (searchQuery) {
                                                return (
                                                    user.firstName.toLowerCase().includes(query) ||
                                                    user.lastName.toLowerCase().includes(query) ||
                                                    user.designation.toLowerCase().includes(query) ||
                                                    user.department?.toLowerCase().includes(query)
                                                );
                                            }

                                            if (showAll) return true;

                                            return isSelected;
                                        })
                                        .map(user => (
                                            <div key={user._id} className="flex items-center space-x-2">
                                                <input
                                                    type="checkbox"
                                                    id={`emp-${user._id}`}
                                                    checked={formData.assignees?.includes(user._id)}
                                                    onChange={() => toggleAssignee(user._id)}
                                                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                                    aria-label={`Select ${user.firstName} ${user.lastName}`}
                                                />
                                                <label htmlFor={`emp-${user._id}`} className="text-sm text-gray-700 cursor-pointer select-none">
                                                    {user.firstName} {user.lastName} <span className="text-gray-500 font-medium"> — {user.designation} <span className="text-gray-400 text-xs">({user.department})</span></span>
                                                </label>
                                            </div>
                                        ))}
                                    {employees.length === 0 && <p className="text-sm text-gray-500">No employees found.</p>}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit" disabled={loading}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Create Task & Assign Goals
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
