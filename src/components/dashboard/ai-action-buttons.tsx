'use client';

import { useState } from 'react';
import type { Thesis, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Check, ThumbsDown, Wand2, X } from 'lucide-react';
import { getAIApprovalMessage, getAIPoliteRejection } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';

interface AiActionButtonsProps {
  thesis: Thesis;
  currentUser: User;
}

export function AiActionButtons({ thesis, currentUser }: AiActionButtonsProps) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [approvalMessage, setApprovalMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerateRejection = async () => {
    setIsGenerating(true);
    const res = await getAIPoliteRejection(
      rejectionReason || 'The thesis does not meet the required standards.',
      thesis.title,
      currentUser.role
    );
    if (res.success) {
      setRejectionReason(res.message);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: res.message,
      });
    }
    setIsGenerating(false);
  };
  
  const handleGenerateApproval = async () => {
    setIsGenerating(true);
    const res = await getAIApprovalMessage(
      thesis.title,
      currentUser.role
    );
    if (res.success) {
      setApprovalMessage(res.message);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: res.message,
      });
    }
    setIsGenerating(false);
  }

  return (
    <div className="flex gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <ThumbsDown className="mr-2 h-4 w-4" />
            Reject
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Thesis</DialogTitle>
            <DialogDescription>
              Provide a reason for rejection. An AI-generated polite message can be created.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Label htmlFor="reason">Rejection Reason</Label>
            {isGenerating ? (
                <div className="space-y-2">
                    <Skeleton className="h-24 w-full" />
                </div>
            ) : (
                <Textarea
                    id="reason"
                    placeholder="e.g., Needs more data analysis..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={5}
                />
            )}
            <Button variant="ghost" onClick={handleGenerateRejection} disabled={isGenerating}>
              <Wand2 className="mr-2 h-4 w-4" />
              {isGenerating ? 'Generating...' : 'Generate with AI'}
            </Button>
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive">Confirm Rejection</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog onOpenChange={(open) => !open && setApprovalMessage('')}>
        <DialogTrigger asChild>
            <Button size="sm" onClick={handleGenerateApproval}>
                <Check className="mr-2 h-4 w-4" />
                Approve
            </Button>
        </DialogTrigger>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Approve Thesis</DialogTitle>
                <DialogDescription>
                    The following approval notification will be sent.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                {isGenerating && !approvalMessage ? (
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                ): (
                    <p className="text-sm text-muted-foreground p-4 bg-muted rounded-md">{approvalMessage || "Click 'Confirm Approval' to finalize."}</p>
                )}
            </div>
             <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button>Confirm Approval</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
