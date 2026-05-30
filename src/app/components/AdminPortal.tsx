'use client';

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, BedDouble, CreditCard, AlertOctagon, 
  Plus, Search, Trash2, Edit2, CheckCircle2, Clock, AlertTriangle, 
  Sparkles, DollarSign, Eye, Wrench, ShieldAlert, BadgeInfo,
  Bell, BookOpen, Clipboard, Download, ArrowRight, Save, Star
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import PasswordInput from './PasswordInput';

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'rooms' | 'fees' | 'complaints' | 'notices' | 'visitors' | 'meals'>('overview');
  
  // Data State
  const [students, setStudents] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [feeStats, setFeeStats] = useState<any>({ totalCollected: 0, totalPending: 0, totalOverdue: 0, totalInvoiced: 0 });
  const [complaints, setComplaints] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [visitors, setVisitors] = useState<any[]>([]);
  const [meals, setMeals] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [studentSearch, setStudentSearch] = useState('');
  const [roomFilter, setRoomFilter] = useState('ALL');
  const [complaintFilter, setComplaintFilter] = useState('ALL');

  // Modals state
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [isVisitorModalOpen, setIsVisitorModalOpen] = useState(false);

  // Form Fields State
  const [studentForm, setStudentForm] = useState({
    name: '', email: '', password: 'password123', rollNumber: '', 
    phone: '', gender: 'Male', emergencyContact: '', roomId: '', status: 'ACTIVE'
  });
  const [roomForm, setRoomForm] = useState({
    roomNumber: '', hostelName: 'Boys Hostel A', type: 'DOUBLE', 
    acType: 'NON_AC', capacity: '2', rentAmount: ''
  });
  const [feeForm, setFeeForm] = useState({
    studentProfileId: 'ALL', amount: '', dueDate: ''
  });
  const [complaintResolution, setComplaintResolution] = useState({
    id: '', status: 'IN_PROGRESS', remarks: ''
  });
  const [isResolvingComplaint, setIsResolvingComplaint] = useState(false);

  // New forms
  const [noticeForm, setNoticeForm] = useState({
    title: '', content: '', priority: 'INFO', expiresAt: ''
  });
  const [visitorForm, setVisitorForm] = useState({
    visitorName: '', visitorPhone: '', purpose: '', studentProfileId: ''
  });
  const [editingMeal, setEditingMeal] = useState<{day: string, mealType: string, menuItems: string} | null>(null);

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [studentsRes, roomsRes, feesRes, complaintsRes, noticesRes, visitorsRes, mealsRes, activitiesRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/rooms'),
        fetch('/api/fees'),
        fetch('/api/complaints'),
        fetch('/api/notices'),
        fetch('/api/visitors'),
        fetch('/api/meals'),
        fetch('/api/activity')
      ]);

      if (studentsRes.ok) setStudents(await studentsRes.json());
      if (roomsRes.ok) setRooms(await roomsRes.json());
      
      if (feesRes.ok) {
        const feeData = await feesRes.json();
        setPayments(feeData.payments);
        setFeeStats(feeData.stats);
      }

      if (complaintsRes.ok) setComplaints(await complaintsRes.json());
      if (noticesRes.ok) setNotices(await noticesRes.json());
      if (visitorsRes.ok) setVisitors(await visitorsRes.json());
      if (mealsRes.ok) setMeals(await mealsRes.json());
      if (activitiesRes.ok) setActivities(await activitiesRes.json());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const url = editingStudent ? `/api/students/${editingStudent.id}` : '/api/students';
    const method = editingStudent ? 'PUT' : 'POST';

    try {
      const payload: Record<string, string> = { ...studentForm };
      if (editingStudent && !payload.password?.trim()) {
        delete payload.password;
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess(editingStudent ? 'Student updated successfully!' : 'Student registered successfully!');
        setStudentForm({
          name: '', email: '', password: 'password123', rollNumber: '', 
          phone: '', gender: 'Male', emergencyContact: '', roomId: '', status: 'ACTIVE'
        });
        setEditingStudent(null);
        setTimeout(() => setIsStudentModalOpen(false), 1000);
        fetchData();
      } else {
        setFormError(data.error || 'Failed to submit student form');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    }
  };

  const handleEditStudent = (student: any) => {
    setEditingStudent(student);
    setStudentForm({
      name: student.user.name,
      email: student.user.email,
      password: '', // hidden
      rollNumber: student.rollNumber,
      phone: student.phone,
      gender: student.gender,
      emergencyContact: student.emergencyContact,
      roomId: student.roomId || '',
      status: student.status,
    });
    setFormError('');
    setFormSuccess('');
    setIsStudentModalOpen(true);
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!confirm('Are you sure you want to delete this student profile? This will also remove their user credentials.')) return;
    try {
      const res = await fetch(`/api/students/${studentId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete student');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomForm),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Room added successfully!');
        setRoomForm({
          roomNumber: '', hostelName: 'Boys Hostel A', type: 'DOUBLE', 
          acType: 'NON_AC', capacity: '2', rentAmount: ''
        });
        setTimeout(() => setIsRoomModalOpen(false), 1000);
        fetchData();
      } else {
        setFormError(data.error || 'Failed to add room');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Are you sure you want to delete this room? Allocated students will be unallocated.')) return;
    try {
      const res = await fetch(`/api/rooms/${roomId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete room');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    try {
      const res = await fetch('/api/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feeForm),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess(data.message || 'Invoice generated successfully!');
        setFeeForm({ studentProfileId: 'ALL', amount: '', dueDate: '' });
        setTimeout(() => setIsFeeModalOpen(false), 1500);
        fetchData();
      } else {
        setFormError(data.error || 'Failed to generate invoice');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    }
  };

  const handleMarkAsPaid = async (paymentId: string) => {
    try {
      const res = await fetch(`/api/fees/${paymentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: 'PAID' }),
      });
      if (res.ok) {
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update payment status');
      }
    } catch (err) {
      console.error(err);
    }
  };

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
          postedBy: 'Admin Manager',
        }),
      });
      if (res.ok) {
        setFormSuccess('Notice published successfully!');
        setNoticeForm({ title: '', content: '', priority: 'INFO', expiresAt: '' });
        setTimeout(() => setIsNoticeModalOpen(false), 1000);
        fetchData();
      } else {
        const err = await res.json();
        setFormError(err.error || 'Failed to publish notice');
      }
    } catch (err) {
      setFormError('Network error.');
    }
  };

  const handleDeleteNotice = async (noticeId: string) => {
    if (!confirm('Are you sure you want to remove this notice?')) return;
    try {
      const res = await fetch(`/api/notices/${noticeId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Visitor Check In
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

  // Meal Update
  const handleMealSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMeal) return;
    try {
      const res = await fetch('/api/meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weekLabel: '2026-W22',
          day: editingMeal.day,
          mealType: editingMeal.mealType,
          menuItems: editingMeal.menuItems,
        }),
      });
      if (res.ok) {
        setEditingMeal(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CSV Exporters
  const handleExportStudents = () => {
    const headers = ['Name', 'Email', 'RollNumber', 'Phone', 'Gender', 'RoomNumber', 'Hostel', 'Status'];
    const csvData = students.map(s => ({
      Name: s.user.name,
      Email: s.user.email,
      RollNumber: s.rollNumber,
      Phone: s.phone,
      Gender: s.gender,
      RoomNumber: s.room ? s.room.roomNumber : 'Unallocated',
      Hostel: s.room ? s.room.hostelName : 'N/A',
      Status: s.status
    }));
    
    exportCSV(csvData, 'students_registry.csv', headers);
  };

  const handleExportBilling = () => {
    const headers = ['StudentName', 'RollNumber', 'Amount', 'DueDate', 'PaidDate', 'TransactionId', 'Status'];
    const csvData = payments.map(p => ({
      StudentName: p.student.user.name,
      RollNumber: p.student.rollNumber,
      Amount: p.amount,
      DueDate: new Date(p.dueDate).toLocaleDateString(),
      PaidDate: p.paidDate ? new Date(p.paidDate).toLocaleDateString() : 'N/A',
      TransactionId: p.transactionId || 'N/A',
      Status: p.paymentStatus
    }));

    exportCSV(csvData, 'billing_ledger.csv', headers);
  };

  const exportCSV = (data: any[], filename: string, headers: string[]) => {
    const csvRows = [headers.join(',')];
    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        return `"${String(val ?? '').replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    }
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Filter computations
  const filteredStudents = students.filter(s => 
    s.user.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
    s.rollNumber.toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.room?.roomNumber || '').includes(studentSearch)
  );

  const filteredComplaints = complaints.filter(c => {
    if (complaintFilter === 'ALL') return true;
    return c.status === complaintFilter;
  });

  // Analytics preparation
  const totalCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const totalOccupied = rooms.reduce((sum, r) => sum + r.students.length, 0);
  const occupancyPercentage = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  const hostelOccupancy = rooms.reduce((acc: any, r) => {
    const block = r.hostelName;
    if (!acc[block]) acc[block] = { name: block, capacity: 0, occupied: 0 };
    acc[block].capacity += r.capacity;
    acc[block].occupied += r.students.length;
    return acc;
  }, {});
  const occupancyChartData = Object.values(hostelOccupancy);

  const feeStatusData = [
    { name: 'Collected', value: feeStats.totalCollected, color: '#10b981' },
    { name: 'Pending', value: feeStats.totalPending, color: '#f59e0b' },
    { name: 'Overdue', value: feeStats.totalOverdue, color: '#f43f5e' },
  ].filter(d => d.value > 0);

  // Helper to fetch Menu item from list
  const getMenuForDayAndType = (day: string, type: string) => {
    const plan = meals.find(m => m.day === day && m.mealType === type);
    return plan ? plan.menuItems : 'Not Scheduled';
  };

  const parseMealFeedback = (description: string) => {
    const ratingMatch = description.match(/Rating:\s*(\d)\/5/);
    const commentMatch = description.match(/Comment:\s*(.*)$/);
    return {
      rating: ratingMatch ? Number(ratingMatch[1]) : 0,
      comment: commentMatch?.[1]?.trim() || 'No comment',
    };
  };

  const mealFeedbacks = complaints.filter((c) => c.category === 'MEAL_FEEDBACK');
  const averageMealRating =
    mealFeedbacks.length > 0
      ? (
          mealFeedbacks.reduce((sum, fb) => sum + parseMealFeedback(fb.description).rating, 0) /
          mealFeedbacks.length
        ).toFixed(1)
      : '—';

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      
      {/* Sidebar Controls */}
      <div className="lg:col-span-3 flex flex-col space-y-2">
        <div className="glass-card rounded-2xl p-4 border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)]">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-3">Administration</p>
          <nav className="space-y-1">
            {[
              { id: 'overview', label: 'Overview Center', icon: LayoutDashboard },
              { id: 'students', label: 'Student Registry', icon: Users },
              { id: 'rooms', label: 'Room Inventory', icon: BedDouble },
              { id: 'fees', label: 'Billing Ledger', icon: CreditCard },
              { id: 'complaints', label: 'Complaint Desk', icon: AlertOctagon },
              { id: 'notices', label: 'Notice Board', icon: Bell },
              { id: 'visitors', label: 'Visitor Log', icon: Clipboard },
              { id: 'meals', label: 'Mess Menu Calendar', icon: BookOpen },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-medium transition-all cursor-pointer ${
                    activeTab === tab.id 
                      ? 'bg-gradient-to-r from-indigo-500/20 to-violet-600/20 border border-indigo-500/30 text-white font-semibold' 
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
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          </div>
        ) : (
          <>
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6 text-left">
                {/* Metric Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Occupants</p>
                    <p className="text-3xl font-extrabold text-white mt-2">{students.length}</p>
                    <div className="absolute right-3 bottom-3 text-indigo-500/20"><Users className="h-10 w-10" /></div>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Occupancy Rate</p>
                    <p className="text-3xl font-extrabold text-emerald-400 mt-2">{occupancyPercentage}%</p>
                    <p className="text-[10px] text-slate-400 mt-1">{totalOccupied} of {totalCapacity} slots filled</p>
                    <div className="absolute right-3 bottom-3 text-emerald-500/20"><BedDouble className="h-10 w-10" /></div>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Collections (Rs.)</p>
                    <p className="text-3xl font-extrabold text-indigo-400 mt-2">₹{feeStats.totalCollected}</p>
                    <p className="text-[10px] text-rose-400 mt-1">₹{feeStats.totalOverdue} overdue</p>
                    <div className="absolute right-3 bottom-3 text-indigo-500/20"><DollarSign className="h-10 w-10" /></div>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Complaints</p>
                    <p className="text-3xl font-extrabold text-rose-500 mt-2">
                      {complaints.filter(c => c.status !== 'RESOLVED').length}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">Pending resolution</p>
                    <div className="absolute right-3 bottom-3 text-rose-500/20"><AlertOctagon className="h-10 w-10" /></div>
                  </div>
                </div>

                {/* Charts Section */}
                <div className="grid md:grid-cols-12 gap-6">
                  
                  {/* Occupancy bar chart */}
                  <div className="md:col-span-7 glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] p-6">
                    <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Occupancy by Hostel Block</h3>
                    <div className="h-72 w-full">
                      {occupancyChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={occupancyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                            <YAxis stroke="#94a3b8" fontSize={11} />
                            <Tooltip 
                              contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                              labelStyle={{ color: '#f8fafc' }}
                            />
                            <Legend wrapperStyle={{ fontSize: 11 }} />
                            <Bar name="Total Capacity" dataKey="capacity" fill="#475569" radius={[4, 4, 0, 0]} />
                            <Bar name="Occupied Slots" dataKey="occupied" fill="#6366f1" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">No occupancy data available.</div>
                      )}
                    </div>
                  </div>

                  {/* Financial pie chart */}
                  <div className="md:col-span-5 glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] p-6">
                    <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Fee Collection Overview</h3>
                    <div className="h-72 w-full flex flex-col items-center justify-center">
                      {feeStatusData.length > 0 ? (
                        <>
                          <ResponsiveContainer width="100%" height="75%">
                            <PieChart>
                              <Pie
                                data={feeStatusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {feeStatusData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip 
                                formatter={(value) => [`₹${value}`, 'Amount']}
                                contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                          
                          {/* Custom Legend */}
                          <div className="grid grid-cols-3 gap-4 text-center mt-2 w-full">
                            {feeStatusData.map((d, index) => (
                              <div key={index} className="space-y-0.5">
                                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: d.color }}></span>
                                <p className="text-[10px] text-slate-400 uppercase font-medium">{d.name}</p>
                                <p className="text-xs font-semibold text-white">₹{d.value}</p>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-slate-400">No finance data available.</div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Dashboard bottom layout: Complaints & Activity Feed */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Unresolved Complaints */}
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6">
                    <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Unresolved Service Tickets</h3>
                    <div className="space-y-3">
                      {complaints.filter(c => c.status !== 'RESOLVED').length > 0 ? (
                        complaints.filter(c => c.status !== 'RESOLVED').slice(0, 3).map((c) => (
                          <div key={c.id} className="flex items-center justify-between rounded-xl border border-[rgba(255,255,255,0.05)] bg-[rgba(15,23,42,0.3)] p-4">
                            <div className="text-left space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                  c.severity === 'HIGH' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                                  c.severity === 'MEDIUM' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                                  'bg-slate-950 text-slate-300 border border-slate-800'
                                }`}>
                                  {c.severity} Severity
                                </span>
                                <span className="text-[10px] text-slate-400 font-semibold uppercase">{c.category}</span>
                              </div>
                              <p className="text-sm font-semibold text-white">{c.title}</p>
                              <p className="text-xs text-slate-400">Submitted by: {c.student.user.name} ({c.student.room?.roomNumber ? `Room ${c.student.room.roomNumber}` : 'No Room Assigned'})</p>
                            </div>
                            <button
                              onClick={() => {
                                setComplaintResolution({ id: c.id, status: c.status, remarks: c.remarks || '' });
                                setIsResolvingComplaint(true);
                              }}
                              className="rounded-lg border border-[rgba(99,102,241,0.2)] bg-[rgba(99,102,241,0.05)] px-3 py-1.5 text-xs text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer"
                            >
                              Resolve Ticket
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center py-6 text-center">
                          <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-2" />
                          <p className="text-xs text-slate-400">All service complaints resolved. Excellent status!</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Live Activity Logs Feed */}
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6">
                    <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Recent Activity Log</h3>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                      {activities.length > 0 ? (
                        activities.slice(0, 6).map((activity) => (
                          <div key={activity.id} className="flex items-start space-x-3 text-xs border-b border-[rgba(255,255,255,0.03)] pb-2.5 last:border-0 last:pb-0">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[rgba(99,102,241,0.1)] text-indigo-400 border border-[rgba(99,102,241,0.2)] font-semibold shrink-0 mt-0.5">
                              •
                            </span>
                            <div className="flex-1">
                              <p className="text-slate-300 font-medium">{activity.action}</p>
                              <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                                <span>Actor: <strong className="text-slate-400">{activity.actorName}</strong></span>
                                <span>{new Date(activity.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center text-slate-500 py-12 italic">No logs available.</div>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* STUDENTS REGISTRY TAB */}
            {activeTab === 'students' && (
              <div className="space-y-4">
                
                {/* Search & Actions Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="relative flex-1 max-w-md text-left">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search students by name, roll, or room..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="glass-input w-full rounded-xl py-2 pl-9 pr-4 text-xs"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleExportStudents}
                      className="flex items-center justify-center space-x-2 rounded-xl border border-[rgba(255,255,255,0.1)] bg-[rgba(15,23,42,0.4)] px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer transition-all"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      onClick={() => {
                        setEditingStudent(null);
                        setStudentForm({
                          name: '', email: '', password: 'password123', rollNumber: '', 
                          phone: '', gender: 'Male', emergencyContact: '', roomId: '', status: 'ACTIVE'
                        });
                        setIsStudentModalOpen(true);
                      }}
                      className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Register Student</span>
                    </button>
                  </div>
                </div>

                {/* Table list */}
                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                          <th className="px-6 py-4">Student Details</th>
                          <th className="px-6 py-4">Roll Number</th>
                          <th className="px-6 py-4">Contact Details</th>
                          <th className="px-6 py-4">Room Allocation</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                        {filteredStudents.length > 0 ? (
                          filteredStudents.map((s) => (
                            <tr key={s.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                              <td className="px-6 py-4">
                                <p className="font-semibold text-white">{s.user.name}</p>
                                <p className="text-[10px] text-slate-500 mt-0.5">{s.user.email}</p>
                              </td>
                              <td className="px-6 py-4 font-mono font-semibold">{s.rollNumber}</td>
                              <td className="px-6 py-4">
                                <p>{s.phone}</p>
                                <p className="text-[10px] text-slate-500 mt-0.5">ICE: {s.emergencyContact.split('(')[0]}</p>
                              </td>
                              <td className="px-6 py-4">
                                {s.room ? (
                                  <div>
                                    <span className="inline-block rounded-lg bg-[rgba(99,102,241,0.15)] border border-[rgba(99,102,241,0.25)] px-2 py-0.5 font-bold text-indigo-400 font-mono">
                                      Room {s.room.roomNumber}
                                    </span>
                                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium">{s.room.hostelName}</p>
                                  </div>
                                ) : (
                                  <span className="text-slate-500 italic">Unallocated</span>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-block rounded-full px-2.5 py-0.5 font-semibold text-[9px] uppercase ${
                                  s.status === 'ACTIVE' 
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' 
                                    : 'bg-slate-950 text-slate-500 border border-slate-800'
                                }`}>
                                  {s.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end space-x-2">
                                  <button
                                    onClick={() => handleEditStudent(s)}
                                    className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] p-1.5 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
                                    title="Edit Profile"
                                  >
                                    <Edit2 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteStudent(s.id)}
                                    className="rounded-lg border border-rose-950 bg-rose-950/20 p-1.5 text-rose-400 hover:bg-rose-900 hover:text-white transition-all cursor-pointer"
                                    title="Delete Student"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-slate-500 italic">
                              No students registered or matching search criteria.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* ROOMS INVENTORY TAB */}
            {activeTab === 'rooms' && (
              <div className="space-y-4">
                
                {/* Header Action Bar */}
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Hostel Inventory</h3>
                  <button
                    onClick={() => {
                      setRoomForm({
                        roomNumber: '', hostelName: 'Boys Hostel A', type: 'DOUBLE', 
                        acType: 'NON_AC', capacity: '2', rentAmount: ''
                      });
                      setIsRoomModalOpen(true);
                    }}
                    className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create Room</span>
                  </button>
                </div>

                {/* Rooms Grid */}
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {rooms.length > 0 ? (
                    rooms.map((r) => {
                      const isFull = r.students.length >= r.capacity;
                      const vacancies = r.capacity - r.students.length;
                      return (
                        <div key={r.id} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 flex flex-col justify-between space-y-4 relative overflow-hidden">
                          {/* Accent status glow bar */}
                          <div className={`absolute top-0 left-0 right-0 h-1 ${
                            isFull ? 'bg-rose-500' : vacancies === 1 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`} />

                          {/* Room Header Info */}
                          <div className="text-left space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-bold text-white font-mono">Room {r.roomNumber}</span>
                              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                                r.acType === 'AC' ? 'bg-indigo-950 text-indigo-300 border border-indigo-800' : 'bg-slate-950 text-slate-400 border border-slate-800'
                              }`}>
                                {r.acType}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 font-semibold">{r.hostelName}</p>
                            <p className="text-xs text-indigo-400 font-semibold">₹{r.rentAmount} / month</p>
                          </div>

                          {/* Occupant Meters */}
                          <div className="space-y-1.5 text-left">
                            <div className="flex justify-between items-center text-[10px] text-slate-400">
                              <span>Occupancy Status ({r.students.length}/{r.capacity})</span>
                              <span className="font-semibold">{isFull ? 'FULLY BOOKED' : `${vacancies} slot(s) vacant`}</span>
                            </div>
                            <div className="w-full bg-[rgba(255,255,255,0.05)] h-2 rounded-full overflow-hidden flex">
                              {Array.from({ length: r.capacity }).map((_, i) => (
                                <div
                                  key={i}
                                  className={`flex-1 border-r border-[#0b0f19] last:border-0 ${
                                    i < r.students.length 
                                      ? 'bg-gradient-to-r from-indigo-500 to-indigo-600' 
                                      : 'bg-transparent'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* Occupant Details list */}
                          <div className="text-left border-t border-[rgba(255,255,255,0.05)] pt-3">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Occupants</p>
                            {r.students.length > 0 ? (
                              <div className="space-y-1">
                                {r.students.map((stud: any) => (
                                  <div key={stud.id} className="flex items-center space-x-1.5 text-[11px] text-slate-300">
                                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0"></span>
                                    <span className="font-medium truncate max-w-[130px]">{stud.user.name}</span>
                                    <span className="text-[9px] text-slate-500 font-mono">({stud.rollNumber.split('/').pop()})</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[10px] text-slate-500 italic">No students allocated</p>
                            )}
                          </div>

                          {/* Delete Action Footer */}
                          <div className="border-t border-[rgba(255,255,255,0.05)] pt-3 flex justify-end">
                            <button
                              onClick={() => handleDeleteRoom(r.id)}
                              className="flex items-center space-x-1 text-[10px] font-semibold text-rose-400 hover:text-rose-300 transition-all cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Delete Room</span>
                            </button>
                          </div>

                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                      No rooms registered in the system database.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* BILLING & INVOICES TAB */}
            {activeTab === 'fees' && (
              <div className="space-y-6">
                
                {/* Stats Summary cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] p-4 text-left">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Invoiced</p>
                    <p className="text-xl font-extrabold text-white mt-1">₹{feeStats.totalInvoiced}</p>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] p-4 text-left">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Collected</p>
                    <p className="text-xl font-extrabold text-emerald-400 mt-1">₹{feeStats.totalCollected}</p>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] p-4 text-left">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Bills</p>
                    <p className="text-xl font-extrabold text-amber-400 mt-1">₹{feeStats.totalPending}</p>
                  </div>
                  <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] p-4 text-left">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overdue Bills</p>
                    <p className="text-xl font-extrabold text-rose-500 mt-1">₹{feeStats.totalOverdue}</p>
                  </div>
                </div>

                {/* Actions & Filters */}
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Financial Transactions Ledger</h3>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleExportBilling}
                      className="flex items-center justify-center space-x-2 rounded-xl border border-[rgba(255,255,255,0.1)] bg-[rgba(15,23,42,0.4)] px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer transition-all"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      onClick={() => {
                        setFeeForm({ studentProfileId: 'ALL', amount: '', dueDate: '' });
                        setIsFeeModalOpen(true);
                      }}
                      className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Generate Invoice</span>
                    </button>
                  </div>
                </div>

                {/* Payments Table */}
                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                          <th className="px-6 py-4">Student</th>
                          <th className="px-6 py-4">Invoiced Amount</th>
                          <th className="px-6 py-4">Due Date</th>
                          <th className="px-6 py-4">Settle Date / Txn</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                        {payments.length > 0 ? (
                          payments.map((p) => (
                            <tr key={p.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                              <td className="px-6 py-4">
                                <p className="font-semibold text-white">{p.student.user.name}</p>
                                <p className="text-[10px] text-slate-500 font-mono mt-0.5">{p.student.rollNumber} {p.student.room ? `(Rm ${p.student.room.roomNumber})` : '(No Room)'}</p>
                              </td>
                              <td className="px-6 py-4 font-semibold text-white">₹{p.amount}</td>
                              <td className="px-6 py-4 font-medium">{new Date(p.dueDate).toLocaleDateString()}</td>
                              <td className="px-6 py-4">
                                {p.paidDate ? (
                                  <div>
                                    <p className="font-medium text-slate-200">{new Date(p.paidDate).toLocaleDateString()}</p>
                                    <p className="text-[10px] text-indigo-400 font-mono mt-0.5">{p.transactionId}</p>
                                  </div>
                                ) : (
                                  <span className="text-slate-500 italic">Unpaid</span>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-block rounded-full px-2.5 py-0.5 font-semibold text-[9px] uppercase ${
                                  p.paymentStatus === 'PAID' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                                  p.paymentStatus === 'PENDING' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                                  'bg-rose-950 text-rose-300 border border-rose-800'
                                }`}>
                                  {p.paymentStatus}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                {p.paymentStatus !== 'PAID' && (
                                  <button
                                    onClick={() => handleMarkAsPaid(p.id)}
                                    className="rounded-lg border border-emerald-950 bg-emerald-950/20 px-2 py-1 text-[10px] font-bold text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all cursor-pointer"
                                  >
                                    Mark Paid
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-slate-500 italic">
                              No financial invoices available in the system.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* COMPLAINTS TAB */}
            {activeTab === 'complaints' && (
              <div className="space-y-4">
                
                {/* Filters */}
                <div className="flex items-center space-x-2 text-left">
                  <span className="text-xs text-slate-400">Filter Status:</span>
                  {['ALL', 'PENDING', 'IN_PROGRESS', 'RESOLVED'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setComplaintFilter(status)}
                      className={`rounded-lg px-3 py-1 text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        complaintFilter === status
                          ? 'bg-indigo-600 text-white'
                          : 'border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {status.replace('_', ' ')}
                    </button>
                  ))}
                </div>

                {/* Complaint Cards list */}
                <div className="space-y-4">
                  {filteredComplaints.length > 0 ? (
                    filteredComplaints.map((c) => (
                      <div key={c.id} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6 text-left space-y-4 relative overflow-hidden">
                        <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                          c.status === 'RESOLVED' ? 'bg-emerald-500' :
                          c.status === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-rose-500'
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
                              <span className="text-[10px] text-indigo-400 font-bold uppercase">{c.category}</span>
                            </div>
                            <h4 className="text-base font-bold text-white mt-1">{c.title}</h4>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <span className={`inline-block rounded-full px-2.5 py-0.5 font-bold text-[9px] uppercase ${
                              c.status === 'RESOLVED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                              c.status === 'IN_PROGRESS' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                              'bg-rose-950 text-rose-300 border border-rose-800'
                            }`}>
                              {c.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-slate-300 leading-relaxed font-medium">{c.description}</p>
                          <div className="flex items-center space-x-2 text-[10px] text-slate-500 mt-2">
                            <span>Filed by: <strong className="text-slate-400">{c.student.user.name}</strong></span>
                            <span>•</span>
                            <span>Room: <strong className="text-slate-400">{c.student.room?.roomNumber ? `Room ${c.student.room.roomNumber}` : 'Unallocated'}</strong></span>
                            <span>•</span>
                            <span>Date: <strong className="text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</strong></span>
                          </div>
                        </div>

                        <div className="rounded-xl bg-[rgba(15,23,42,0.4)] border border-[rgba(255,255,255,0.05)] p-4 space-y-2">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resolution Logs & Remarks</p>
                          {c.remarks ? (
                            <p className="text-xs text-slate-300 leading-relaxed font-medium">{c.remarks}</p>
                          ) : (
                            <p className="text-xs text-slate-500 italic">No admin response remarks appended yet.</p>
                          )}
                          
                          <div className="pt-2 flex justify-end">
                            <button
                              onClick={() => {
                                setComplaintResolution({ id: c.id, status: c.status, remarks: c.remarks || '' });
                                setIsResolvingComplaint(true);
                              }}
                              className="rounded-lg border border-[rgba(99,102,241,0.2)] bg-[rgba(99,102,241,0.05)] px-3 py-1.5 text-[10px] font-bold text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all cursor-pointer"
                            >
                              Edit Status & Remarks
                            </button>
                          </div>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                      No complaints lodged in this category.
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* NOTICE BOARD TAB */}
            {activeTab === 'notices' && (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Notices & Circulars</h3>
                  <button
                    onClick={() => {
                      setNoticeForm({ title: '', content: '', priority: 'INFO', expiresAt: '' });
                      setIsNoticeModalOpen(true);
                    }}
                    className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Publish Notice</span>
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {notices.length > 0 ? (
                    notices.map((n) => (
                      <div key={n.id} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                              n.priority === 'URGENT' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                              n.priority === 'WARNING' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                              'bg-indigo-950 text-indigo-300 border border-indigo-800'
                            }`}>
                              {n.priority}
                            </span>
                            <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h4 className="text-base font-bold text-white mt-3">{n.title}</h4>
                          <p className="text-xs text-slate-300 mt-2 leading-relaxed whitespace-pre-wrap">{n.content}</p>
                        </div>

                        <div className="flex items-center justify-between border-t border-[rgba(255,255,255,0.05)] pt-3 mt-4">
                          <span className="text-[10px] text-slate-500">Posted by: {n.postedBy}</span>
                          <button
                            onClick={() => handleDeleteNotice(n.id)}
                            className="text-rose-400 hover:text-rose-300 flex items-center space-x-1 text-xs cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                      No notices have been published.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VISITOR LOG TAB */}
            {activeTab === 'visitors' && (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Visitor Gate Ledger</h3>
                  <button
                    onClick={() => {
                      setVisitorForm({ visitorName: '', visitorPhone: '', purpose: '', studentProfileId: '' });
                      setIsVisitorModalOpen(true);
                    }}
                    className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Check-In Visitor</span>
                  </button>
                </div>

                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                          <th className="px-6 py-4">Visitor</th>
                          <th className="px-6 py-4">Purpose</th>
                          <th className="px-6 py-4">Student Host</th>
                          <th className="px-6 py-4">Arrival (In)</th>
                          <th className="px-6 py-4">Departure (Out)</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                        {visitors.length > 0 ? (
                          visitors.map((v) => (
                            <tr key={v.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                              <td className="px-6 py-4">
                                <p className="font-semibold text-white">{v.visitorName}</p>
                                <p className="text-[10px] text-slate-500 mt-0.5">{v.visitorPhone}</p>
                              </td>
                              <td className="px-6 py-4">{v.purpose}</td>
                              <td className="px-6 py-4">
                                <p className="font-semibold text-slate-200">{v.student.user.name}</p>
                                <p className="text-[10px] text-slate-500 mt-0.5 font-mono">{v.student.room ? `Room ${v.student.room.roomNumber}` : 'No Room'}</p>
                              </td>
                              <td className="px-6 py-4">{new Date(v.checkInTime).toLocaleString()}</td>
                              <td className="px-6 py-4">
                                {v.checkOutTime ? new Date(v.checkOutTime).toLocaleString() : <span className="text-slate-500 italic">Still inside</span>}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-block rounded-full px-2.5 py-0.5 font-bold text-[9px] uppercase ${
                                  v.status === 'CHECKED_OUT' 
                                    ? 'bg-slate-950 text-slate-400 border border-slate-800' 
                                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                }`}>
                                  {v.status.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                {v.status === 'CHECKED_IN' && (
                                  <button
                                    onClick={() => handleVisitorCheckout(v.id)}
                                    className="rounded-lg border border-rose-950 bg-rose-950/20 px-2.5 py-1 text-[10px] font-bold text-rose-400 hover:bg-rose-900 hover:text-white transition-all cursor-pointer"
                                  >
                                    Checkout
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={7} className="px-6 py-8 text-center text-slate-500 italic">
                              No gate visitor logs recorded today.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* MESS MENU TAB */}
            {activeTab === 'meals' && (
              <div className="space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Weekly Mess Menu Planner (Week 22)</h3>
                  <span className="text-xs text-indigo-400 font-semibold uppercase">Schedule Settings</span>
                </div>

                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                          <th className="px-6 py-4">Day</th>
                          <th className="px-6 py-4">Breakfast (8:00 AM - 10:00 AM)</th>
                          <th className="px-6 py-4">Lunch (12:30 PM - 2:30 PM)</th>
                          <th className="px-6 py-4">Dinner (8:00 PM - 10:00 PM)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                          <tr key={day} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                            <td className="px-6 py-4 font-bold text-white border-r border-[rgba(255,255,255,0.05)] w-28">{day}</td>
                            {['BREAKFAST', 'LUNCH', 'DINNER'].map((type) => {
                              const menu = getMenuForDayAndType(day, type);
                              return (
                                <td key={type} className="px-6 py-4 group relative">
                                  <div className="flex items-start justify-between space-x-2">
                                    <span className="font-medium text-slate-300 leading-relaxed">{menu}</span>
                                    <button
                                      onClick={() => setEditingMeal({ day, mealType: type, menuItems: menu === 'Not Scheduled' ? '' : menu })}
                                      className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 hover:text-indigo-300 absolute right-3 top-3 bg-[#0f172a] p-1 rounded border border-[rgba(255,255,255,0.1)] cursor-pointer"
                                      title="Edit Meal"
                                    >
                                      <Edit2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Student Mess Feedback</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Ratings submitted by residents for quality monitoring</p>
                    </div>
                    <div className="flex items-center space-x-2 rounded-xl bg-amber-950/30 border border-amber-800/40 px-4 py-2">
                      <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                      <span className="text-xs text-slate-300">
                        Avg Rating: <strong className="text-white">{averageMealRating}</strong> / 5
                      </span>
                      <span className="text-[10px] text-slate-500">({mealFeedbacks.length} reviews)</span>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {mealFeedbacks.length > 0 ? (
                      mealFeedbacks.slice(0, 12).map((fb) => {
                        const parsed = parseMealFeedback(fb.description);
                        return (
                          <div
                            key={fb.id}
                            className="rounded-xl border border-[rgba(255,255,255,0.05)] bg-[rgba(15,23,42,0.35)] p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <p className="text-xs font-bold text-white">{fb.title.replace('Mess Feedback:', '')}</p>
                              <p className="text-[10px] text-slate-400">
                                By {fb.student?.user?.name || 'Student'} • {new Date(fb.createdAt).toLocaleString()}
                              </p>
                              <p className="text-xs text-slate-300">{parsed.comment}</p>
                            </div>
                            <div className="flex items-center space-x-0.5 shrink-0">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${i < parsed.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-slate-500 italic py-6 text-center">No mess feedback received yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

          </>
        )}

      </div>

      {/* -------------------- MODALS & OVERLAYS -------------------- */}

      {/* 1. Register/Edit Student Modal */}
      {isStudentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">{editingStudent ? 'Edit Student Profile' : 'Register Student Account'}</h3>
              <button onClick={() => setIsStudentModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleStudentSubmit} className="grid grid-cols-2 gap-4 text-left">
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
                <input
                  type="text" required
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  placeholder="e.g. Rohan Verma"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                <input
                  type="email" required
                  disabled={!!editingStudent}
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  placeholder="e.g. student@hostel.com"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs disabled:opacity-50"
                />
              </div>

              {!editingStudent ? (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Account Password</label>
                  <PasswordInput
                    required
                    value={studentForm.password}
                    onChange={(value) => setStudentForm({ ...studentForm, password: value })}
                    placeholder="e.g. password123"
                    withIcon={false}
                    className="glass-input w-full rounded-lg px-3 py-2 pr-11 text-xs"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Stay Status</label>
                  <select
                    value={studentForm.status}
                    onChange={(e) => setStudentForm({ ...studentForm, status: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="ACTIVE" className="bg-[#0f172a] text-slate-300">ACTIVE</option>
                    <option value="INACTIVE" className="bg-[#0f172a] text-slate-300">INACTIVE</option>
                  </select>
                </div>
              )}

              {editingStudent && (
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reset Student Password</label>
                  <PasswordInput
                    value={studentForm.password}
                    onChange={(value) => setStudentForm({ ...studentForm, password: value })}
                    placeholder="Enter new password (leave blank to keep current)"
                    withIcon={false}
                    className="glass-input w-full rounded-lg px-3 py-2 pr-11 text-xs"
                  />
                  <p className="text-[9px] text-slate-500 mt-1.5">Only fill this if you want to change the student&apos;s login password.</p>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Roll Number</label>
                <input
                  type="text" required
                  value={studentForm.rollNumber}
                  onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })}
                  placeholder="BTECH/2024/001"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
                <input
                  type="text" required
                  value={studentForm.phone}
                  onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Gender</label>
                <select
                  value={studentForm.gender}
                  onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="Male" className="bg-[#0f172a] text-slate-300">Male</option>
                  <option value="Female" className="bg-[#0f172a] text-slate-300">Female</option>
                  <option value="Other" className="bg-[#0f172a] text-slate-300">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Room Allocation</label>
                <select
                  value={studentForm.roomId}
                  onChange={(e) => setStudentForm({ ...studentForm, roomId: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="" className="bg-[#0f172a] text-slate-500">Unallocated</option>
                  {rooms.map((r) => {
                    const isAllocatedToThis = editingStudent && editingStudent.roomId === r.id;
                    const isRoomFull = r.students.length >= r.capacity;
                    return (
                      <option 
                        key={r.id} 
                        value={r.id} 
                        disabled={isRoomFull && !isAllocatedToThis}
                        className="bg-[#0f172a] text-slate-300"
                      >
                        Room {r.roomNumber} ({r.hostelName.split(' ')[0]} - {r.students.length}/{r.capacity} slots filled)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Emergency Contact Info</label>
                <input
                  type="text" required
                  value={studentForm.emergencyContact}
                  onChange={(e) => setStudentForm({ ...studentForm, emergencyContact: e.target.value })}
                  placeholder="Parent Name (+91 99999 88888)"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="col-span-2 pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsStudentModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md"
                >
                  {editingStudent ? 'Save Changes' : 'Register Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Room Modal */}
      {isRoomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Create Hostel Room</h3>
              <button onClick={() => setIsRoomModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleRoomSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Room Number</label>
                <input
                  type="text" required
                  value={roomForm.roomNumber}
                  onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                  placeholder="e.g. 301"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Hostel Block</label>
                <select
                  value={roomForm.hostelName}
                  onChange={(e) => setRoomForm({ ...roomForm, hostelName: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="Boys Hostel A" className="bg-[#0f172a] text-slate-300">Boys Hostel A</option>
                  <option value="Girls Hostel B" className="bg-[#0f172a] text-slate-300">Girls Hostel B</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sharing Type</label>
                  <select
                    value={roomForm.type}
                    onChange={(e) => {
                      const val = e.target.value;
                      const cap = val === 'SINGLE' ? '1' : val === 'DOUBLE' ? '2' : val === 'TRIPLE' ? '3' : '4';
                      setRoomForm({ ...roomForm, type: val, capacity: cap });
                    }}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="SINGLE" className="bg-[#0f172a] text-slate-300">SINGLE (1 Person)</option>
                    <option value="DOUBLE" className="bg-[#0f172a] text-slate-300">DOUBLE (2 Persons)</option>
                    <option value="TRIPLE" className="bg-[#0f172a] text-slate-300">TRIPLE (3 Persons)</option>
                    <option value="QUAD" className="bg-[#0f172a] text-slate-300">QUAD (4 Persons)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">AC Option</label>
                  <select
                    value={roomForm.acType}
                    onChange={(e) => setRoomForm({ ...roomForm, acType: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="NON_AC" className="bg-[#0f172a] text-slate-300">NON AC</option>
                    <option value="AC" className="bg-[#0f172a] text-slate-300">AC</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Monthly Rent Amount (Rs.)</label>
                <input
                  type="number" required
                  value={roomForm.rentAmount}
                  onChange={(e) => setRoomForm({ ...roomForm, rentAmount: e.target.value })}
                  placeholder="e.g. 5000"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsRoomModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md"
                >
                  Add Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Generate Fee Modal */}
      {isFeeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Generate Fee Invoice</h3>
              <button onClick={() => setIsFeeModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleFeeSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Target Recipient</label>
                <select
                  value={feeForm.studentProfileId}
                  onChange={(e) => setFeeForm({ ...feeForm, studentProfileId: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="ALL" className="bg-[#0f172a] text-indigo-400 font-bold">BILL ALL ACTIVE STUDENTS</option>
                  {students.filter(s => s.status === 'ACTIVE').map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#0f172a] text-slate-300">
                      {s.user.name} ({s.rollNumber} - {s.room ? `Room ${s.room.roomNumber}` : 'No Room'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Invoice Amount (Rs.)</label>
                <input
                  type="number" required
                  value={feeForm.amount}
                  onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })}
                  placeholder="e.g. 8000"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Payment Due Date</label>
                <input
                  type="date" required
                  value={feeForm.dueDate}
                  onChange={(e) => setFeeForm({ ...feeForm, dueDate: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsFeeModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md"
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Resolve Complaint Modal */}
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
                  placeholder="e.g. Electrician scheduled to repair fan on 30th May / Issue resolved."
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
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md"
                >
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Publish Notice Modal */}
      {isNoticeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Publish Notice / Announcement</h3>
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
                  placeholder="e.g. Power Shut Down / Mess Schedule Update"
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
                  <option value="INFO" className="bg-[#0f172a] text-slate-300">INFO (General announcement)</option>
                  <option value="WARNING" className="bg-[#0f172a] text-slate-300">WARNING (Medium importance)</option>
                  <option value="URGENT" className="bg-[#0f172a] text-slate-300">URGENT (Action required)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notice Content</label>
                <textarea
                  required rows={5}
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  placeholder="Draft the circular here..."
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
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md"
                >
                  Publish notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Register Visitor Check In Modal */}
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
                  placeholder="e.g. Parent Meetup / Delivery"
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
                  {students.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#0f172a] text-slate-300">
                      {s.user.name} ({s.rollNumber} - {s.room ? `Room ${s.room.roomNumber}` : 'No Room'})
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
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md"
                >
                  Confirm Check-In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Edit Meal Menu Modal */}
      {editingMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Edit Mess Schedule</h3>
              <button onClick={() => setEditingMeal(null)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            <div className="text-xs text-left bg-[rgba(99,102,241,0.05)] border border-[rgba(99,102,241,0.1)] rounded-xl p-3 text-indigo-300">
              Editing: <strong className="text-white">{editingMeal.day}</strong> - <strong className="text-white">{editingMeal.mealType}</strong>
            </div>

            <form onSubmit={handleMealSave} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Menu Items (comma-separated)</label>
                <textarea
                  required rows={3}
                  value={editingMeal.menuItems}
                  onChange={(e) => setEditingMeal({ ...editingMeal, menuItems: e.target.value })}
                  placeholder="e.g. Masala Dosa, Sambhar, Coffee"
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingMeal(null)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md flex items-center space-x-2"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Plan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
