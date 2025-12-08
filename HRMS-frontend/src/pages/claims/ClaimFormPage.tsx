import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { claimService } from '@/services/claim.service';
import { Claim, ClaimCategory } from '@/types/claim.types';
import { toast } from 'sonner';

const fallbackCategories: ClaimCategory[] = ['Travel', 'Food', 'Medical', 'Accommodation', 'Office Purchases', 'Training & Events', 'Other'];
const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export default function ClaimFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    category: 'travel' as ClaimCategory,
    title: '',
    description: '',
    amount: '',
    currency: 'INR',
    claimDate: '',
    remarks: ''
  });
  const [files, setFiles] = useState<File[]>([]);
  const [claim, setClaim] = useState<Claim | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string | null>(null);
  const [categories, setCategories] = useState<ClaimCategory[]>(fallbackCategories);

  useEffect(() => {
    const fetchClaim = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await claimService.getClaimById(id);
        setClaim(res.data);
        setForm({
          category: res.data.category,
          title: res.data.title,
          description: res.data.description || '',
          amount: String(res.data.amount),
          currency: res.data.currency || 'INR',
          claimDate: res.data.claimDate?.split('T')[0] || '',
          remarks: res.data.remarks || ''
        });
      } catch (error: any) {
        toast.error(error.response?.data?.error || 'Failed to load claim');
      } finally {
        setLoading(false);
      }
    };
    const fetchCategories = async () => {
      try {
        const res = await claimService.getCategories();
        const list = (res.data || [])
          .filter((c: any) => c.isActive !== false)
          .map((c: any) => c.name || c.code);
        if (list.length) setCategories(list);
      } catch {
        // fall back to defaults
      }
    };
    fetchClaim();
    fetchCategories();
  }, [id]);

  const validate = () => {
    if (!form.title.trim()) return 'Title is required';
    if (!form.amount || Number(form.amount) <= 0) return 'Amount must be greater than 0';
    if (!form.claimDate) return 'Claim date is required';
    if (!form.category) return 'Category is required';
    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowed = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    for (const file of selected) {
      if (file.size > maxSize) {
        toast.error(`File ${file.name} exceeds 5MB limit`);
        return;
      }
      if (!allowed.includes(file.type)) {
        toast.error(`File type not allowed: ${file.name}`);
        return;
      }
    }
    setFiles(selected);
  };

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.name !== name));
  };

  const isEditable = !claim || ['draft', 'submitted'].includes(claim.status);
  const isDraft = !claim || claim.status === 'draft';

  const handleSaveDraft = async () => {
    try {
      const err = validate();
      if (err) {
        setErrors(err);
        return;
      }
      setErrors(null);
      setLoading(true);
      if (isEdit) {
        await claimService.updateClaim(id!, {
          ...form,
          amount: Number(form.amount)
        }, files);
      } else {
        await claimService.createClaim({
          ...form,
          amount: Number(form.amount)
        }, files);
      }
      toast.success('Draft saved');
      navigate('/claims/my-claims');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const err = validate();
      if (err) {
        setErrors(err);
        return;
      }
      setErrors(null);
      setLoading(true);
      const payload = { ...form, amount: Number(form.amount) };
      let claimId = id!;
      if (isEdit) {
        await claimService.updateClaim(id!, payload, files);
      } else {
        const res = await claimService.createClaim(payload, files);
        claimId = res.data._id || res.data.id;
      }
      await claimService.submitClaim(claimId);
      toast.success('Claim submitted');
      navigate('/claims/my-claims');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to submit claim');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{isEdit ? 'Edit Claim' : 'New Claim'}</h1>
        <div className="space-x-2">
          <Button variant="outline" onClick={() => navigate('/claims/my-claims')}>Back</Button>
          <Button onClick={handleSaveDraft} disabled={loading || !isEditable}>Save</Button>
          <Button onClick={handleSubmit} disabled={loading || !isDraft}>
            {loading ? 'Saving...' : 'Submit'}
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Claim Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {errors && <p className="text-sm text-red-600">{errors}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm({ ...form, category: v as ClaimCategory })}
                disabled={!isEditable}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                type="number"
                min="0"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                disabled={!isEditable}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              disabled={!isEditable}
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              disabled={!isEditable}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Claim Date</Label>
              <Input
                type="date"
                value={form.claimDate}
                onChange={(e) => setForm({ ...form, claimDate: e.target.value })}
                disabled={!isEditable}
              />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                disabled={!isEditable}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Remarks (optional)</Label>
            <Textarea
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              rows={2}
              disabled={!isEditable}
            />
          </div>
          <div className="space-y-2">
            <Label>Receipts</Label>
            <Input type="file" multiple accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" onChange={handleFileChange} disabled={!isEditable} />
            {files.length > 0 && (
              <ul className="text-sm text-gray-700 space-y-1">
                {files.map((file) => (
                  <li key={file.name} className="flex items-center justify-between">
                    <span>{file.name}</span>
                    {isEditable && (
                      <Button size="sm" variant="ghost" onClick={() => removeFile(file.name)}>
                        Remove
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {claim?.receipts?.length ? (
              <div className="space-y-2 text-sm text-gray-700">
                <p className="font-medium">Uploaded receipts</p>
                <ul className="list-disc list-inside space-y-1">
                  {claim.receipts.map((r) => (
                    <li key={r.fileUrl}>
                      <a
                        className="text-blue-600 underline"
                        href={`${API_HOST}${r.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {r.fileName}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

