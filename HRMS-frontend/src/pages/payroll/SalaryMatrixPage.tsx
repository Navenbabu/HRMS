import { useState, useEffect } from 'react';
import { organizationService, type Designation } from '@/services/organization.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function SalaryMatrixPage() {
    const [designations, setDesignations] = useState<Designation[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await organizationService.getDesignations();
            setDesignations(response.data);
        } catch (error) {
            console.error("Failed to fetch salary matrix", error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const getGroupBadgeColor = (group: string) => {
        switch (group) {
            case 'A': return 'bg-purple-100 text-purple-800 hover:bg-purple-100';
            case 'B': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
            case 'C': return 'bg-green-100 text-green-800 hover:bg-green-100';
            default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
        }
    };

    const filteredData = designations.filter(d =>
        d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.department as any)?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.grade?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Group by Department
    const groupedData = filteredData.reduce((acc, curr) => {
        const deptName = (curr.department as any)?.name || 'Unassigned';
        if (!acc[deptName]) acc[deptName] = [];
        acc[deptName].push(curr);
        return acc;
    }, {} as Record<string, Designation[]>);

    const sortedDepartments = Object.keys(groupedData).sort();

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Salary Matrix (7th CPC)</h1>
                    <p className="text-gray-500 mt-1">Official Pay Levels and Salary Ranges by Designation</p>
                </div>
                <div className="relative w-full md:w-72">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                        placeholder="Search department or role..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : (
                <div className="space-y-8">
                    {sortedDepartments.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">No records found matching your search.</div>
                    ) : (
                        sortedDepartments.map(deptName => (
                            <Card key={deptName} className="overflow-hidden">
                                <CardHeader className="bg-gray-50 border-b">
                                    <CardTitle className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                        {deptName}
                                        <Badge variant="outline" className="text-xs font-normal bg-white">
                                            {groupedData[deptName].length} Roles
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-[30%]">Designation</TableHead>
                                                <TableHead>Group</TableHead>
                                                <TableHead>Category</TableHead>
                                                <TableHead>Pay Level</TableHead>
                                                <TableHead className="text-right">Basic Pay Range</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {groupedData[deptName]
                                                .sort((a, b) => (b.grade?.level || 0) - (a.grade?.level || 0)) // Sort by Level Desc
                                                .map((designation) => (
                                                    <TableRow key={designation._id}>
                                                        <TableCell className="font-medium text-gray-900">
                                                            {designation.title}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge className={getGroupBadgeColor(designation.group)}>
                                                                Group {designation.group}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-gray-600">
                                                            {designation.category}
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">
                                                                {designation.grade?.name} (L-{designation.grade?.level})
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="text-right font-medium text-gray-700">
                                                            {formatCurrency(designation.grade?.minSalary)} - {formatCurrency(designation.grade?.maxSalary)}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
