'use client';

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, BedDouble, AlertOctagon, Bell, Clipboard, BookOpen, 
  Plus, Search, ShieldAlert, CheckCircle2, Clock, Calendar, ShieldCheck, 
  Check, X, Hourglass, Save, LogOut, QrCode
} from 'lucide-react';

export default function WardenPortal() {
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'complaints' | 'visitors' | 'notices' | 'outpass'>('overview');
  
  // Data State
  const [students, setStudents] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [visitors, setVisitors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected Hostel Block for Warden
  const [selectedBlock, setSelectedBlock] = useState('Boys Hostel A');

  // Attendance State (simulated night roll call)
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE'>>({});
  const [attendanceSuccess, setAttendanceSuccess] = useState('');

  // Modals state
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [isVisitorModalOpen, setIsVisitorModalOpen] = useState(false);
  const [isResolvingComplaint, setIsResolvingComplaint] = useState(false);
  const [isResolvingOutpass, setIsResolvingOutpass] = useState(false);

  // Form Fields State
  const [noticeForm, setNoticeForm] = useState({
    title: '', content: '', priority: 'INFO', expiresAt: ''
  });
  const [visitorForm, setVisitorForm] = useState({
    visitorName: '', visitorPhone: '', purpose: '', studentProfileId: ''
  });
  const [complaintResolution, setComplaintResolution] = useState({
    id: '', status: 'IN_PROGRESS', remarks: ''
  });
  const [outpassResolution, setOutpassResolution] = useState({
    id: '', status: 'RESOLVED', remarks: ''
  });

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, roomsRes, complaintsRes, noticesRes, visitorsRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/rooms'),
        fetch('/api/complaints'),
        fetch('/api/notices'),
        fetch('/api/visitors')
      ]);

      if (studentsRes.ok) setStudents(await studentsRes.json());
      if (roomsRes.ok) setRooms(await roomsRes.json());
      if (complaintsRes.ok) setComplaints(await complaintsRes.json());
      if (noticesRes.ok) setNotices(await noticesRes.json());
      if (visitorsRes.ok) setVisitors(await visitorsRes.json());
    } catch (err) {
      console.error('Failed to load warden data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter students based on selected block
  const blockStudents = students.filter(s => s.room?.hostelName === selectedBlock);
  const blockRooms = rooms.filter(r => r.hostelName === selectedBlock);
  
  // Differentiate ordinary complaints vs outpass tickets
  const blockComplaints = complaints.filter(
    (c) =>
      c.student?.room?.hostelName === selectedBlock &&
      c.category !== 'OUTPASS' &&
      c.category !== 'ROOM_CHANGE' &&
      c.category !== 'MEAL_FEEDBACK'
  );
  const blockOutpasses = complaints.filter(c => c.student?.room?.hostelName === selectedBlock && c.category === 'OUTPASS');
  
  const blockVisitors = visitors.filter(v => v.student?.room?.hostelName === selectedBlock);

  const loadAttendanceForDate = async (date: string, block: string) => {
    const defaults: Record<string, 'PRESENT' | 'ABSENT' | 'LATE'> = {};
    blockStudents.forEach((s) => {
      defaults[s.id] = 'PRESENT';
    });

    try {
      const res = await fetch(
        `/api/attendance?hostelBlock=${encodeURIComponent(block)}&recordDate=${date}`
      );
      if (res.ok) {
        const saved = await res.json();
        saved.forEach((row: any) => {
          defaults[row.studentProfileId] = row.status;
        });
      }
    } catch (err) {
      console.error('Failed to load attendance', err);
    }

    setAttendanceRecords(defaults);
  };

  useEffect(() => {
    if (blockStudents.length > 0) {
      loadAttendanceForDate(attendanceDate, selectedBlock);
    }
  }, [students, selectedBlock, attendanceDate]);

  const handleSaveAttendance = async () => {
    setAttendanceSuccess('');
    try {
      const records = Object.entries(attendanceRecords).map(([studentProfileId, status]) => ({
        studentProfileId,
        status,
      }));

      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recordDate: attendanceDate,
          hostelBlock: selectedBlock,
          recordedBy: 'Warden',
          records,
        }),
      });

      if (res.ok) {
        setAttendanceSuccess(`Night roll call saved for ${selectedBlock} on ${attendanceDate}.`);
        setTimeout(() => setAttendanceSuccess(''), 4000);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Notice Submission
  const handleNoticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const title = noticeForm.title.trim();
    const content = noticeForm.content.trim();
    if (!title || !content) {
      setFormError('Please enter both a notice title and content.');
      return;
    }

    try {
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          priority: noticeForm.priority,
          expiresAt: noticeForm.expiresAt || undefined,
          postedBy: 'Warden Suresh',
        }),
      });
      if (res.ok) {
        setFormSuccess('Announcement broadcasted successfully!');
        setNoticeForm({ title: '', content: '', priority: 'INFO', expiresAt: '' });
        setTimeout(() => setIsNoticeModalOpen(false), 1000);
        fetchData();
      } else {
        const err = await res.json();
        setFormError(err.error || 'Failed to post notice');
      }
    } catch (err) {
      setFormError('Network error.');
    }
  };

  // Visitor check-in
  const handleVisitorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    try {
      const res = await fetch('/api/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(visitorForm),
      });
      if (res.ok) {
        setFormSuccess('Visitor checked in successfully!');
        setVisitorForm({ visitorName: '', visitorPhone: '', purpose: '', studentProfileId: '' });
        setTimeout(() => setIsVisitorModalOpen(false), 1000);
        fetchData();
      } else {
        const err = await res.json();
        setFormError(err.error || 'Failed to check in visitor');
      }
    } catch (err) {
      setFormError('Network error.');
    }
  };

  const handleVisitorCheckout = async (logId: string) => {
    try {
      const res = await fetch(`/api/visitors/${logId}`, { method: 'PUT' });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Resolve complaint
  const handleResolveComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/complaints/${complaintResolution.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: complaintResolution.status,
          remarks: complaintResolution.remarks
        }),
      });
      if (res.ok) {
        setIsResolvingComplaint(false);
        setComplaintResolution({ id: '', status: 'IN_PROGRESS', remarks: '' });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Resolve Outpass (Approve/Decline)
  const handleResolveOutpass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/complaints/${outpassResolution.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: outpassResolution.status,
          remarks: outpassResolution.remarks
        }),
      });
      if (res.ok) {
        setIsResolvingOutpass(false);
        setOutpassResolution({ id: '', status: 'RESOLVED', remarks: '' });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalCapacity = blockRooms.reduce((sum, r) => sum + r.capacity, 0);
  const totalOccupied = blockRooms.reduce((sum, r) => sum + r.students.length, 0);
  const occupancyPercentage = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      
      {/* Sidebar Controls */}
      <div className="lg:col-span-3 flex flex-col space-y-4">
        
        {/* Warden Badge & Block Selection */}
        <div className="glass-card rounded-2xl p-5 border border-purple-500/20 bg-gradient-to-b from-purple-950/20 to-indigo-950/10 text-left space-y-4">
          <div className="flex items-center space-x-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">Hostel Warden</p>
              <p className="text-[10px] text-slate-400 font-semibold font-mono">Suresh Kumar</p>
            </div>
          </div>

          <div className="border-t border-[rgba(255,255,255,0.05)] pt-3 space-y-2">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Select Managed Block</label>
            <select
              value={selectedBlock}
              onChange={(e) => setSelectedBlock(e.target.value)}
              className="glass-input w-full rounded-lg px-2.5 py-1.5 text-xs border border-purple-500/20 text-slate-200"
            >
              <option value="Boys Hostel A" className="bg-[#0f172a] text-slate-300">Boys Hostel A</option>
              <option value="Girls Hostel B" className="bg-[#0f172a] text-slate-300">Girls Hostel B</option>
            </select>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="glass-card rounded-2xl p-4 border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)]">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-3 text-left">Supervisor Desk</p>
          <nav className="space-y-1">
            {[
              { id: 'overview', label: 'Block Overview', icon: LayoutDashboard },
              { id: 'attendance', label: 'Night Roll Call', icon: Calendar },
              { id: 'outpass', label: 'Outpass Requests', icon: QrCode },
              { id: 'complaints', label: 'Service Tickets', icon: AlertOctagon },
              { id: 'visitors', label: 'Visitor Logs', icon: Clipboard },
              { id: 'notices', label: 'Notice Bulletin', icon: Bell },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-medium transition-all cursor-pointer ${
                    activeTab === tab.id 
                      ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 border border-purple-500/30 text-white font-semibold' 
                      : 'text-slate-400 hover:bg-[rgba(255,255,255,0.03)] hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Work Area */}
      <div className="lg:col-span-9 space-y-6">
        
        {loading ? (
          <div className="glass-card flex h-96 w-full items-center justify-center rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)]">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-500 border-t-transparent"></div>
          </div>
        ) : (
          <>
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6 text-left">
                {/* Metric Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Residents</p>
                    <p className="text-3xl font-extrabold text-white mt-2">{blockStudents.length}</p>
                    <div className="absolute right-3 bottom-3 text-purple-500/10"><Users className="h-10 w-10" /></div>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Occupancy</p>
                    <p className="text-3xl font-extrabold text-emerald-400 mt-2">{occupancyPercentage}%</p>
                    <p className="text-[10px] text-slate-400 mt-1">{totalOccupied} of {totalCapacity} rooms filled</p>
                    <div className="absolute right-3 bottom-3 text-emerald-500/10"><BedDouble className="h-10 w-10" /></div>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Outpasses</p>
                    <p className="text-3xl font-extrabold text-amber-400 mt-2">
                      {blockOutpasses.filter(o => o.status === 'PENDING').length}
                    </p>
                    <div className="absolute right-3 bottom-3 text-amber-500/10"><QrCode className="h-10 w-10" /></div>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Visitors Checked In</p>
                    <p className="text-3xl font-extrabold text-indigo-400 mt-2">
                      {blockVisitors.filter(v => v.status === 'CHECKED_IN').length}
                    </p>
                    <div className="absolute right-3 bottom-3 text-indigo-500/10"><Clipboard className="h-10 w-10" /></div>
                  </div>
                </div>

                {/* Rooms Matrix status list */}
                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6">
                  <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Room Allocation Matrix ({selectedBlock})</h3>
                  
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {blockRooms.map(r => {
                      const isFull = r.students.length >= r.capacity;
                      return (
                        <div key={r.id} className="rounded-xl border border-[rgba(255,255,255,0.04)] bg-[rgba(15,23,42,0.3)] p-4 flex flex-col justify-between space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-white font-mono">Room {r.roomNumber}</span>
                            <span className={`rounded px-1.5 py-0.5 text-[8px] font-bold ${
                              isFull ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            }`}>
                              {r.students.length}/{r.capacity} Occupied
                            </span>
                          </div>

                          <div className="space-y-1">
                            {r.students.length > 0 ? (
                              r.students.map((st: any) => (
                                <p key={st.id} className="text-[11px] text-slate-300 truncate font-semibold">• {st.user.name}</p>
                              ))
                            ) : (
                              <p className="text-[10px] text-slate-500 italic">Unoccupied room</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* NIGHT ATTENDANCE TAB */}
            {activeTab === 'attendance' && (
              <div className="space-y-4 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Nightly Roll Call Attendance Checker</h3>
                    <p className="text-[11px] text-slate-400">Mark student checks for nightly locks and security updates</p>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <input
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      className="glass-input rounded-xl px-3 py-1.5 text-xs text-slate-300"
                    />
                    <button
                      onClick={handleSaveAttendance}
                      className="rounded-xl bg-purple-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-purple-500 cursor-pointer transition-all flex items-center space-x-1.5 shadow-md shadow-purple-600/10"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Compile Roll Call</span>
                    </button>
                  </div>
                </div>

                {attendanceSuccess && (
                  <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 font-medium">
                    {attendanceSuccess}
                  </div>
                )}

                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider text-left">
                        <th className="px-6 py-4">Student details</th>
                        <th className="px-6 py-4">Room No</th>
                        <th className="px-6 py-4 text-right">Attendance Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                      {blockStudents.length > 0 ? (
                        blockStudents.map((s) => (
                          <tr key={s.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-white">{s.user.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{s.rollNumber}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-block rounded bg-[rgba(99,102,241,0.1)] border border-[rgba(99,102,241,0.2)] px-2 py-0.5 font-bold text-indigo-400 font-mono text-[10px]">
                                Room {s.room?.roomNumber || 'N/A'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="inline-flex rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#0f172a] p-1 space-x-1">
                                {[
                                  { id: 'PRESENT', label: 'Present', color: 'text-emerald-400 hover:bg-emerald-500/10' },
                                  { id: 'ABSENT', label: 'Absent', color: 'text-rose-400 hover:bg-rose-500/10' },
                                  { id: 'LATE', label: 'Late check', color: 'text-amber-400 hover:bg-amber-500/10' }
                                ].map((opt) => {
                                  const isActive = attendanceRecords[s.id] === opt.id;
                                  return (
                                    <button
                                      key={opt.id}
                                      onClick={() => setAttendanceRecords({ ...attendanceRecords, [s.id]: opt.id as any })}
                                      className={`rounded px-2.5 py-1 text-[10px] font-bold cursor-pointer transition-all ${
                                        isActive 
                                          ? opt.id === 'PRESENT' ? 'bg-emerald-600 text-white shadow-md' :
                                            opt.id === 'ABSENT' ? 'bg-rose-600 text-white shadow-md' :
                                            'bg-amber-600 text-white shadow-md'
                                          : `text-slate-400 ${opt.color}`
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-slate-500 italic">
                            No students registered under {selectedBlock}.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* OUTPASS REQUESTS TAB */}
            {activeTab === 'outpass' && (
              <div className="space-y-4 text-left">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Leave Outpass Approval Registry ({selectedBlock})</h3>
                
                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                        <th className="px-6 py-4">Resident</th>
                        <th className="px-6 py-4">Room No</th>
                        <th className="px-6 py-4">Destination & Details</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                      {blockOutpasses.length > 0 ? (
                        blockOutpasses.map((pass) => (
                          <tr key={pass.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-white">{pass.student.user.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{pass.student.rollNumber}</p>
                            </td>
                            <td className="px-6 py-4 font-mono font-bold text-indigo-400">Room {pass.student.room?.roomNumber || 'N/A'}</td>
                            <td className="px-6 py-4 max-w-xs">
                              <p className="font-bold text-slate-200">{pass.title.replace('Gate Pass:', '')}</p>
                              <p className="text-[10px] text-slate-400 mt-1 italic leading-relaxed">{pass.description}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                                pass.status === 'RESOLVED' || pass.status === 'IN_PROGRESS'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : pass.status === 'PENDING'
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-rose-950 text-rose-300 border border-rose-800'
                              }`}>
                                {pass.status === 'RESOLVED' || pass.status === 'IN_PROGRESS' ? 'APPROVED' : pass.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              {pass.status === 'PENDING' && (
                                <button
                                  onClick={() => {
                                    setOutpassResolution({ id: pass.id, status: 'RESOLVED', remarks: '' });
                                    setIsResolvingOutpass(true);
                                  }}
                                  className="rounded border border-purple-800 bg-purple-950/20 px-3 py-1.5 font-bold text-purple-400 hover:bg-purple-700 hover:text-white transition-all cursor-pointer inline-flex items-center space-x-1"
                                >
                                  <span>Review Pass</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-slate-500 italic">
                            No outing requests logged in this block.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SERVICE TICKETS COMPLAINTS TAB */}
            {activeTab === 'complaints' && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider text-left">Resident Service Tickets ({selectedBlock})</h3>
                
                <div className="space-y-4">
                  {blockComplaints.length > 0 ? (
                    blockComplaints.map((c) => (
                      <div key={c.id} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 text-left space-y-4 relative overflow-hidden">
                        <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                          c.status === 'RESOLVED' ? 'bg-emerald-500' :
                          c.status === 'IN_PROGRESS' ? 'bg-purple-500' : 'bg-rose-500'
                        }`} />

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[rgba(255,255,255,0.05)] pb-3">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                c.severity === 'HIGH' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                                c.severity === 'MEDIUM' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                                'bg-slate-950 text-slate-300 border border-slate-800'
                              }`}>
                                {c.severity} Severity
                              </span>
                              <span className="text-[10px] text-purple-400 font-bold uppercase">{c.category}</span>
                            </div>
                            <h4 className="text-base font-bold text-white mt-1">{c.title}</h4>
                          </div>

                          <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase ${
                            c.status === 'RESOLVED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                            c.status === 'IN_PROGRESS' ? 'bg-purple-950 text-purple-300 border border-purple-800' :
                            'bg-rose-950 text-rose-300 border border-rose-800'
                          }`}>
                            {c.status.replace('_', ' ')}
                          </span>
                        </div>

                        <div>
                          <p className="text-xs text-slate-300 font-medium leading-relaxed">{c.description}</p>
                          <div className="flex items-center space-x-2 text-[10px] text-slate-500 mt-2">
                            <span>Resident: <strong className="text-slate-400">{c.student.user.name}</strong></span>
                            <span>•</span>
                            <span>Room: <strong className="text-slate-400">Room {c.student.room?.roomNumber || 'N/A'}</strong></span>
                            <span>•</span>
                            <span>Date: <strong className="text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</strong></span>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[rgba(15,23,42,0.4)] border border-[rgba(255,255,255,0.05)] p-4 space-y-2">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resolution Status & Comments</p>
                          {c.remarks ? (
                            <p className="text-xs text-slate-300 font-medium leading-relaxed">{c.remarks}</p>
                          ) : (
                            <p className="text-xs text-slate-500 italic">No supervisor comments appended yet.</p>
                          )}

                          <div className="pt-2 flex justify-end">
                            <button
                              onClick={() => {
                                setComplaintResolution({ id: c.id, status: c.status, remarks: c.remarks || '' });
                                setIsResolvingComplaint(true);
                              }}
                              className="rounded-lg border border-[rgba(139,92,246,0.2)] bg-[rgba(139,92,246,0.05)] px-3 py-1.5 text-[10px] font-bold text-purple-400 hover:bg-purple-600 hover:text-white transition-all cursor-pointer"
                            >
                              Resolve Ticket
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                      No complaints registered in this block.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VISITOR LOG TAB */}
            {activeTab === 'visitors' && (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Gate Visitor Ledger ({selectedBlock})</h3>
                  <button
                    onClick={() => {
                      setVisitorForm({ visitorName: '', visitorPhone: '', purpose: '', studentProfileId: '' });
                      setIsVisitorModalOpen(true);
                    }}
                    className="flex items-center justify-center space-x-2 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-purple-500 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Check In Visitor</span>
                  </button>
                </div>

                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                        <th className="px-6 py-4">Visitor</th>
                        <th className="px-6 py-4">Purpose</th>
                        <th className="px-6 py-4">Student Host</th>
                        <th className="px-6 py-4">Arrival</th>
                        <th className="px-6 py-4">Departure</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                      {blockVisitors.length > 0 ? (
                        blockVisitors.map((v) => (
                          <tr key={v.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-white">{v.visitorName}</p>
                              <p className="text-[10px] text-slate-500 mt-0.5">{v.visitorPhone}</p>
                            </td>
                            <td className="px-6 py-4">{v.purpose}</td>
                            <td className="px-6 py-4">
                              <p className="font-semibold text-slate-200">{v.student.user.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Room {v.student.room?.roomNumber}</p>
                            </td>
                            <td className="px-6 py-4">{new Date(v.checkInTime).toLocaleString()}</td>
                            <td className="px-6 py-4">
                              {v.checkOutTime ? new Date(v.checkOutTime).toLocaleString() : <span className="text-slate-500 italic">Inside campus</span>}
                            </td>
                            <td className="px-6 py-4 text-right">
                              {v.status === 'CHECKED_IN' && (
                                <button
                                  onClick={() => handleVisitorCheckout(v.id)}
                                  className="rounded border border-rose-950 bg-rose-950/20 px-2 py-1 text-[10px] font-bold text-rose-400 hover:bg-rose-900 hover:text-white transition-all cursor-pointer"
                                >
                                  Checkout
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-slate-500 italic">
                            No visitor records lodged today.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* NOTICE BOARD BULLETIN TAB */}
            {activeTab === 'notices' && (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Circular Broadcasts</h3>
                  <button
                    onClick={() => {
                      setNoticeForm({ title: '', content: '', priority: 'INFO', expiresAt: '' });
                      setIsNoticeModalOpen(true);
                    }}
                    className="flex items-center justify-center space-x-2 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-purple-500 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Publish Announcement</span>
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {notices.map((n) => (
                    <div key={n.id} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                            n.priority === 'URGENT' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                            n.priority === 'WARNING' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                            'bg-purple-950 text-purple-300 border border-purple-800'
                          }`}>
                            {n.priority}
                          </span>
                          <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-base font-bold text-white mt-3">{n.title}</h4>
                        <p className="text-xs text-slate-300 mt-2 leading-relaxed whitespace-pre-wrap">{n.content}</p>
                      </div>

                      <div className="border-t border-[rgba(255,255,255,0.05)] pt-3 mt-4 text-[10px] text-slate-500 flex items-center justify-between">
                        <span>Posted by: {n.postedBy}</span>
                        <span>Announcement</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </>
        )}

      </div>

      {/* -------------------- MODALS & OVERLAYS -------------------- */}

      {/* 1. Resolve Complaint Modal */}
      {isResolvingComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Resolve Complaint Ticket</h3>
              <button onClick={() => setIsResolvingComplaint(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            <form onSubmit={handleResolveComplaint} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Ticket Status</label>
                <select
                  value={complaintResolution.status}
                  onChange={(e) => setComplaintResolution({ ...complaintResolution, status: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="PENDING" className="bg-[#0f172a] text-slate-300">PENDING</option>
                  <option value="IN_PROGRESS" className="bg-[#0f172a] text-slate-300">IN PROGRESS</option>
                  <option value="RESOLVED" className="bg-[#0f172a] text-slate-300">RESOLVED</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Resolution Remarks / Action Taken</label>
                <textarea
                  required rows={4}
                  value={complaintResolution.remarks}
                  onChange={(e) => setComplaintResolution({ ...complaintResolution, remarks: e.target.value })}
                  placeholder="e.g. Action completed / remarks logged"
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsResolvingComplaint(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500 cursor-pointer shadow-md"
                >
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Review Outpass Approval Modal */}
      {isResolvingOutpass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Review Leave Outpass</h3>
              <button onClick={() => setIsResolvingOutpass(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            <form onSubmit={handleResolveOutpass} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Approval Action</label>
                <select
                  value={outpassResolution.status}
                  onChange={(e) => setOutpassResolution({ ...outpassResolution, status: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="RESOLVED" className="bg-[#0f172a] text-slate-300">APPROVE OUTPASS</option>
                  <option value="PENDING" className="bg-[#0f172a] text-slate-300">KEEP PENDING</option>
                  <option value="IN_PROGRESS" className="bg-[#0f172a] text-slate-300">DECLINE / DEFER</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Warden Comments / Parent Check Remarks</label>
                <textarea
                  required rows={4}
                  value={outpassResolution.remarks}
                  onChange={(e) => setOutpassResolution({ ...outpassResolution, remarks: e.target.value })}
                  placeholder="e.g. Verified with father on phone. Leave approved."
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsResolvingOutpass(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500 cursor-pointer shadow-md"
                >
                  Save Outpass Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Publish Notice Modal */}
      {isNoticeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Broadcast Announcement</h3>
              <button onClick={() => setIsNoticeModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleNoticeSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notice Title</label>
                <input
                  type="text" required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder="e.g. Warden Check circular"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Announcement Priority</label>
                <select
                  value={noticeForm.priority}
                  onChange={(e) => setNoticeForm({ ...noticeForm, priority: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="INFO" className="bg-[#0f172a] text-slate-300">INFO</option>
                  <option value="WARNING" className="bg-[#0f172a] text-slate-300">WARNING</option>
                  <option value="URGENT" className="bg-[#0f172a] text-slate-300">URGENT</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Content</label>
                <textarea
                  required rows={5}
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  placeholder="Draft details..."
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsNoticeModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500 cursor-pointer shadow-md"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Check In Visitor Modal */}
      {isVisitorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Check In Gate Visitor</h3>
              <button onClick={() => setIsVisitorModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleVisitorSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Visitor Full Name</label>
                <input
                  type="text" required
                  value={visitorForm.visitorName}
                  onChange={(e) => setVisitorForm({ ...visitorForm, visitorName: e.target.value })}
                  placeholder="e.g. Ramesh Chandra"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Visitor Phone Number</label>
                <input
                  type="text" required
                  value={visitorForm.visitorPhone}
                  onChange={(e) => setVisitorForm({ ...visitorForm, visitorPhone: e.target.value })}
                  placeholder="e.g. +91 99887 76655"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Purpose of Visit</label>
                <input
                  type="text" required
                  value={visitorForm.purpose}
                  onChange={(e) => setVisitorForm({ ...visitorForm, purpose: e.target.value })}
                  placeholder="e.g. Parent Meetup"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Student Host</label>
                <select
                  required
                  value={visitorForm.studentProfileId}
                  onChange={(e) => setVisitorForm({ ...visitorForm, studentProfileId: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="" className="bg-[#0f172a] text-slate-500">Select host student...</option>
                  {blockStudents.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#0f172a] text-slate-300">
                      {s.user.name} (Room {s.room?.roomNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsVisitorModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500 cursor-pointer shadow-md"
                >
                  Confirm Check-In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
