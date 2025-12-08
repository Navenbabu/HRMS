import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Grade, organizationService } from '@/services/organization.service';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface GradeModalProps {
    isOpen: boolean;
    onClose: () => void;
    grade?: Grade | null;
    onSuccess: () => void;
}

export function GradeModal({ isOpen, onClose, grade, onSuccess }: GradeModalProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        level: 1,
        minSalary: 0,
        maxSalary: 0,
        group: 'C', // Default
        defaultSalaryStructure: {
            baseSalary: 0,
            hra: 0,
            da: 0,
            specialAllowance: 0,
            providentFund: 0,
            professionalTax: 0
        }
    });

    useEffect(() => {
        if (grade) {
            setFormData({
                name: grade.name,
                level: grade.level,
                minSalary: grade.minSalary,
                maxSalary: grade.maxSalary,
                group: 'C', // Add to interface if needed
                defaultSalaryStructure: grade.defaultSalaryStructure || {
                    baseSalary: 0, hra: 0, da: 0, specialAllowance: 0, providentFund: 0, professionalTax: 0
                }
            });
        } else {
            setFormData({
                name: '', level: 1, minSalary: 0, maxSalary: 0, group: 'C',
                defaultSalaryStructure: { baseSalary: 0, hra: 0, da: 0, specialAllowance: 0, providentFund: 0, professionalTax: 0 }
            });
        }
    }, [grade, isOpen]);

    const handleSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            defaultSalaryStructure: {
                ...prev.defaultSalaryStructure,
                [name]: parseFloat(value) || 0
            }
        }));
    };

    const handleBasicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            const payload = {
                name: formData.name,
                level: formData.level,
                minSalary: formData.minSalary,
                maxSalary: formData.maxSalary,
                group: formData.group,
                defaultSalaryStructure: formData.defaultSalaryStructure
            };

            if (grade) {
                await organizationService.updateGrade(grade._id, payload);
                toast.success("Grade updated successfully");
            } else {
                await organizationService.createGrade(payload);
                toast.success("Grade created successfully");
            }
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Failed to save grade');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{grade ? 'Edit Grade' : 'Add New Grade'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4 border-b pb-4">
                        <div className="space-y-2">
                            <Label>Grade Name</Label>
                            <Input name="name" value={formData.name} onChange={handleBasicChange} required placeholder="e.g. Level 1" />
                        </div>
                        <div className="space-y-2">
                            <Label>Level (Number)</Label>
                            <Input type="number" name="level" value={formData.level} onChange={handleBasicChange} required />
                        </div>
                        <div className="space-y-2">
                            <Label>Min Salary (Range)</Label>
                            <Input type="number" name="minSalary" value={formData.minSalary} onChange={handleBasicChange} />
                        </div>
                        <div className="space-y-2">
                            <Label>Max Salary (Range)</Label>
                            <Input type="number" name="maxSalary" value={formData.maxSalary} onChange={handleBasicChange} />
                        </div>
                    </div>

                    {/* Default Salary Structure */}
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Default Salary Structure</h3>
                        <p className="text-xs text-gray-500 mb-4">These values will be used for payroll if an employee has no individual salary set.</p>

                        <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                            {/* Earnings */}
                            <div className="col-span-2 font-medium text-green-700">Earnings</div>
                            <div className="space-y-2">
                                <Label>Basic Salary</Label>
                                <Input type="number" name="baseSalary" value={formData.defaultSalaryStructure.baseSalary} onChange={handleSalaryChange} />
                            </div>
                            <div className="space-y-2">
                                <Label>HRA</Label>
                                <Input type="number" name="hra" value={formData.defaultSalaryStructure.hra} onChange={handleSalaryChange} />
                            </div>
                            <div className="space-y-2">
                                <Label>DA</Label>
                                <Input type="number" name="da" value={formData.defaultSalaryStructure.da} onChange={handleSalaryChange} />
                            </div>
                            <div className="space-y-2">
                                <Label>Special Allowance</Label>
                                <Input type="number" name="specialAllowance" value={formData.defaultSalaryStructure.specialAllowance} onChange={handleSalaryChange} />
                            </div>

                            {/* Deductions */}
                            <div className="col-span-2 font-medium text-red-700 mt-2">Deductions</div>
                            <div className="space-y-2">
                                <Label>Provident Fund</Label>
                                <Input type="number" name="providentFund" value={formData.defaultSalaryStructure.providentFund} onChange={handleSalaryChange} />
                            </div>
                            <div className="space-y-2">
                                <Label>Professional Tax</Label>
                                <Input type="number" name="professionalTax" value={formData.defaultSalaryStructure.professionalTax} onChange={handleSalaryChange} />
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Grade
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
