import { useState } from 'react';
import { useUser } from '@/app/context/useUser';
import { useApprovalRequests } from './hooks/useApprovalRequests';
import ApprovalHeader from './components/ApprovalHeader';
import ApprovalList from './components/ApprovalList';
import ApprovalDialogs from './components/ApprovalDialogs';

export default function ApprovalRequests() {
  const { user } = useUser();
  const approvals = useApprovalRequests();
  const [dialog, setDialog] = useState(null);
  const request = approvals.requests.find(row => row._id === dialog?.id);
  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-4 sm:pb-8">
      <ApprovalHeader count={approvals.requests.length} />
      <ApprovalList approvals={approvals} admin={user.role === 'admin'}
        onEditMember={member => setDialog({ type: 'member', id: member._id })}
        onApprove={member => setDialog({ type: 'approve', id: member._id })}/>
      {request && <ApprovalDialogs key={request.updatedAt} request={request} type={dialog.type}
        onClose={() => setDialog(null)} onRefresh={approvals.refresh}/>}
    </div>
  );
}
