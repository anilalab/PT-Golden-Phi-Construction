import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { AdminUser } from '../../types/database';
import {
  UserPlus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Search,
  Edit2,
  Trash2,
  Lock,
  Mail,
  User,
  CheckCircle2,
  XCircle,
  X,
  AlertTriangle,
  Key,
  Users,
} from 'lucide-react';

export const AdminUsers: React.FC = () => {
  const { adminUsers, addAdminUser, updateAdminUser, deleteAdminUser, currentUser, notify } =
    useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<AdminUser | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'superadmin' | 'admin' | 'user'>('admin');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // Filtered admin users
  const filteredUsers = useMemo(() => {
    return adminUsers.filter((u) => {
      const matchSearch =
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchRole = selectedRole === 'all' || u.role === selectedRole;
      const matchStatus = selectedStatus === 'all' || (u.status || 'active') === selectedStatus;
      return matchSearch && matchRole && matchStatus;
    });
  }, [adminUsers, searchTerm, selectedRole, selectedStatus]);

  // Summary counts
  const totalUsers = adminUsers.length;
  const superAdminCount = adminUsers.filter((u) => u.role === 'superadmin').length;
  const adminCount = adminUsers.filter((u) => u.role === 'admin').length;
  const activeCount = adminUsers.filter((u) => (u.status || 'active') === 'active').length;

  const handleOpenAdd = () => {
    setName('');
    setEmail('');
    setPassword('');
    setRole('admin');
    setStatus('active');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (user: AdminUser) => {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setPassword(user.password || '');
    setRole(user.role);
    setStatus(user.status || 'active');
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      notify('Semua field wajib diisi.', 'error');
      return;
    }

    // Check email uniqueness
    const exists = adminUsers.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      notify(`Email "${email}" sudah terdaftar pada akun admin lain.`, 'error');
      return;
    }

    await addAdminUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password.trim(),
      role,
      status,
    });

    setIsAddModalOpen(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!name.trim() || !email.trim()) {
      notify('Nama dan email wajib diisi.', 'error');
      return;
    }

    // Check email conflict with other users
    const exists = adminUsers.some(
      (u) => u.id !== editingUser.id && u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      notify(`Email "${email}" sudah digunakan oleh akun lain.`, 'error');
      return;
    }

    const updatePayload: Partial<AdminUser> = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      status,
    };

    if (password.trim()) {
      updatePayload.password = password.trim();
    }

    await updateAdminUser(editingUser.id, updatePayload);
    setEditingUser(null);
  };

  const handleToggleStatus = async (user: AdminUser) => {
    if (currentUser?.id === user.id) {
      notify('Tidak dapat menonaktifkan akun sendiri.', 'error');
      return;
    }
    const nextStatus = user.status === 'inactive' ? 'active' : 'inactive';
    await updateAdminUser(user.id, { status: nextStatus });
    notify(
      `Status akun ${user.name} diubah menjadi ${
        nextStatus === 'active' ? 'Aktif' : 'Non-aktif'
      }.`,
      'info'
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmUser) return;
    await deleteAdminUser(deleteConfirmUser.id);
    setDeleteConfirmUser(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-900">
        <div>
          <div className="text-xs font-mono text-[#D4AF37] uppercase tracking-wider mb-1">
            Manajemen Akses & Otoritas
          </div>
          <h1 className="text-2xl font-bold font-serif-luxury text-neutral-100">
            Kelola Akun Administrator
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Tambahkan staf admin, perbarui data login, serta atur level wewenang sistem PT GPC.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Admin Baru</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Total Pengguna</span>
            <Users className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-neutral-100">
            {totalUsers}
          </div>
          <div className="text-[10px] text-neutral-400 mt-1">Terdaftar dalam sistem</div>
        </div>

        <div className="p-4 rounded-xl bg-[#111111] border border-[#D4AF37]/30">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Super Admin</span>
            <ShieldAlert className="w-4 h-4 text-[#F5D76E]" />
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-[#F5D76E]">
            {superAdminCount}
          </div>
          <div className="text-[10px] text-neutral-400 mt-1">Otoritas sistem penuh</div>
        </div>

        <div className="p-4 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Admin Kontraktor</span>
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-neutral-200">
            {adminCount}
          </div>
          <div className="text-[10px] text-neutral-400 mt-1">Pengelola proyek & mutu</div>
        </div>

        <div className="p-4 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Status Aktif</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-emerald-400">
            {activeCount}
          </div>
          <div className="text-[10px] text-neutral-400 mt-1">Bisa login ke dashboard</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-[#121212] border border-neutral-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari admin berdasarkan nama atau email..."
            className="w-full pl-10 pr-4 py-2 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-300 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">Semua Role</option>
            <option value="superadmin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="user">Pengawas Lapangan</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-300 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Non-aktif</option>
          </select>
        </div>
      </div>

      {/* Admin Users Table */}
      <div className="bg-[#101010] border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#151515] text-neutral-400 border-b border-neutral-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Administrator</th>
                <th className="px-5 py-3.5">Email Akses</th>
                <th className="px-5 py-3.5">Peran / Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Tgl Bergabung</th>
                <th className="px-5 py-3.5 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-neutral-300">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-neutral-500">
                    Tidak ada akun admin yang sesuai dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isCurrent = currentUser?.id === user.id;
                  const isActive = (user.status || 'active') === 'active';

                  return (
                    <tr key={user.id} className="hover:bg-[#151515]/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F5D76E]/20 to-[#9C7615]/20 border border-[#D4AF37]/50 flex items-center justify-center font-bold text-[#F5D76E] text-xs shrink-0">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-neutral-100 flex items-center gap-1.5">
                              <span>{user.name}</span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.2 rounded bg-[#D4AF37]/20 text-[#F5D76E] text-[9px] font-mono">
                                  Anda
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-neutral-400 font-mono">
                              ID: {user.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-mono text-neutral-300">{user.email}</td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-wider ${
                            user.role === 'superadmin'
                              ? 'bg-amber-950/70 text-[#F5D76E] border border-[#D4AF37]/50'
                              : user.role === 'admin'
                              ? 'bg-blue-950/60 text-blue-300 border border-blue-800/50'
                              : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
                          }`}
                        >
                          <Shield className="w-3 h-3" />
                          <span>
                            {user.role === 'superadmin'
                              ? 'Super Admin'
                              : user.role === 'admin'
                              ? 'Admin Kontraktor'
                              : 'Pengawas Lapangan'}
                          </span>
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => handleToggleStatus(user)}
                          disabled={isCurrent}
                          title={isCurrent ? 'Tidak dapat menonaktifkan akun sendiri' : 'Klik untuk ganti status'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-semibold transition-all ${
                            isActive
                              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 hover:bg-emerald-900/40'
                              : 'bg-red-950/60 text-red-300 border border-red-800/60 hover:bg-red-900/40'
                          } ${isCurrent ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
                        >
                          {isActive ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>Aktif</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-red-400" />
                              <span>Non-aktif</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-neutral-400 text-[11px]">
                        {user.created_at || '2026-01-01'}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(user)}
                            className="p-1.5 rounded bg-[#181818] border border-neutral-700 hover:border-[#D4AF37] text-neutral-300 hover:text-[#F5D76E] transition-colors"
                            title="Edit Akun Admin"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setDeleteConfirmUser(user)}
                            disabled={isCurrent || adminUsers.length <= 1}
                            className="p-1.5 rounded bg-[#181818] border border-neutral-700 hover:border-red-600 text-neutral-400 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            title="Hapus Akun Admin"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Admin Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-[#D4AF37]/50 rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#1F1F1F] border border-[#D4AF37]/30 text-[#F5D76E]">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
                    Tambah Administrator Baru
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Buat akun staf resmi PT Golden Phi Construction.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Nama Lengkap & Gelar *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Ir. Budi Santoso / Siti Rahmawati, S.Ars"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Email Administrator *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@goldenphi.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Kata Sandi Awal *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi..."
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div className="text-[10px] text-neutral-400 mt-1">
                  Pengguna dapat login langsung dengan email dan kata sandi ini.
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Tingkat Akses (Role)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="superadmin">Super Admin (Akses Penuh)</option>
                    <option value="admin">Admin Kontraktor (Proyek & Laporan)</option>
                    <option value="user">Pengawas Lapangan (Input & Foto)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Status Akun</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="active">Aktif (Dapat Login)</option>
                    <option value="inactive">Non-aktif (Diblokir)</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all"
                >
                  Simpan Akun Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Admin Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-[#D4AF37]/50 rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#1F1F1F] border border-[#D4AF37]/30 text-[#F5D76E]">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
                    Edit Akun Administrator
                  </h3>
                  <p className="text-[11px] text-neutral-400">ID: {editingUser.id}</p>
                </div>
              </div>
              <button onClick={() => setEditingUser(null)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Email Administrator</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Ubah Kata Sandi (Kosongkan jika tidak diubah)
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan sandi baru..."
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Role / Peran</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="superadmin">Super Admin</option>
                    <option value="admin">Admin Kontraktor</option>
                    <option value="user">Pengawas Lapangan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    disabled={currentUser?.id === editingUser.id}
                    className="w-full px-3 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-200 focus:outline-none focus:border-[#D4AF37] disabled:opacity-50"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Non-aktif</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg font-bold uppercase tracking-wider text-black bg-[#D4AF37] hover:brightness-110 active:scale-[0.98] transition-all"
                >
                  Perbarui Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Admin Confirmation Modal */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-red-500/40 rounded-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h4 className="text-base font-bold text-neutral-100">Hapus Akun Admin</h4>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus akun admin{' '}
              <strong className="text-white">{deleteConfirmUser.name}</strong> ({deleteConfirmUser.email})?
              Akun ini tidak akan bisa login lagi ke portal administrasi GPC.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmUser(null)}
                className="px-4 py-2 rounded text-xs bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded text-xs font-semibold bg-red-600 text-white hover:bg-red-500"
              >
                Ya, Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
