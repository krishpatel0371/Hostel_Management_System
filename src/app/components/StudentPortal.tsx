'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import PasswordInput from './PasswordInput';
import { 
  BedDouble, CreditCard, AlertOctagon, HelpCircle, Users, CheckCircle2, 
  Clock, AlertTriangle, Send, DollarSign, ArrowUpRight, Sparkles,
  Bell, BookOpen, User, Phone, Shield, ArrowRight, Save,
  QrCode, MapPin, Plus, Clipboard, ArrowLeftRight, Star
} from 'lucide-react';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getTodayWeekday() {
  return WEEKDAYS[new Date().getDay()];
}

function parseMealFeedback(description: string) {
  const ratingMatch = description.match(/Rating:\s*(\d)\/5/);
  const commentMatch = description.match(/Comment:\s*(.*)$/);
  return {
    rating: ratingMatch ? Number(ratingMatch[1]) : 0,
    comment: commentMatch?.[1]?.trim() || 'No comment',
  };
}

export default function StudentPortal() {
  const { user, refreshUser } = useAuth();
  
  // Student Profile Data
  const profile = user?.studentProfile;
  const room = profile?.room;

  // Local state for portal
  const [activeTab, setActiveTab] = useState<'room' | 'fees' | 'complaints' | 'notices' | 'meals' | 'messfeedback' | 'notifications' | 'profile' | 'outpass' | 'visitors' | 'roomchange'>('room');
  const [roommates, setRoommates] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [meals, setMeals] = useState<any[]>([]);
  const [visitors, setVisitors] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modals & Form State
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    title: '', description: '', category: 'WIFI', severity: 'MEDIUM'
  });
  
  const [payingInvoice, setPayingInvoice] = useState<any | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  // Outpass / Leave Form State
  const [isOutpassModalOpen, setIsOutpassModalOpen] = useState(false);
  const [outpassForm, setOutpassForm] = useState({
    destination: '', departureDate: '', returnDate: '', reason: ''
  });
  const [isEditOutpassModalOpen, setIsEditOutpassModalOpen] = useState(false);
  const [editOutpassForm, setEditOutpassForm] = useState({
    id: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    reason: ''
  });
  const [isRoomChangeModalOpen, setIsRoomChangeModalOpen] = useState(false);
  const [roomChangeForm, setRoomChangeForm] = useState({
    preferredHostel: 'Boys Hostel A',
    preferredRoomType: 'DOUBLE',
    preferredAcType: 'NON_AC',
    reason: ''
  });
  const [isMessFeedbackModalOpen, setIsMessFeedbackModalOpen] = useState(false);
  const [messFeedbackForm, setMessFeedbackForm] = useState({
    day: getTodayWeekday(),
    mealType: 'LUNCH',
    rating: '4',
    comment: '',
  });
  const [isVisitorModalOpen, setIsVisitorModalOpen] = useState(false);
  const [visitorForm, setVisitorForm] = useState({
    visitorName: '', visitorPhone: '', purpose: ''
  });

  // Self Profile Editor Form State
  const [profileForm, setProfileForm] = useState({
    phone: '',
    emergencyContact: '',
    password: '',
    confirmPassword: ''
  });

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load student specific data
  const fetchStudentData = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const [feesRes, complaintsRes, noticesRes, mealsRes, visitorsRes, notificationsRes] = await Promise.all([
        fetch(`/api/fees?studentProfileId=${profile.id}`),
        fetch(`/api/complaints?studentProfileId=${profile.id}`),
        fetch('/api/notices'),
        fetch('/api/meals?weekLabel=2026-W22'),
        fetch(`/api/visitors?studentProfileId=${profile.id}`),
        fetch(`/api/notifications?studentProfileId=${profile.id}`)
      ]);

      if (feesRes.ok) {
        const feeData = await feesRes.json();
        setPayments(feeData.payments);
      }
      if (complaintsRes.ok) {
        setComplaints(await complaintsRes.json());
      }
      if (noticesRes.ok) {
        setNotices(await noticesRes.json());
      }
      if (mealsRes.ok) {
        setMeals(await mealsRes.json());
      }
      if (visitorsRes.ok) {
        setVisitors(await visitorsRes.json());
      }
      if (notificationsRes.ok) {
        const data = await notificationsRes.json();
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }

      // Fetch Roommates
      if (profile.roomId) {
        const roomsRes = await fetch('/api/rooms');
        if (roomsRes.ok) {
          const rooms = await roomsRes.json();
          const activeRoom = rooms.find((r: any) => r.id === profile.roomId);
          if (activeRoom) {
            const mates = activeRoom.students.filter((s: any) => s.id !== profile.id);
            setRoommates(mates);
          }
        }
      }

      // Initialize Profile Form
      setProfileForm({
        phone: profile.phone || '',
        emergencyContact: profile.emergencyContact || '',
        password: '',
        confirmPassword: ''
      });
    } catch (err) {
      console.error('Failed to load student data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, [profile?.id, profile?.roomId]);

  const handleLodgeComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentProfileId: profile.id,
          ...complaintForm
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Service request logged successfully!');
        setComplaintForm({ title: '', description: '', category: 'WIFI', severity: 'MEDIUM' });
        setTimeout(() => setIsComplaintModalOpen(false), 1000);
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to file complaint');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Lodge Outpass Gate Pass
  const handleLodgeOutpass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const outpassTitle = `Gate Pass: Outing to ${outpassForm.destination}`;
      const outpassDesc = `Departure: ${outpassForm.departureDate} | Expected Return: ${outpassForm.returnDate} | Reason: ${outpassForm.reason}`;

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentProfileId: profile.id,
          title: outpassTitle,
          description: outpassDesc,
          category: 'OUTPASS',
          severity: 'LOW'
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Leave Outpass requested! Pending Warden validation.');
        setOutpassForm({ destination: '', departureDate: '', returnDate: '', reason: '' });
        setTimeout(() => setIsOutpassModalOpen(false), 1000);
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to request leave');
      }
    } catch (err) {
      setFormError('Network error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProcessPayment = async () => {
    if (!payingInvoice) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/fees/${payingInvoice.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentStatus: 'PAID',
          paymentMethod,
        }),
      });

      if (res.ok) {
        setPayingInvoice(null);
        fetchStudentData();
        refreshUser();
      } else {
        alert('Failed to settle payment.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVisitorRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentProfileId: profile.id,
          ...visitorForm
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Visitor request created successfully. Show ID at gate for faster check-in.');
        setVisitorForm({ visitorName: '', visitorPhone: '', purpose: '' });
        setTimeout(() => setIsVisitorModalOpen(false), 1000);
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to create visitor request');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelOutpass = async (outpassId: string) => {
    if (!confirm('Cancel this outpass request? This action cannot be undone.')) return;

    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/complaints/${outpassId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Outpass request cancelled successfully.');
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to cancel outpass request');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditOutpass = (pass: any) => {
    const parsedDestination = pass.title?.replace('Gate Pass: Outing to', '').trim() || '';
    const parts = (pass.description || '').split('|').map((p: string) => p.trim());
    const departureDate = parts[0]?.replace('Departure:', '').trim() || '';
    const returnDate = parts[1]?.replace('Expected Return:', '').trim() || '';
    const reason = parts.slice(2).join(' | ').replace('Reason:', '').trim() || '';

    setEditOutpassForm({
      id: pass.id,
      destination: parsedDestination,
      departureDate,
      returnDate,
      reason,
    });
    setFormError('');
    setFormSuccess('');
    setIsEditOutpassModalOpen(true);
  };

  const handleRoomChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const title = `Room Change: ${roomChangeForm.preferredHostel}`;
      const description = `Current Room: ${room?.roomNumber ? `Room ${room.roomNumber} (${room.hostelName})` : 'Unallocated'} | Preferred: ${roomChangeForm.preferredHostel} | Type: ${roomChangeForm.preferredRoomType} | AC: ${roomChangeForm.preferredAcType} | Reason: ${roomChangeForm.reason}`;

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentProfileId: profile.id,
          title,
          description,
          category: 'ROOM_CHANGE',
          severity: 'LOW',
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Room change request submitted. Administration will review it.');
        setRoomChangeForm({
          preferredHostel: 'Boys Hostel A',
          preferredRoomType: 'DOUBLE',
          preferredAcType: 'NON_AC',
          reason: '',
        });
        setTimeout(() => setIsRoomChangeModalOpen(false), 1000);
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to submit room change request');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMessFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const mealLabel = messFeedbackForm.mealType.charAt(0) + messFeedbackForm.mealType.slice(1).toLowerCase();
      const title = `Mess Feedback: ${messFeedbackForm.day} ${mealLabel}`;
      const description = `Rating: ${messFeedbackForm.rating}/5 | Menu: ${getMenuForDayAndType(messFeedbackForm.day, messFeedbackForm.mealType)} | Comment: ${messFeedbackForm.comment || 'No additional comment'}`;

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentProfileId: profile.id,
          title,
          description,
          category: 'MEAL_FEEDBACK',
          severity: Number(messFeedbackForm.rating) <= 2 ? 'HIGH' : Number(messFeedbackForm.rating) === 3 ? 'MEDIUM' : 'LOW',
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Mess feedback submitted. Thank you for helping improve meals!');
        setMessFeedbackForm({
          day: getTodayWeekday(),
          mealType: 'LUNCH',
          rating: '4',
          comment: '',
        });
        setTimeout(() => setIsMessFeedbackModalOpen(false), 1000);
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to submit mess feedback');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openMessFeedbackModal = (day?: string, mealType?: string) => {
    setMessFeedbackForm({
      day: day || getTodayWeekday(),
      mealType: mealType || 'LUNCH',
      rating: '4',
      comment: '',
    });
    setFormError('');
    setFormSuccess('');
    setIsMessFeedbackModalOpen(true);
  };

  const handleCancelRoomChange = async (requestId: string) => {
    if (!confirm('Cancel this room change request?')) return;
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/complaints/${requestId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Room change request cancelled.');
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to cancel request');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateOutpass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editOutpassForm.id) return;

    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    try {
      const updatedTitle = `Gate Pass: Outing to ${editOutpassForm.destination}`;
      const updatedDescription = `Departure: ${editOutpassForm.departureDate} | Expected Return: ${editOutpassForm.returnDate} | Reason: ${editOutpassForm.reason}`;

      const res = await fetch(`/api/complaints/${editOutpassForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: updatedTitle,
          description: updatedDescription,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Outpass request updated successfully.');
        setTimeout(() => setIsEditOutpassModalOpen(false), 800);
        fetchStudentData();
      } else {
        setFormError(data.error || 'Failed to update outpass request');
      }
    } catch (err) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Profile Update
  const handleMarkNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });
      if (res.ok) fetchStudentData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setFormError('');
    setFormSuccess('');

    if (profileForm.password && profileForm.password !== profileForm.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const updatePayload: any = {
        phone: profileForm.phone,
        emergencyContact: profileForm.emergencyContact,
      };
      if (profileForm.password) {
        updatePayload.password = profileForm.password;
      }

      const res = await fetch(`/api/students/${profile.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess('Profile settings updated successfully!');
        setProfileForm({
          ...profileForm,
          password: '',
          confirmPassword: ''
        });
        refreshUser();
      } else {
        setFormError(data.error || 'Failed to update profile settings');
      }
    } catch (err) {
      setFormError('Network error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!profile) {
    return (
      <div className="glass-card py-16 text-center text-slate-400 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
        <HelpCircle className="h-12 w-12 text-slate-500 mx-auto mb-3" />
        <p className="font-semibold text-lg text-white">Profile Pending Allocation</p>
        <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2">Your user account has been registered, but the administration is yet to configure your student profile. Please contact the administrator.</p>
      </div>
    );
  }

  // Filter regular complaints vs outpass tickets
  const studentComplaints = complaints.filter(
    (c) => !['OUTPASS', 'ROOM_CHANGE', 'MEAL_FEEDBACK'].includes(c.category)
  );
  const outpassList = complaints.filter((c) => c.category === 'OUTPASS');
  const roomChangeList = complaints.filter((c) => c.category === 'ROOM_CHANGE');
  const messFeedbackList = complaints.filter((c) => c.category === 'MEAL_FEEDBACK');

  // Aggregate pending metrics
  const pendingFees = payments.filter((p) => p.paymentStatus !== 'PAID');
  const openComplaints = studentComplaints.filter((c) => c.status !== 'RESOLVED');

  const getMenuForDayAndType = (day: string, type: string) => {
    const plan = meals.find(m => m.day === day && m.mealType === type);
    return plan ? plan.menuItems : 'Not Scheduled';
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="glass-card rounded-3xl border border-[rgba(255,255,255,0.08)] bg-gradient-to-r from-indigo-950/20 to-violet-950/20 p-6 md:p-8 text-left relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            <span>Student stay Portal</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Hello, {user?.name}!</h2>
          <p className="text-xs text-slate-400">Roll: {profile.rollNumber} | Stay Status: {profile.status}</p>
        </div>

        {/* Dashboard quick counters */}
        <div className="flex items-center space-x-4 z-10 shrink-0">
          <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(15,23,42,0.3)] p-4 text-center min-w-[100px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stay Room</p>
            <p className="text-lg font-bold text-indigo-400 mt-1">{room ? `Rm ${room.roomNumber}` : 'Pending'}</p>
          </div>
          <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(15,23,42,0.3)] p-4 text-center min-w-[100px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Bills</p>
            <p className="text-lg font-bold text-amber-400 mt-1">{pendingFees.length}</p>
          </div>
          <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(15,23,42,0.3)] p-4 text-center min-w-[100px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Open Tickets</p>
            <p className="text-lg font-bold text-rose-500 mt-1">{openComplaints.length}</p>
          </div>
          <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(15,23,42,0.3)] p-4 text-center min-w-[100px] relative">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alerts</p>
            <p className="text-lg font-bold text-indigo-400 mt-1">{unreadCount}</p>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[rgba(255,255,255,0.08)] overflow-x-auto scrollbar-none">
        {[
          { id: 'room', label: 'My Room & Mates', icon: BedDouble },
          { id: 'roomchange', label: 'Room Change', icon: ArrowLeftRight },
          { id: 'fees', label: 'Invoices & Bills', icon: CreditCard },
          { id: 'complaints', label: 'Complaints & Desk', icon: AlertOctagon },
          { id: 'outpass', label: 'Leave & Outpasses', icon: QrCode },
          { id: 'visitors', label: 'Visitor Register', icon: Clipboard },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'notices', label: 'Notice Board', icon: BookOpen },
          { id: 'meals', label: 'Mess Weekly Menu', icon: BookOpen },
          { id: 'messfeedback', label: 'Mess Feedback', icon: Star },
          { id: 'profile', label: 'My Profile settings', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 border-b-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-white font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub Tabs Work Area */}
      {loading ? (
        <div className="glass-card flex h-64 items-center justify-center rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)]">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
        </div>
      ) : (
        <div className="text-left">
          
          {/* TAB 1: ROOM DETAILS */}
          {activeTab === 'room' && (
            <div className="grid md:grid-cols-12 gap-6 text-left">
              <div className="md:col-span-6 glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white">Room Allocation Details</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">{room?.hostelName || 'Hostel Block Unallocated'}</p>
                  </div>
                  {room && (
                    <span className="rounded-lg bg-[rgba(99,102,241,0.15)] border border-[rgba(99,102,241,0.3)] px-3 py-1 font-bold text-indigo-400 font-mono text-sm">
                      Room {room.roomNumber}
                    </span>
                  )}
                </div>

                {room ? (
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="rounded-xl bg-[rgba(15,23,42,0.3)] p-4 border border-[rgba(255,255,255,0.03)]">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Room Sharing</p>
                      <p className="font-semibold text-slate-200">{room.type} ({room.capacity} Sharing)</p>
                    </div>
                    <div className="rounded-xl bg-[rgba(15,23,42,0.3)] p-4 border border-[rgba(255,255,255,0.03)]">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Air Conditioning</p>
                      <p className="font-semibold text-slate-200">{room.acType === 'AC' ? 'AC Amenities' : 'Non-AC'}</p>
                    </div>
                    <div className="rounded-xl bg-[rgba(15,23,42,0.3)] p-4 border border-[rgba(255,255,255,0.03)] col-span-2">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Room Rent Amount</p>
                      <p className="font-bold text-indigo-400 text-sm">₹{room.rentAmount} / month</p>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-slate-500 italic">
                    You have not been allocated to a room yet. Please check in with the administration.
                  </div>
                )}
              </div>

              <div className="md:col-span-6 glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6">
                <h3 className="text-base font-bold text-white mb-4">My Roommates ({roommates.length})</h3>
                
                {room ? (
                  roommates.length > 0 ? (
                    <div className="space-y-4">
                      {roommates.map((mate) => (
                        <div key={mate.id} className="flex items-center space-x-3 rounded-xl border border-[rgba(255,255,255,0.03)] bg-[rgba(15,23,42,0.25)] p-4">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500/10 to-indigo-500/20 border border-indigo-500/30">
                            <Users className="h-4.5 w-4.5 text-indigo-400" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-200">{mate.user.name}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">Roll: {mate.rollNumber} | Email: {mate.user.email}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-slate-500 italic">
                      No other roommates allocated in this room.
                    </div>
                  )
                ) : (
                  <div className="py-12 text-center text-slate-500 italic">
                    Awaiting room allocation to find roommates.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: ROOM CHANGE REQUESTS */}
          {activeTab === 'roomchange' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Room Change Requests</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Request a transfer to another block, room type, or AC preference.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setRoomChangeForm({
                      preferredHostel: 'Boys Hostel A',
                      preferredRoomType: 'DOUBLE',
                      preferredAcType: 'NON_AC',
                      reason: '',
                    });
                    setFormError('');
                    setFormSuccess('');
                    setIsRoomChangeModalOpen(true);
                  }}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Request</span>
                </button>
              </div>

              <div className="space-y-4">
                {roomChangeList.length > 0 ? (
                  roomChangeList.map((req) => {
                    const isPending = req.status === 'PENDING';
                    const isApproved = req.status === 'RESOLVED' || req.status === 'IN_PROGRESS';

                    return (
                      <div
                        key={req.id}
                        className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[9px] font-bold text-violet-400 uppercase tracking-widest">Room Transfer Request</span>
                            <h4 className="text-sm font-bold text-white mt-1">{req.title}</h4>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase shrink-0 ${
                              isApproved
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : isPending
                                ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                : 'bg-rose-950 text-rose-300 border border-rose-800'
                            }`}
                          >
                            {isApproved ? 'APPROVED' : isPending ? 'UNDER REVIEW' : req.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{req.description}</p>
                        {req.remarks && (
                          <p className="text-[10px] text-indigo-300 bg-indigo-950/20 border border-indigo-900/30 rounded-lg p-2">
                            Admin remarks: {req.remarks}
                          </p>
                        )}
                        <p className="text-[9px] text-slate-500">Submitted: {new Date(req.createdAt).toLocaleString()}</p>
                        {isPending && (
                          <button
                            onClick={() => handleCancelRoomChange(req.id)}
                            disabled={isSubmitting}
                            className="rounded-lg border border-rose-900 bg-rose-950/20 px-3 py-1.5 text-[10px] font-semibold text-rose-300 hover:bg-rose-900/40 transition-all disabled:opacity-50 cursor-pointer"
                          >
                            {isSubmitting ? 'Cancelling...' : 'Cancel Request'}
                          </button>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                    No room change requests submitted yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: VISITOR REGISTER */}
          {activeTab === 'visitors' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">My Visitor Requests</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Pre-register visitors so the gate desk can verify faster.</p>
                </div>
                <button
                  onClick={() => {
                    setVisitorForm({ visitorName: '', visitorPhone: '', purpose: '' });
                    setFormError('');
                    setFormSuccess('');
                    setIsVisitorModalOpen(true);
                  }}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Visitor</span>
                </button>
              </div>

              <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                        <th className="px-6 py-4">Visitor Details</th>
                        <th className="px-6 py-4">Purpose</th>
                        <th className="px-6 py-4">Check-in</th>
                        <th className="px-6 py-4">Check-out</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                      {visitors.length > 0 ? (
                        visitors.map((v) => (
                          <tr key={v.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-slate-200">{v.visitorName}</p>
                              <p className="text-[9px] text-slate-500 font-mono mt-0.5">{v.visitorPhone}</p>
                            </td>
                            <td className="px-6 py-4 text-slate-300">{v.purpose}</td>
                            <td className="px-6 py-4">{new Date(v.checkInTime).toLocaleString()}</td>
                            <td className="px-6 py-4">
                              {v.checkOutTime ? new Date(v.checkOutTime).toLocaleString() : <span className="text-slate-500 italic">Not checked out</span>}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-block rounded-full px-2.5 py-0.5 font-bold text-[9px] uppercase ${
                                v.status === 'CHECKED_OUT'
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : 'bg-amber-950 text-amber-300 border border-amber-800'
                              }`}>
                                {v.status.replace('_', ' ')}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-slate-500 italic">
                            No visitor records found. Add a visitor to start gate pre-registration.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INVOICES & PAYMENTS */}
          {activeTab === 'fees' && (
            <div className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.6)] text-slate-400 font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">Invoice Reference</th>
                      <th className="px-6 py-4">Billing Amount</th>
                      <th className="px-6 py-4">Payment Due</th>
                      <th className="px-6 py-4">Paid Timestamp</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(255,255,255,0.05)] text-slate-300">
                    {payments.length > 0 ? (
                      payments.map((p) => (
                        <tr key={p.id} className="hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-200">Hostel Fee Invoice</p>
                            <p className="text-[9px] text-slate-500 font-mono mt-0.5">REF-{p.id.substring(0, 8).toUpperCase()}</p>
                          </td>
                          <td className="px-6 py-4 font-bold text-white">₹{p.amount}</td>
                          <td className="px-6 py-4">{new Date(p.dueDate).toLocaleDateString()}</td>
                          <td className="px-6 py-4 font-medium">
                            {p.paidDate ? (
                              <div>
                                <p className="text-slate-200">{new Date(p.paidDate).toLocaleString()}</p>
                                <p className="text-[10px] text-indigo-400 font-mono mt-0.5">{p.transactionId}</p>
                              </div>
                            ) : (
                              <span className="text-slate-500 italic">Unpaid</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-block rounded-full px-2.5 py-0.5 font-bold text-[9px] uppercase ${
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
                                onClick={() => setPayingInvoice(p)}
                                className="flex items-center space-x-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-500 transition-all cursor-pointer ml-auto"
                              >
                                <span>Pay Now</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-500 italic">
                          No billing invoices generated for your profile.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: COMPLAINTS */}
          {activeTab === 'complaints' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Service requests Ledger</h3>
                <button
                  onClick={() => {
                    setComplaintForm({ title: '', description: '', category: 'WIFI', severity: 'MEDIUM' });
                    setFormError('');
                    setFormSuccess('');
                    setIsComplaintModalOpen(true);
                  }}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>File Complaint</span>
                </button>
              </div>

              <div className="space-y-4">
                {studentComplaints.length > 0 ? (
                  studentComplaints.map((c) => (
                    <div key={c.id} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 text-left space-y-4 relative overflow-hidden">
                      <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                        c.status === 'RESOLVED' ? 'bg-emerald-500' :
                        c.status === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-rose-500'
                      }`} />

                      <div className="flex items-start justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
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
                        
                        <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase ${
                          c.status === 'RESOLVED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                          c.status === 'IN_PROGRESS' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {c.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs text-slate-300 leading-relaxed font-medium">{c.description}</p>
                        <p className="text-[9px] text-slate-500 font-medium">Logged on: {new Date(c.createdAt).toLocaleString()}</p>
                      </div>

                      <div className="rounded-xl bg-[rgba(15,23,42,0.4)] border border-[rgba(255,255,255,0.05)] p-4 space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resolution Status & Remarks</p>
                        {c.remarks ? (
                          <p className="text-xs text-slate-300 font-medium leading-relaxed">{c.remarks}</p>
                        ) : (
                          <p className="text-xs text-slate-500 italic">Administrator has not appended remarks yet. Issue is currently under review.</p>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                    You have not filed any service complaints yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: LEAVE & OUTPASSES */}
          {activeTab === 'outpass' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Gate Passes & Outing History</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Show active approved passes at the main exit gate.</p>
                </div>
                <button
                  onClick={() => {
                    setOutpassForm({ destination: '', departureDate: '', returnDate: '', reason: '' });
                    setFormError('');
                    setFormSuccess('');
                    setIsOutpassModalOpen(true);
                  }}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Request Outpass</span>
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {outpassList.length > 0 ? (
                  outpassList.map((pass) => {
                    const isApproved = pass.status === 'RESOLVED' || pass.status === 'IN_PROGRESS';
                    const isPending = pass.status === 'PENDING';
                    
                    return (
                      <div key={pass.id} className="relative overflow-hidden rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] p-6 space-y-6 text-left flex flex-col justify-between">
                        
                        {/* Upper card */}
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest block">Digital Gate Outpass</span>
                              <h4 className="text-sm font-bold text-slate-200 mt-1">{pass.title.replace('Gate Pass:', '')}</h4>
                            </div>

                            <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase ${
                              isApproved ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                              isPending ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                              'bg-rose-950 text-rose-300 border border-rose-800'
                            }`}>
                              {isApproved ? 'APPROVED' : isPending ? 'PENDING WARDEN' : 'DECLINED'}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs font-semibold rounded-xl bg-[rgba(15,23,42,0.3)] p-3.5 border border-[rgba(255,255,255,0.02)]">
                            <div>
                              <p className="text-[8px] text-slate-500 uppercase tracking-widest">Resident</p>
                              <p className="text-slate-200 mt-0.5">{user?.name}</p>
                            </div>
                            <div>
                              <p className="text-[8px] text-slate-500 uppercase tracking-widest">Room Allocation</p>
                              <p className="text-slate-200 mt-0.5">Room {room?.roomNumber || 'Pending'}</p>
                            </div>
                          </div>

                          <p className="text-xs text-slate-400 font-medium leading-relaxed italic">&quot;{pass.description}&quot;</p>
                        </div>

                        {/* Approved QR layout */}
                        {isApproved ? (
                          <div className="border-t border-dashed border-[rgba(255,255,255,0.08)] pt-4 flex items-center justify-between gap-4">
                            <div className="space-y-1">
                              <p className="text-[8px] text-emerald-400 font-bold uppercase tracking-widest flex items-center space-x-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                <span>Security Seal Valid</span>
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium">Remarks: {pass.remarks || 'Approved and signed by Warden'}</p>
                            </div>

                            {/* CSS Barcode */}
                            <div className="flex flex-col items-center shrink-0">
                              <div className="flex items-center space-x-0.5 bg-white p-2 rounded-lg">
                                <div className="h-8 w-0.5 bg-black"></div>
                                <div className="h-8 w-1 bg-black"></div>
                                <div className="h-8 w-0.5 bg-black"></div>
                                <div className="h-8 w-1.5 bg-black"></div>
                                <div className="h-8 w-0.5 bg-black"></div>
                                <div className="h-8 w-2 bg-black"></div>
                                <div className="h-8 w-1 bg-black"></div>
                              </div>
                              <span className="text-[8px] text-slate-500 font-mono mt-1">PASS-{pass.id.substring(0,8).toUpperCase()}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="border-t border-dashed border-[rgba(255,255,255,0.08)] pt-4 space-y-3">
                            <div className="flex items-center space-x-2 text-[10px] text-slate-500 italic">
                              <Clock className="h-4 w-4 text-amber-500" />
                              <span>This pass is currently waiting for hostel warden verification checks.</span>
                            </div>
                            {isPending && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleOpenEditOutpass(pass)}
                                  disabled={isSubmitting}
                                  className="rounded-lg border border-indigo-900 bg-indigo-950/20 px-3 py-1.5 text-[10px] font-semibold text-indigo-300 hover:bg-indigo-900/40 transition-all disabled:opacity-50 cursor-pointer"
                                >
                                  Edit Request
                                </button>
                                <button
                                  onClick={() => handleCancelOutpass(pass.id)}
                                  disabled={isSubmitting}
                                  className="rounded-lg border border-rose-900 bg-rose-950/20 px-3 py-1.5 text-[10px] font-semibold text-rose-300 hover:bg-rose-900/40 transition-all disabled:opacity-50 cursor-pointer"
                                >
                                  {isSubmitting ? 'Cancelling...' : 'Cancel Request'}
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                    No leave outpasses requested yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">My Notifications</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Fee alerts, complaint updates, and hostel announcements
                  </p>
                </div>
                <span className="text-xs font-bold text-indigo-400">{unreadCount} unread</span>
              </div>

              <div className="space-y-3">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`glass-card rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 ${
                        n.isRead
                          ? 'border-[rgba(255,255,255,0.06)] bg-[rgba(15,23,42,0.3)]'
                          : 'border-indigo-500/30 bg-indigo-950/20'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            n.type === 'FEE' ? 'bg-amber-950 text-amber-300' :
                            n.type === 'COMPLAINT' ? 'bg-rose-950 text-rose-300' :
                            n.type === 'NOTICE' ? 'bg-indigo-950 text-indigo-300' :
                            'bg-slate-950 text-slate-300'
                          }`}>
                            {n.type}
                          </span>
                          {!n.isRead && (
                            <span className="text-[9px] font-bold text-indigo-400">NEW</span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white">{n.title}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>
                        <p className="text-[9px] text-slate-500">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                      {!n.isRead && (
                        <button
                          onClick={() => handleMarkNotificationRead(n.id)}
                          className="shrink-0 rounded-lg border border-indigo-800 bg-indigo-950/30 px-3 py-1.5 text-[10px] font-semibold text-indigo-300 hover:bg-indigo-900/40 cursor-pointer"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                    No notifications yet. You will be alerted when fees, complaints, or notices are updated.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: NOTICE BOARD */}
          {activeTab === 'notices' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Hostel Bulletin Board</h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                {notices.length > 0 ? (
                  notices.map((n) => (
                    <div key={n.id} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 relative overflow-hidden flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase ${
                            n.priority === 'URGENT' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                            n.priority === 'WARNING' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                            'bg-indigo-950 text-indigo-300 border border-indigo-800'
                          }`}>
                            {n.priority} NOTICE
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">{new Date(n.createdAt).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-base font-bold text-white">{n.title}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{n.content}</p>
                      </div>

                      <div className="border-t border-[rgba(255,255,255,0.05)] pt-3 mt-4 flex items-center justify-between text-[10px] text-slate-500">
                        <span>Posted by: {n.postedBy}</span>
                        <span>Circular No: {n.id.substring(0,8).toUpperCase()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                    No circulars posted by the administration.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: MESS MENU */}
          {activeTab === 'meals' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Weekly Mess Schedule</h3>
                  <span className="text-xs text-indigo-400 font-semibold uppercase">Regular Timings Apply</span>
                </div>
                <button
                  onClick={() => openMessFeedbackModal()}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-amber-500 transition-all cursor-pointer shrink-0"
                >
                  <Star className="h-3.5 w-3.5" />
                  <span>Rate a Meal</span>
                </button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                  <div key={day} className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 space-y-4 text-left">
                    <h4 className="text-sm font-bold text-white border-b border-[rgba(255,255,255,0.05)] pb-2">{day}</h4>
                    
                    <div className="space-y-3">
                      <div>
                        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block mb-0.5">Breakfast (8 AM - 10 AM)</span>
                        <p className="text-xs font-medium text-slate-300">{getMenuForDayAndType(day, 'BREAKFAST')}</p>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider block mb-0.5">Lunch (12:30 PM - 2:30 PM)</span>
                        <p className="text-xs font-medium text-slate-300">{getMenuForDayAndType(day, 'LUNCH')}</p>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-amber-400 uppercase tracking-wider block mb-0.5">Dinner (8 PM - 10 PM)</span>
                        <p className="text-xs font-medium text-slate-300">{getMenuForDayAndType(day, 'DINNER')}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: MESS FEEDBACK */}
          {activeTab === 'messfeedback' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Mess Quality Feedback</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Share ratings so the mess committee can improve food quality.</p>
                </div>
                <button
                  onClick={() => openMessFeedbackModal()}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-amber-500 transition-all cursor-pointer"
                >
                  <Star className="h-4 w-4" />
                  <span>Submit Feedback</span>
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {messFeedbackList.length > 0 ? (
                  messFeedbackList.map((fb) => {
                    const parsed = parseMealFeedback(fb.description);
                    return (
                      <div
                        key={fb.id}
                        className="glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest">Meal Review</span>
                            <h4 className="text-sm font-bold text-white mt-1">{fb.title.replace('Mess Feedback:', '')}</h4>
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
                        <p className="text-xs text-slate-300 leading-relaxed">{parsed.comment}</p>
                        <p className="text-[9px] text-slate-500">Submitted: {new Date(fb.createdAt).toLocaleString()}</p>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full glass-card py-16 text-center text-slate-500 italic rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)]">
                    No mess feedback submitted yet. Rate your first meal to help improve the menu.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <div className="grid md:grid-cols-12 gap-6">
              
              {/* Profile display card */}
              <div className="md:col-span-4 glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6 space-y-4 flex flex-col items-center justify-center text-center">
                <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-indigo-500/20 to-violet-600/20 border-2 border-indigo-500/40 flex items-center justify-center text-white text-xl font-bold">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">{user?.name}</h4>
                  <p className="text-xs text-indigo-400 font-mono mt-0.5">{profile.rollNumber}</p>
                </div>

                <div className="w-full border-t border-[rgba(255,255,255,0.05)] pt-4 text-xs space-y-2.5 text-left">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <User className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>Gender: <strong className="text-slate-300">{profile.gender}</strong></span>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Phone className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>Phone: <strong className="text-slate-300">{profile.phone}</strong></span>
                  </div>
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Shield className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>Emergency Contact: <strong className="text-slate-300">{profile.emergencyContact}</strong></span>
                  </div>
                </div>
              </div>

              {/* Edit form */}
              <div className="md:col-span-8 glass-card rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] p-6 space-y-5">
                <h3 className="text-base font-bold text-white">Update Contact & Security Credentials</h3>
                
                {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
                {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">My Mobile Number</label>
                      <input
                        type="text" required
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Emergency Contact Info</label>
                      <input
                        type="text" required
                        value={profileForm.emergencyContact}
                        onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                        placeholder="Parent Name (+91 99999 88888)"
                        className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="border-t border-[rgba(255,255,255,0.05)] pt-4 space-y-4">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Change Portal Password (Optional)</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">New Password</label>
                        <PasswordInput
                          value={profileForm.password}
                          onChange={(value) => setProfileForm({ ...profileForm, password: value })}
                          placeholder="••••••••"
                          withIcon={false}
                          className="glass-input w-full rounded-lg px-3 py-2 pr-11 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Confirm New Password</label>
                        <PasswordInput
                          value={profileForm.confirmPassword}
                          onChange={(value) => setProfileForm({ ...profileForm, confirmPassword: value })}
                          placeholder="••••••••"
                          withIcon={false}
                          className="glass-input w-full rounded-lg px-3 py-2 pr-11 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer shadow-md flex items-center space-x-2"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{isSubmitting ? 'Saving...' : 'Update Settings'}</span>
                    </button>
                  </div>
                </form>
              </div>

            </div>
          )}

        </div>
      )}

      {/* -------------------- MODALS & OVERLAYS -------------------- */}

      {/* 1. File Complaint Modal */}
      {isComplaintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Lodge Service Request</h3>
              <button onClick={() => setIsComplaintModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleLodgeComplaint} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Issue Topic / Title</label>
                <input
                  type="text" required
                  value={complaintForm.title}
                  onChange={(e) => setComplaintForm({ ...complaintForm, title: e.target.value })}
                  placeholder="e.g. WiFi Router unreachable / Shower leak"
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={complaintForm.category}
                    onChange={(e) => setComplaintForm({ ...complaintForm, category: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="WIFI" className="bg-[#0f172a] text-slate-300">WIFI/Network</option>
                    <option value="MAINTENANCE" className="bg-[#0f172a] text-slate-300">Maintenance</option>
                    <option value="CLEANING" className="bg-[#0f172a] text-slate-300">Cleaning</option>
                    <option value="FOOD" className="bg-[#0f172a] text-slate-300">Food/Mess</option>
                    <option value="OTHER" className="bg-[#0f172a] text-slate-300">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Severity</label>
                  <select
                    value={complaintForm.severity}
                    onChange={(e) => setComplaintForm({ ...complaintForm, severity: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="LOW" className="bg-[#0f172a] text-slate-300">LOW</option>
                    <option value="MEDIUM" className="bg-[#0f172a] text-slate-300">MEDIUM</option>
                    <option value="HIGH" className="bg-[#0f172a] text-slate-300">HIGH</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description of Issue</label>
                <textarea
                  required rows={4}
                  value={complaintForm.description}
                  onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                  placeholder="Provide precise details of the issue, room number, or specific items affected..."
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsComplaintModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'Filing...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Settle Invoice simulated checkout */}
      {payingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-5 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 mx-auto">
              <DollarSign className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Settle Fee Invoice</h3>
              <p className="text-xs text-slate-400">Reference: REF-{payingInvoice.id.substring(0,8).toUpperCase()}</p>
              <p className="text-2xl font-extrabold text-white mt-3">₹{payingInvoice.amount}</p>
            </div>

            <div className="space-y-3 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="UPI" className="bg-[#0f172a] text-slate-300">UPI (GPay / PhonePe / Paytm)</option>
                  <option value="CARD" className="bg-[#0f172a] text-slate-300">Debit / Credit Card</option>
                  <option value="ONLINE" className="bg-[#0f172a] text-slate-300">Net Banking</option>
                </select>
              </div>
              <div className="rounded-xl border border-indigo-950 bg-[rgba(99,102,241,0.05)] p-3 text-[10px] text-indigo-300 leading-relaxed">
                * This processes a simulated payment transaction. No actual funds will be transferred. Settle confirmation will be updated instantly on click.
              </div>
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="flex-1 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] py-2.5 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleProcessPayment}
                disabled={isSubmitting}
                className="flex-1 rounded-lg bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer shadow-md disabled:opacity-50"
              >
                {isSubmitting ? 'Processing...' : 'Settle Now'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 3. Leave Outpass Modal */}
      {isOutpassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Apply for Leave / Outpass</h3>
              <button onClick={() => setIsOutpassModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleLodgeOutpass} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Outing Destination</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <input
                    type="text" required
                    value={outpassForm.destination}
                    onChange={(e) => setOutpassForm({ ...outpassForm, destination: e.target.value })}
                    placeholder="e.g. Home (New Delhi) / Campus Clinic"
                    className="glass-input w-full rounded-lg py-2.5 pl-10 pr-4 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Departure Date</label>
                  <input
                    type="date" required
                    value={outpassForm.departureDate}
                    onChange={(e) => setOutpassForm({ ...outpassForm, departureDate: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Estimated Return Date</label>
                  <input
                    type="date" required
                    value={outpassForm.returnDate}
                    onChange={(e) => setOutpassForm({ ...outpassForm, returnDate: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reason for Leave Outpass</label>
                <textarea
                  required rows={3}
                  value={outpassForm.reason}
                  onChange={(e) => setOutpassForm({ ...outpassForm, reason: e.target.value })}
                  placeholder="Provide brief details on your leave plans..."
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsOutpassModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Request Gate Pass'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Visitor Request Modal */}
      {isVisitorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Pre-Register Visitor</h3>
              <button onClick={() => setIsVisitorModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleVisitorRequest} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Visitor Full Name</label>
                <input
                  required
                  type="text"
                  value={visitorForm.visitorName}
                  onChange={(e) => setVisitorForm({ ...visitorForm, visitorName: e.target.value })}
                  placeholder="e.g. Sandeep Sharma"
                  className="glass-input w-full rounded-lg px-3 py-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Visitor Phone Number</label>
                <input
                  required
                  type="tel"
                  value={visitorForm.visitorPhone}
                  onChange={(e) => setVisitorForm({ ...visitorForm, visitorPhone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  className="glass-input w-full rounded-lg px-3 py-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Purpose of Visit</label>
                <textarea
                  required
                  rows={3}
                  value={visitorForm.purpose}
                  onChange={(e) => setVisitorForm({ ...visitorForm, purpose: e.target.value })}
                  placeholder="e.g. Bringing documents and personal items"
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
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
                  disabled={isSubmitting}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Visitor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Mess Feedback Modal */}
      {isMessFeedbackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Rate Mess Meal</h3>
              <button onClick={() => setIsMessFeedbackModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleMessFeedbackSubmit} className="space-y-4 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Day</label>
                  <select
                    required
                    value={messFeedbackForm.day}
                    onChange={(e) => setMessFeedbackForm({ ...messFeedbackForm, day: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    {WEEKDAYS.slice(1).concat(WEEKDAYS[0]).map((day) => (
                      <option key={day} value={day} className="bg-[#0f172a] text-slate-300">{day}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Meal</label>
                  <select
                    required
                    value={messFeedbackForm.mealType}
                    onChange={(e) => setMessFeedbackForm({ ...messFeedbackForm, mealType: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="BREAKFAST" className="bg-[#0f172a] text-slate-300">Breakfast</option>
                    <option value="LUNCH" className="bg-[#0f172a] text-slate-300">Lunch</option>
                    <option value="DINNER" className="bg-[#0f172a] text-slate-300">Dinner</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg border border-amber-900/30 bg-amber-950/20 p-3 text-[10px] text-amber-200">
                Menu served: {getMenuForDayAndType(messFeedbackForm.day, messFeedbackForm.mealType)}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Rating (1-5)</label>
                <select
                  required
                  value={messFeedbackForm.rating}
                  onChange={(e) => setMessFeedbackForm({ ...messFeedbackForm, rating: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="5" className="bg-[#0f172a] text-slate-300">5 - Excellent</option>
                  <option value="4" className="bg-[#0f172a] text-slate-300">4 - Good</option>
                  <option value="3" className="bg-[#0f172a] text-slate-300">3 - Average</option>
                  <option value="2" className="bg-[#0f172a] text-slate-300">2 - Below Average</option>
                  <option value="1" className="bg-[#0f172a] text-slate-300">1 - Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Comments (optional)</label>
                <textarea
                  rows={3}
                  value={messFeedbackForm.comment}
                  onChange={(e) => setMessFeedbackForm({ ...messFeedbackForm, comment: e.target.value })}
                  placeholder="Taste, hygiene, portion size, suggestions..."
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsMessFeedbackModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Rating'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Room Change Request Modal */}
      {isRoomChangeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Request Room Change</h3>
              <button onClick={() => setIsRoomChangeModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleRoomChangeRequest} className="space-y-4 text-left">
              <div className="rounded-lg border border-indigo-900/30 bg-indigo-950/20 p-3 text-[10px] text-indigo-300">
                Current allocation: {room ? `Room ${room.roomNumber} — ${room.hostelName}` : 'Not allocated yet'}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Preferred Hostel Block</label>
                <select
                  required
                  value={roomChangeForm.preferredHostel}
                  onChange={(e) => setRoomChangeForm({ ...roomChangeForm, preferredHostel: e.target.value })}
                  className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                >
                  <option value="Boys Hostel A" className="bg-[#0f172a] text-slate-300">Boys Hostel A</option>
                  <option value="Boys Hostel B" className="bg-[#0f172a] text-slate-300">Boys Hostel B</option>
                  <option value="Girls Hostel A" className="bg-[#0f172a] text-slate-300">Girls Hostel A</option>
                  <option value="Girls Hostel B" className="bg-[#0f172a] text-slate-300">Girls Hostel B</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Room Type</label>
                  <select
                    required
                    value={roomChangeForm.preferredRoomType}
                    onChange={(e) => setRoomChangeForm({ ...roomChangeForm, preferredRoomType: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="SINGLE" className="bg-[#0f172a] text-slate-300">Single</option>
                    <option value="DOUBLE" className="bg-[#0f172a] text-slate-300">Double</option>
                    <option value="TRIPLE" className="bg-[#0f172a] text-slate-300">Triple</option>
                    <option value="QUAD" className="bg-[#0f172a] text-slate-300">Quad</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">AC Preference</label>
                  <select
                    required
                    value={roomChangeForm.preferredAcType}
                    onChange={(e) => setRoomChangeForm({ ...roomChangeForm, preferredAcType: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="AC" className="bg-[#0f172a] text-slate-300">AC</option>
                    <option value="NON_AC" className="bg-[#0f172a] text-slate-300">Non-AC</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reason for Change</label>
                <textarea
                  required
                  rows={3}
                  value={roomChangeForm.reason}
                  onChange={(e) => setRoomChangeForm({ ...roomChangeForm, reason: e.target.value })}
                  placeholder="Explain why you need a room transfer..."
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsRoomChangeModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Edit Outpass Modal */}
      {isEditOutpassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.05)] pb-3">
              <h3 className="text-base font-bold text-white">Edit Outpass Request</h3>
              <button onClick={() => setIsEditOutpassModalOpen(false)} className="text-slate-400 hover:text-white text-sm cursor-pointer font-bold">✕</button>
            </div>

            {formError && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 text-left font-medium">{formError}</div>}
            {formSuccess && <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-400 text-left font-medium">{formSuccess}</div>}

            <form onSubmit={handleUpdateOutpass} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Outing Destination</label>
                <input
                  required
                  type="text"
                  value={editOutpassForm.destination}
                  onChange={(e) => setEditOutpassForm({ ...editOutpassForm, destination: e.target.value })}
                  placeholder="e.g. Home / City Market"
                  className="glass-input w-full rounded-lg px-3 py-2.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Departure Date</label>
                  <input
                    type="date"
                    required
                    value={editOutpassForm.departureDate}
                    onChange={(e) => setEditOutpassForm({ ...editOutpassForm, departureDate: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Expected Return Date</label>
                  <input
                    type="date"
                    required
                    value={editOutpassForm.returnDate}
                    onChange={(e) => setEditOutpassForm({ ...editOutpassForm, returnDate: e.target.value })}
                    className="glass-input w-full rounded-lg px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reason</label>
                <textarea
                  required
                  rows={3}
                  value={editOutpassForm.reason}
                  onChange={(e) => setEditOutpassForm({ ...editOutpassForm, reason: e.target.value })}
                  placeholder="Update your leave reason..."
                  className="glass-input w-full rounded-lg p-3 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsEditOutpassModalOpen(false)}
                  className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.4)] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
