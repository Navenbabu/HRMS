import React, { useState } from 'react';
import { PerformanceReview } from '@/types/performance.types';
import { performanceService } from '@/services/performance.service';
import { useAuth } from '@/contexts/AuthContext';

interface ReviewFormProps {
    review: PerformanceReview | null;
    cycleId: string;
    isManager: boolean;
    onUpdate: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ review, cycleId, isManager, onUpdate }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Self Assessment State
    const [selfRating, setSelfRating] = useState(review?.selfRating || 0);
    const [selfComment, setSelfComment] = useState(review?.selfComment || '');

    // Manager Review State
    const [managerRating, setManagerRating] = useState(review?.managerRating || 0);
    const [managerComment, setManagerComment] = useState(review?.managerComment || '');
    const [finalRating, setFinalRating] = useState(review?.finalRating || 0);
    const [feedback, setFeedback] = useState(review?.feedback || '');

    const handleCreateReview = async () => {
        try {
            setLoading(true);
            await performanceService.createReview(user?._id || '', cycleId);
            onUpdate();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to start review');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitSelfAssessment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!review) return;
        try {
            setLoading(true);
            await performanceService.updateSelfAssessment(review._id, { selfRating, selfComment });
            onUpdate();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to submit self assessment');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitManagerReview = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!review) return;
        try {
            setLoading(true);
            await performanceService.submitManagerReview(review._id, {
                managerRating,
                managerComment,
                finalRating,
                feedback
            });
            onUpdate();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to submit manager review');
        } finally {
            setLoading(false);
        }
    };

    if (!review && !isManager) {
        return (
            <div className="text-center py-12 bg-white rounded-lg shadow">
                <h3 className="text-lg font-medium text-gray-900">Performance Review</h3>
                <p className="mt-2 text-sm text-gray-500">You haven't started your performance review for this cycle yet.</p>
                <button
                    onClick={handleCreateReview}
                    disabled={loading}
                    className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                >
                    {loading ? 'Starting...' : 'Start Self Assessment'}
                </button>
                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>
        );
    }

    if (!review) return <div>Loading review...</div>;

    const isSelfSubmitted = review.status !== 'DRAFT';
    const isFinalized = review.status === 'FINALIZED';

    return (
        <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:p-6">
                {error && (
                    <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-4">
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                {/* Self Assessment Section */}
                <div className="mb-8">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Self Assessment</h3>
                    <form onSubmit={handleSubmitSelfAssessment}>
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Self Rating (1-5)</label>
                                <div className="mt-1 flex items-center space-x-4">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            disabled={isSelfSubmitted || isManager}
                                            onClick={() => setSelfRating(star)}
                                            className={`p-2 rounded-full focus:outline-none ${star <= selfRating ? 'text-yellow-400' : 'text-gray-300'
                                                }`}
                                        >
                                            <svg className="h-8 w-8 fill-current" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Self Comments</label>
                                <textarea
                                    rows={4}
                                    disabled={isSelfSubmitted || isManager}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-50"
                                    value={selfComment}
                                    onChange={(e) => setSelfComment(e.target.value)}
                                    placeholder="Describe your achievements and areas for improvement..."
                                />
                            </div>

                            {!isSelfSubmitted && !isManager && (
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        {loading ? 'Submitting...' : 'Submit Self Assessment'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </form>
                </div>

                {/* Manager Review Section - Visible if Self Assessment Submitted */}
                {isSelfSubmitted && (
                    <div className="border-t border-gray-200 pt-8">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Manager Review</h3>
                        <form onSubmit={handleSubmitManagerReview}>
                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Manager Rating (1-5)</label>
                                    <div className="mt-1 flex items-center space-x-4">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                disabled={!isManager || isFinalized}
                                                onClick={() => setManagerRating(star)}
                                                className={`p-2 rounded-full focus:outline-none ${star <= managerRating ? 'text-yellow-400' : 'text-gray-300'
                                                    }`}
                                            >
                                                <svg className="h-8 w-8 fill-current" viewBox="0 0 20 20">
                                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                </svg>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Manager Comments</label>
                                    <textarea
                                        rows={4}
                                        disabled={!isManager || isFinalized}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-50"
                                        value={managerComment}
                                        onChange={(e) => setManagerComment(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Final Rating</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="5"
                                        disabled={!isManager || isFinalized}
                                        className="mt-1 block w-24 border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-50"
                                        value={finalRating}
                                        onChange={(e) => setFinalRating(parseInt(e.target.value))}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Overall Feedback</label>
                                    <textarea
                                        rows={4}
                                        disabled={!isManager || isFinalized}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-50"
                                        value={feedback}
                                        onChange={(e) => setFeedback(e.target.value)}
                                    />
                                </div>

                                {isManager && !isFinalized && (
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                                        >
                                            {loading ? 'Finalizing...' : 'Finalize Review'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReviewForm;
