import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { payrollService } from '@/services/payroll.service';
import { SalaryStructure } from '@/types/payroll.types';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface SalaryStructureModalProps {
    isOpen: boolean;
    onClose: () => void;
    employeeId: string;
    onSuccess: () => void;
}

export function SalaryStructureModal({ isOpen, onClose, employeeId, onSuccess }: SalaryStructureModalProps) {
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [formData, setFormData] = useState({
        baseSalary: 0,
        hra: 0,
        da: 0,
        specialAllowance: 0,
        travelAllowance: 0,
        medicalAllowance: 0,
        providentFund: 0,
        professionalTax: 0
    });

    // Fetch existing structure when opening
    useEffect(() => {
        if (isOpen && employeeId) {
            fetchStructure();
        }
    }, [isOpen, employeeId]);

    const fetchStructure = async () => {
        try {
            setFetching(true);
            const response = await payrollService.getSalaryStructure(employeeId);
            if (response.data) {
                // Populate form with existing data
                const { _id, employee, ...salaryFields } = response.data;
                setFormData(prev => ({ ...prev, ...salaryFields }));
            }
        } catch (error) {
            console.error(error);
            // Ignore 404/null data, just means no structure yet
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: parseFloat(value) || 0
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            await payrollService.updateSalaryStructure({
                employeeId,
                ...formData
            });
            toast.success('Salary structure updated successfully');
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Failed to update salary structure');
        } finally {
            setLoading(false);
        }
    };

    // Derived totals for preview
    const totalEarnings = formData.baseSalary + formData.hra + formData.da + formData.specialAllowance + formData.travelAllowance + formData.medicalAllowance;
    const totalDeductions = formData.providentFund + formData.professionalTax;
    const netSalary = totalEarnings - totalDeductions;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Configure Salary Structure</DialogTitle>
                </DialogHeader>

                {fetching ? (
                    <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Earnings */}
                            <div className="space-y-4 border p-4 rounded-lg bg-green-50/50">
                                <h3 className="font-semibold text-green-800">Earnings</h3>
                                <div className="space-y-2">
                                    <Label>Basic Salary</Label>
                                    <Input type="number" name="baseSalary" value={formData.baseSalary} onChange={handleChange} required />
                                </div>
                                <div className="space-y-2">
                                    <Label>HRA</Label>
                                    <Input type="number" name="hra" value={formData.hra} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label>DA</Label>
                                    <Input type="number" name="da" value={formData.da} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Special Allowance</Label>
                                    <Input type="number" name="specialAllowance" value={formData.specialAllowance} onChange={handleChange} />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-2">
                                        <Label>Travel</Label>
                                        <Input type="number" name="travelAllowance" value={formData.travelAllowance} onChange={handleChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Medical</Label>
                                        <Input type="number" name="medicalAllowance" value={formData.medicalAllowance} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="pt-2 border-t flex justify-between font-bold text-green-700">
                                    <span>Total Earnings</span>
                                    <span>₹{totalEarnings.toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Deductions */}
                            <div className="space-y-4 border p-4 rounded-lg bg-red-50/50">
                                <h3 className="font-semibold text-red-800">Deductions</h3>
                                <div className="space-y-2">
                                    <Label>Provident Fund</Label>
                                    <Input type="number" name="providentFund" value={formData.providentFund} onChange={handleChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Professional Tax</Label>
                                    <Input type="number" name="professionalTax" value={formData.professionalTax} onChange={handleChange} />
                                </div>
                                <div className="pt-2 border-t flex justify-between font-bold text-red-700">
                                    <span>Total Deductions</span>
                                    <span>₹{totalDeductions.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        {/* Net Salary Preview */}
                        <div className="bg-blue-50 p-4 rounded-lg flex justify-between items-center border border-blue-200">
                            <span className="text-lg font-bold text-blue-900">Net Salary (Monthly)</span>
                            <span className="text-2xl font-bold text-blue-700">₹{netSalary.toLocaleString()}</span>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                            <Button type="submit" disabled={loading}>
                                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Save Structure
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
