import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { performanceService } from '@/services/performance.service';
import { PerformanceCycle, Goal, PerformanceReview } from '@/types/performance.types';
import GoalSetting from './GoalSetting';
import ReviewForm from './ReviewForm';
import { Plus, Target, FileText, Users } from 'lucide-react';

const PerformanceDashboard: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'goals' | 'reviews' | 'team'>('goals');
    const [activeCycle, setActiveCycle] = useState<PerformanceCycle | null>(null);
    const [goals, setGoals] = useState<Goal[]>([]);
    const [myReview, setMyReview] = useState<PerformanceReview | null>(null);
    const [teamReviews, setTeamReviews] = useState<PerformanceReview[]>([]);
    const [loading, setLoading] = useState(true);
    const [showGoalModal, setShowGoalModal] = useState(false);
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        try {
            setLoading(true);
            // 1. Get Active Cycle
            const cycleRes = await performanceService.getActiveCycle();
            if (cycleRes.success) {
                setActiveCycle(cycleRes.data);

                // 2. Get Goals
                if (activeTab === 'goals' && cycleRes.data) {
                    const goalsRes = await performanceService.getMyGoals(cycleRes.data._id);
                    if (goalsRes.success) setGoals(goalsRes.data);
                }

                // 3. Get My Review
                if (activeTab === 'reviews' && cycleRes.data) {
                    try {
                        const reviewRes = await performanceService.getMyReview(cycleRes.data._id);
                        if (reviewRes.success) setMyReview(reviewRes.data);
                    } catch (err) {
                        // Review might not exist yet, ignore 404
                        setMyReview(null);
                    }
                }

                // 4. Get Team Reviews (Manager)
                if (activeTab === 'team' && cycleRes.data && ['manager', 'admin', 'hr_admin'].includes(user?.role || '')) {
                    const teamRes = await performanceService.getTeamReviews(cycleRes.data._id);
                    if (teamRes.success) setTeamReviews(teamRes.data);
                }
            }
        } catch (error) {
            console.error('Error fetching performance data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGoalSaved = () => {
        setShowGoalModal(false);
        setEditingGoal(null);
        fetchData();
    };

    if (loading && !activeCycle) {
        return <div className="p-6">Loading performance data...</div>;
    }

    if (!activeCycle) {
        return (
            <div className="p-6">
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                    <div className="flex">
                        <div className="ml-3">
                            <p className="text-sm text-yellow-700">
                                No active performance cycle found. Please contact HR to start a new cycle.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Performance Management</h1>
                <p className="text-gray-600 mt-1">Current Cycle: <span className="font-semibold text-indigo-600">{activeCycle.title}</span></p>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('goals')}
                        className={`${activeTab === 'goals'
                            ? 'border-indigo-500 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                    >
                        <Target className="w-4 h-4 mr-2" />
                        My Goals
                    </button>
                    <button
                        onClick={() => setActiveTab('reviews')}
                        className={`${activeTab === 'reviews'
                            ? 'border-indigo-500 text-indigo-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                    >
                        <FileText className="w-4 h-4 mr-2" />
                        My Review
                    </button>
                    {['manager', 'admin', 'hr_admin'].includes(user?.role || '') && (
                        <button
                            onClick={() => setActiveTab('team')}
                            className={`${activeTab === 'team'
                                ? 'border-indigo-500 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                        >
                            <Users className="w-4 h-4 mr-2" />
                            Team Reviews
                        </button>
                    )}
                </nav>
            </div>

            {/* Content */}
            {activeTab === 'goals' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-medium text-gray-900">My Goals</h2>
                        <button
                            onClick={() => { setEditingGoal(null); setShowGoalModal(true); }}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Goal
                        </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {goals.map((goal) => (
                            <div key={goal._id} className="bg-white overflow-hidden shadow rounded-lg border border-gray-200">
                                <div className="px-4 py-5 sm:p-6">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-lg leading-6 font-medium text-gray-900">{goal.title}</h3>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${goal.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                            goal.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {goal.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-gray-500">{goal.description}</p>
                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm text-gray-500 mb-1">
                                            <span>Progress</span>
                                            <span>{goal.progress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                                            <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${goal.progress}%` }}></div>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex justify-end space-x-2">
                                        <button
                                            onClick={() => { setEditingGoal(goal); setShowGoalModal(true); }}
                                            className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {goals.length === 0 && (
                            <div className="col-span-full text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                                <Target className="mx-auto h-12 w-12 text-gray-400" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No goals set</h3>
                                <p className="mt-1 text-sm text-gray-500">Get started by creating a new goal for this cycle.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'reviews' && (
                <ReviewForm
                    review={myReview}
                    cycleId={activeCycle._id}
                    isManager={false}
                    onUpdate={fetchData}
                />
            )}

            {activeTab === 'team' && (
                <div>
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Team Reviews</h2>
                    <div className="bg-white shadow overflow-hidden sm:rounded-md">
                        <ul className="divide-y divide-gray-200">
                            {teamReviews.map((review) => (
                                <li key={review._id}>
                                    <div className="px-4 py-4 sm:px-6 hover:bg-gray-50 cursor-pointer">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-indigo-600 truncate">
                                                {review.employee.firstName} {review.employee.lastName}
                                            </p>
                                            <div className="ml-2 flex-shrink-0 flex">
                                                <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${review.status === 'FINALIZED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {review.status.replace(/_/g, ' ')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-2 sm:flex sm:justify-between">
                                            <div className="sm:flex">
                                                <p className="flex items-center text-sm text-gray-500">
                                                    {review.employee.designation}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                            {teamReviews.length === 0 && (
                                <li className="px-4 py-8 text-center text-gray-500">No reviews found for your team.</li>
                            )}
                        </ul>
                    </div>
                </div>
            )}

            {showGoalModal && (
                <GoalSetting
                    isOpen={showGoalModal}
                    onClose={() => setShowGoalModal(false)}
                    onSave={handleGoalSaved}
                    initialData={editingGoal}
                    cycleId={activeCycle._id}
                />
            )}
        </div>
    );
};

export default PerformanceDashboard;
