import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { organizationService, type Department, type Grade, type Designation } from '@/services/organization.service';
import { Loader2 } from 'lucide-react';

interface DesignationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editData?: Designation | null; // For editing in future
}

export default function DesignationModal({ isOpen, onClose, onSuccess, editData }: DesignationModalProps) {
    const [loading, setLoading] = useState(false);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [grades, setGrades] = useState<Grade[]>([]);

    const [formData, setFormData] = useState({
        title: '',
        department: '',
        grade: '',
        group: 'A',
        category: 'Administrative'
    });

    // Reset form when opening
    useEffect(() => {
        if (isOpen) {
            fetchMasters();
            if (editData) {
                // Pre-fill logic would go here
            } else {
                setFormData({
                    title: '',
                    department: '',
                    grade: '',
                    group: 'A',
                    category: 'Administrative'
                });
            }
        }
    }, [isOpen, editData]);

    const fetchMasters = async () => {
        try {
            const [deptRes, gradeRes] = await Promise.all([
                organizationService.getDepartments(),
                organizationService.getGrades()
            ]);
            setDepartments(deptRes.data);
            setGrades(gradeRes.data);
        } catch (error) {
            console.error("Failed to fetch masters", error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await organizationService.createDesignation(formData);
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Auto-set Group based on Grade (Helpers)
    const handleGradeChange = (gradeId: string) => {
        setFormData(prev => ({ ...prev, grade: gradeId }));
        // Optional: Auto-detect group from Grade name if possible, 
        // but for now let user select or default to existing logic
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{editData ? 'Edit Designation' : 'Add New Designation'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Designation Title *</Label>
                        <Input
                            id="title"
                            required
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            placeholder="e.g. Senior Analyst"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="department">Department *</Label>
                        <Select
                            value={formData.department}
                            onValueChange={val => setFormData({ ...formData, department: val })}
                            required
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select Department" />
                            </SelectTrigger>
                            <SelectContent>
                                {departments.map(d => (
                                    <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="grade">Pay Level (Grade) *</Label>
                        <Select
                            value={formData.grade}
                            onValueChange={handleGradeChange}
                            required
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select Pay Level" />
                            </SelectTrigger>
                            <SelectContent>
                                {grades.map(g => (
                                    <SelectItem key={g._id} value={g._id}>
                                        {g.name} (Min: ₹{g.minSalary})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="group">Group *</Label>
                            <Select
                                value={formData.group}
                                onValueChange={val => setFormData({ ...formData, group: val })}
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="A">Group A</SelectItem>
                                    <SelectItem value="B">Group B</SelectItem>
                                    <SelectItem value="C">Group C</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category">Category *</Label>
                            <Select
                                value={formData.category}
                                onValueChange={val => setFormData({ ...formData, category: val })}
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Administrative">Administrative</SelectItem>
                                    <SelectItem value="Technical">Technical</SelectItem>
                                    <SelectItem value="Support">Support</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Create Designation
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
