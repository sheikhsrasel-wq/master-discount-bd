import React, { useState, useEffect } from 'react';
import { ClipboardList, User, Clock, Activity } from 'lucide-react';

interface ActivityLog {
  id: number;
  user_id: number;
  user_name: string;
  action: string;
  details: string;
  created_at: string;
}

export default function AdminLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/admin/logs', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setLogs);
  }, []);

  const getActionColor = (action: string) => {
    if (action.includes('ADD')) return 'bg-emerald-100 text-emerald-700';
    if (action.includes('DELETE')) return 'bg-red-100 text-red-700';
    if (action.includes('UPDATE')) return 'bg-blue-100 text-blue-700';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-slate-800">Activity Logs</h1>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-6 border-b bg-slate-50 flex items-center gap-2 font-bold text-slate-600">
          <ClipboardList size={20} /> System Activity History
        </div>
        <div className="divide-y">
          {logs.map(log => (
            <div key={log.id} className="p-6 hover:bg-slate-50 transition-colors flex items-start gap-4">
              <div className={`p-2 rounded-full ${getActionColor(log.action)}`}>
                <Activity size={20} />
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start mb-1">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${getActionColor(log.action)}`}>
                    {log.action}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={12} />
                    {new Date(log.created_at).toLocaleString()}
                  </div>
                </div>
                <p className="text-slate-800 font-medium mb-1">{log.details}</p>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <User size={12} />
                  Performed by: <span className="font-bold">{log.user_name}</span>
                </div>
              </div>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="p-12 text-center text-slate-400">
              No activity logs found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
