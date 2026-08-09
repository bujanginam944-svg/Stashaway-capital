import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  FileText,
  Search,
  Calendar,
  HardDrive,
  Download,
  Trash2,
  Plus,
  X,
  File,
  CheckCircle2,
  Eye,
  ArrowRight,
  ShieldCheck,
  Database,
  RefreshCw,
  FolderOpen,
  UserPlus,
  Edit3,
  UserX,
  UserCheck,
  Lock,
  DollarSign,
  AlertOctagon,
  Sliders,
} from 'lucide-react';
import {
  FirestoreUserProfile,
  UploadedFileDoc,
  AuthUser,
  CustomerAccountAdminView,
} from '../types';
import {
  subscribeUsers,
  subscribeFiles,
  saveFileToFirestore,
  deleteFileFromFirestore,
  saveUserToFirestore,
  deleteUserFromFirestore,
  saveCustomerToFirestore,
} from '../lib/firestoreService';
import { registerClientByAdmin } from '../lib/authService';

interface AdminDashboardProps {
  currentUser: AuthUser | null;
  onSwitchToClientView?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onSwitchToClientView,
}) => {
  const [users, setUsers] = useState<FirestoreUserProfile[]>([]);
  const [files, setFiles] = useState<UploadedFileDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modals state
  const [showAddClientModal, setShowAddClientModal] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<FirestoreUserProfile | null>(null);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);

  // New Client Registration Form state
  const [regName, setRegName] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regAum, setRegAum] = useState<number>(150000);
  const [regRisk, setRegRisk] = useState<string>('Quantitative Dynamic');
  const [regSubmitting, setRegSubmitting] = useState<boolean>(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Edit User Form state
  const [editName, setEditName] = useState<string>('');
  const [editEmail, setEditEmail] = useState<string>('');
  const [editTitle, setEditTitle] = useState<string>('');
  const [editDepartment, setEditDepartment] = useState<string>('');
  const [editStatus, setEditStatus] = useState<'ACTIVE' | 'DEACTIVATED' | 'SUSPENDED' | 'UNDER_REVIEW'>('ACTIVE');
  const [editAum, setEditAum] = useState<number>(100000);
  const [editRisk, setEditRisk] = useState<string>('Quantitative Dynamic');

  // New File Form state
  const [newFileName, setNewFileName] = useState<string>('');
  const [newFileType, setNewFileType] = useState<string>('application/pdf');
  const [newFileSize, setNewFileSize] = useState<number>(1500000);

  // Subscribe to real-time Firestore users and files
  useEffect(() => {
    setLoading(true);
    const unsubUsers = subscribeUsers((userList) => {
      setUsers(userList);
      setLoading(false);
    });

    const unsubFiles = subscribeFiles((fileList) => {
      setFiles(fileList);
    });

    return () => {
      unsubUsers();
      unsubFiles();
    };
  }, []);

  // Filter users by search term
  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
    return (
      u.email.toLowerCase().includes(term) ||
      (u.name && u.name.toLowerCase().includes(term)) ||
      u.id.toLowerCase().includes(term)
    );
  });

  // Calculate file counts per user
  const getFileCountForUser = (userId: string) => {
    return files.filter((f) => f.userId === userId).length;
  };

  // Get files for selected user
  const selectedUser = users.find((u) => u.id === selectedUserId) || null;
  const selectedUserFiles = selectedUserId
    ? files.filter((f) => f.userId === selectedUserId)
    : [];

  // Helper to format bytes
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format date helper
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Handle registering a new client directly from Admin Panel
  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail.trim() || !regPassword.trim() || !regName.trim()) return;

    setRegSubmitting(true);
    setRegError(null);

    try {
      const { userDoc, customerDoc } = await registerClientByAdmin(
        regEmail.trim(),
        regPassword.trim(),
        regName.trim(),
        regAum,
        regRisk
      );

      // Save user profile & customer document to Firestore
      await saveUserToFirestore(userDoc);
      if (customerDoc) {
        await saveCustomerToFirestore(customerDoc);
      }

      // Optimistically update local users state immediately
      setUsers((prev) => {
        const exists = prev.some((u) => u.id === userDoc.id);
        if (exists) {
          return prev.map((u) => (u.id === userDoc.id ? userDoc : u));
        }
        return [userDoc, ...prev];
      });

      setRegName('');
      setRegEmail('');
      setRegPassword('');
      setShowAddClientModal(false);
      alert(`Client account successfully registered for ${regName} (${regEmail}). Email/Password credentials generated.`);
    } catch (err: any) {
      setRegError(err?.message || 'Failed to register new client account.');
    } finally {
      setRegSubmitting(false);
    }
  };

  // Open Edit User Modal
  const handleOpenEditUser = (u: FirestoreUserProfile) => {
    setEditingUser(u);
    setEditName(u.name || '');
    setEditEmail(u.email || '');
    setEditTitle(u.title || 'Accredited Investor Account');
    setEditDepartment(u.department || 'Private Capital Portfolio');
    setEditStatus(u.accountStatus || 'ACTIVE');
    setEditAum(u.aum || 100000);
    setEditRisk(u.riskProfile || 'Quantitative Dynamic');
  };

  // Save Edited User Profile & Customer Account Data
  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const updatedUser: FirestoreUserProfile = {
      ...editingUser,
      name: editName.trim(),
      email: editEmail.trim(),
      title: editTitle.trim(),
      department: editDepartment.trim(),
      accountStatus: editStatus,
      aum: editAum,
      riskProfile: editRisk,
    };

    const updatedCustomer: CustomerAccountAdminView = {
      id: editingUser.id,
      name: editName.trim(),
      email: editEmail.trim(),
      aum: editAum,
      kycStatus: editingUser.kycStatus || 'VERIFIED',
      riskProfile: editRisk,
      activeBotsCount: 3,
      accountStatus: editStatus === 'DEACTIVATED' || editStatus === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE',
      joinedDate: editingUser.createdAt ? editingUser.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
    };

    await saveUserToFirestore(updatedUser);
    await saveCustomerToFirestore(updatedCustomer);

    setEditingUser(null);
  };

  // Toggle user status (Activate / Deactivate)
  const handleToggleUserStatus = async (u: FirestoreUserProfile) => {
    const newStatus = u.accountStatus === 'DEACTIVATED' ? 'ACTIVE' : 'DEACTIVATED';
    const updatedUser: FirestoreUserProfile = {
      ...u,
      accountStatus: newStatus,
    };
    await saveUserToFirestore(updatedUser);
  };

  // Delete User account completely
  const handleDeleteUser = async (userId: string, email: string) => {
    if (window.confirm(`Are you sure you want to permanently delete client account ${email}? This action removes user documents and associated records.`)) {
      await deleteUserFromFirestore(userId);
      if (selectedUserId === userId) {
        setSelectedUserId(null);
      }
    }
  };

  // Add new file for selected user
  const handleAddFileForUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !newFileName.trim()) return;

    const fileDoc: UploadedFileDoc = {
      id: `file_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: newFileName.trim(),
      size: Number(newFileSize) || 1200000,
      type: newFileType,
      userId: selectedUserId,
      userEmail: selectedUser?.email || '',
      createdAt: new Date().toISOString(),
      url: '#',
    };

    await saveFileToFirestore(fileDoc);
    setNewFileName('');
    setShowUploadModal(false);
  };

  // Delete file handler
  const handleDeleteFile = async (fileId: string) => {
    if (window.confirm('Are you sure you want to delete this document from Firestore?')) {
      await deleteFileFromFirestore(fileId);
    }
  };

  const isAdmin = currentUser?.role === 'admin' || currentUser?.id === 'FUdBXxrHtxXwCC7cDTkD9suhlzt2';

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto my-12 p-8 bg-white border border-rose-200 rounded-3xl text-center space-y-6 shadow-xl">
        <div className="w-16 h-16 bg-rose-100 border border-rose-300 rounded-2xl flex items-center justify-center mx-auto text-rose-600 shadow-inner">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-rose-100 text-rose-800 font-bold text-xs rounded-full uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5 text-rose-600" />
            <span>Restricted Admin Area</span>
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Access Restricted</h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            The Admin Dashboard is strictly restricted to administrator accounts. Client and customer accounts do not have permission to view or manage administrative data.
          </p>
        </div>
        {onSwitchToClientView && (
          <button
            onClick={onSwitchToClientView}
            className="px-6 py-2.5 bg-[#0B2545] hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            Return to Client Portfolio
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner / Dashboard Admin Badge Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-gradient-to-br from-amber-600/20 via-indigo-600/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs rounded-full uppercase tracking-wider flex items-center space-x-1.5 shadow-md">
                <Shield className="w-3.5 h-3.5 text-slate-950" />
                <span>Dashboard Admin</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Admin UID: <span className="text-emerald-400 font-bold">{currentUser?.id || 'FUdBXxrHtxXwCC7cDTkD9suhlzt2'}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center space-x-3">
              <span>Admin Control & Client Management Ledger</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Full administrative privileges to register new clients, edit profiles, override account statuses, and manage Firestore collections (<code className="text-amber-300 font-mono">users</code>, <code className="text-indigo-300 font-mono">customers</code>, and <code className="text-indigo-300 font-mono">files</code>).
            </p>
          </div>

          <div className="flex items-center space-x-3 self-start md:self-auto">
            <button
              onClick={() => setShowAddClientModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl text-xs font-black shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Client</span>
            </button>

            {onSwitchToClientView && (
              <button
                onClick={onSwitchToClientView}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 shadow-sm"
              >
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>Switch to Client Dashboard</span>
              </button>
            )}
          </div>
        </div>

        {/* System Status Indicators */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800 text-xs">
          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50 flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Total Registered Clients</p>
              <p className="text-base font-bold text-white font-mono">{users.length}</p>
            </div>
          </div>

          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50 flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Uploaded Documents</p>
              <p className="text-base font-bold text-white font-mono">{files.length}</p>
            </div>
          </div>

          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50 flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <HardDrive className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Storage Volume</p>
              <p className="text-base font-bold text-white font-mono">
                {formatBytes(files.reduce((acc, f) => acc + (f.size || 0), 0))}
              </p>
            </div>
          </div>

          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50 flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">RBAC Security Rules</p>
              <p className="text-xs font-bold text-emerald-400">Strict Enforcement Active</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left side Users Table, Right side Selected User's Files */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Users List Column */}
        <div className={`space-y-4 ${selectedUserId ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Registered Client Directory</h2>
                  <p className="text-xs text-slate-500">
                    Live synchronized with Firestore <code className="text-indigo-600 font-mono">users</code> & <code className="text-indigo-600 font-mono">customers</code> collections
                  </p>
                </div>
              </div>

              {/* Action bar and Search */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowAddClientModal(true)}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-1 transition-all"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>New Client</span>
                </button>

                <div className="relative w-full sm:w-56">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search client email or name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center space-y-3">
                <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin mx-auto" />
                <p className="text-xs text-slate-500">Loading Firestore client accounts...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-3">
                <Users className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No client records found</p>
                <button
                  onClick={() => setShowAddClientModal(true)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold inline-flex items-center space-x-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register First Client</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3.5">Client & Role</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Created Date</th>
                      <th className="p-3.5 text-center">Docs</th>
                      <th className="p-3.5 text-right">Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredUsers.map((u) => {
                      const fileCount = getFileCountForUser(u.id);
                      const isSelected = u.id === selectedUserId;
                      const isAdminUser = u.id === 'FUdBXxrHtxXwCC7cDTkD9suhlzt2' || u.role === 'admin';
                      const isDeactivated = u.accountStatus === 'DEACTIVATED' || u.accountStatus === 'SUSPENDED';

                      return (
                        <tr
                          key={u.id}
                          onClick={() => setSelectedUserId(u.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-indigo-50/80 border-l-4 border-l-indigo-600' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="p-3.5">
                            <div className="flex items-center space-x-3">
                              <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                  isAdminUser
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                    : isDeactivated
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-indigo-100 text-indigo-800'
                                }`}
                              >
                                {u.email.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="font-bold text-slate-900">{u.email}</span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase border ${
                                      isAdminUser
                                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    }`}
                                  >
                                    {isAdminUser ? 'ADMIN' : 'CLIENT'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500">{u.name || 'Client Account'}</p>
                              </div>
                            </div>
                          </td>

                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                                u.accountStatus === 'DEACTIVATED' || u.accountStatus === 'SUSPENDED'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : u.accountStatus === 'UNDER_REVIEW'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              {u.accountStatus || 'ACTIVE'}
                            </span>
                          </td>

                          <td className="p-3.5 text-slate-600 text-[11px]">
                            <div className="flex items-center space-x-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>{formatDate(u.createdAt)}</span>
                            </div>
                          </td>

                          <td className="p-3.5 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                fileCount > 0
                                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {fileCount}
                            </span>
                          </td>

                          <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end space-x-1">
                              {/* Edit details */}
                              <button
                                onClick={() => handleOpenEditUser(u)}
                                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="Edit Client Profile & Details"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Toggle active / deactivate */}
                              {!isAdminUser && (
                                <button
                                  onClick={() => handleToggleUserStatus(u)}
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isDeactivated
                                      ? 'text-emerald-600 hover:bg-emerald-50'
                                      : 'text-amber-600 hover:bg-amber-50'
                                  }`}
                                  title={isDeactivated ? 'Activate Client' : 'Deactivate Client'}
                                >
                                  {isDeactivated ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                                </button>
                              )}

                              {/* Delete client */}
                              {!isAdminUser && (
                                <button
                                  onClick={() => handleDeleteUser(u.id, u.email)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Delete Client Account"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              <button
                                onClick={() => setSelectedUserId(u.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center space-x-1 ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                }`}
                              >
                                <span>Docs</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Selected User's Uploaded Files Panel */}
        {selectedUserId && selectedUser && (
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 sticky top-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Client Document Vault</h3>
                    <p className="text-xs text-slate-500 truncate max-w-[220px]">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                    title="Upload / Add document for user"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Add Doc</span>
                  </button>

                  <button
                    onClick={() => setSelectedUserId(null)}
                    className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* User Metadata Card */}
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Client UID:</span>
                  <span className="text-slate-900 font-bold">{selectedUser.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Role:</span>
                  <span className="text-indigo-600 font-bold uppercase">{selectedUser.role || 'client'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Account Status:</span>
                  <span className="text-emerald-600 font-bold uppercase">{selectedUser.accountStatus || 'ACTIVE'}</span>
                </div>
              </div>

              {/* Files list */}
              {selectedUserFiles.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-3">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                  <div>
                    <p className="text-sm font-semibold text-slate-700">No client documents attached</p>
                    <p className="text-xs text-slate-500">This user currently has 0 files in Firestore.</p>
                  </div>
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center space-x-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Attach Test File</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                  {selectedUserFiles.map((file) => (
                    <div
                      key={file.id}
                      className="p-3 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="p-2 bg-white rounded-lg border border-slate-200 text-indigo-600 shrink-0">
                          <File className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate" title={file.name}>
                            {file.name}
                          </p>
                          <div className="flex items-center space-x-2 text-[10px] text-slate-500">
                            <span>{formatBytes(file.size)}</span>
                            <span>•</span>
                            <span>{formatDate(file.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        <a
                          href={file.url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => {
                            if (file.url === '#') {
                              e.preventDefault();
                              alert(`Document View: ${file.name}\nSize: ${formatBytes(file.size)}\nUser: ${file.userEmail}`);
                            }
                          }}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all"
                          title="View / Download file"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>

                        <button
                          onClick={() => handleDeleteFile(file.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          title="Delete file from Firestore"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: Register New Client */}
      {showAddClientModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">Register New Client Account</h3>
              </div>
              <button
                onClick={() => setShowAddClientModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {regError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium">
                {regError}
              </div>
            )}

            <form onSubmit={handleCreateClient} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Client Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Victoria Sterling"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. client@sterlingwealth.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Temporary Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Initial Deposit AUM ($USD)</label>
                  <input
                    type="number"
                    min="1000"
                    step="5000"
                    value={regAum}
                    onChange={(e) => setRegAum(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Target Strategy</label>
                  <select
                    value={regRisk}
                    onChange={(e) => setRegRisk(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    <option value="Quantitative Dynamic">Quantitative Dynamic</option>
                    <option value="Aggressive Growth">Aggressive Growth</option>
                    <option value="Moderate Balanced">Moderate Balanced</option>
                    <option value="Capital Preservation">Capital Preservation</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddClientModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow-md transition-all flex items-center space-x-1.5"
                >
                  {regSubmitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Create Credentials & Register</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Client Profile & Status */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Edit Client Profile</h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Account Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Account Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="DEACTIVATED">DEACTIVATED</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                    <option value="UNDER_REVIEW">UNDER REVIEW</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">AUM Deposit ($)</label>
                  <input
                    type="number"
                    value={editAum}
                    onChange={(e) => setEditAum(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Risk Profile</label>
                  <input
                    type="text"
                    value={editRisk}
                    onChange={(e) => setEditRisk(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all flex items-center space-x-1.5 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Update Client Data</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload File Modal */}
      {showUploadModal && selectedUser && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">Attach Document for Client</h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Target User: <span className="font-bold text-slate-900">{selectedUser.email}</span>
            </p>

            <form onSubmit={handleAddFileForUser} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Document Title / File Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 2026_Investment_Agreement.pdf"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">File Type</label>
                <select
                  value={newFileType}
                  onChange={(e) => setNewFileType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="application/pdf">PDF Document (.pdf)</option>
                  <option value="image/png">PNG Image (.png)</option>
                  <option value="image/jpeg">JPEG Image (.jpg)</option>
                  <option value="text/csv">CSV Data (.csv)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">File Size (Bytes)</label>
                <input
                  type="number"
                  value={newFileSize}
                  onChange={(e) => setNewFileSize(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
                />
                <p className="text-[10px] text-slate-400 mt-1">Approx. {formatBytes(newFileSize)}</p>
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all flex items-center space-x-1.5 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save to Firestore</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
