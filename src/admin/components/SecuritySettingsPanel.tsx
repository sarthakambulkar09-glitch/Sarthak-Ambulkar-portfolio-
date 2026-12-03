import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  KeyRound,
  Lock,
  Shield,
  ShieldCheck,
  Upload,
  UserPlus
} from 'lucide-react';
import { apiRequest, ApiError, formatDateTime, getSessionToken } from '../api';
import type { AdminAccessConfig, AdminUser, AuditLogItem } from '../types';

interface SecuritySettingsPanelProps {
  currentUser: AdminUser;
  users: AdminUser[];
  accessConfig: AdminAccessConfig;
  auditLogs: AuditLogItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const SecuritySettingsPanel: React.FC<SecuritySettingsPanelProps> = ({
  currentUser,
  users,
  accessConfig,
  auditLogs,
  onRefresh,
  onNotify
}) => {
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [err, setErr] = useState('');

  const [totpSecret, setTotpSecret] = useState('');
  const [otpAuthUri, setOtpAuthUri] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [disablePass, setDisablePass] = useState('');

  const [rotatedKey, setRotatedKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  const [accessForm, setAccessForm] = useState<AdminAccessConfig>({
    saHoldDurationMs: accessConfig.saHoldDurationMs || 5000,
    keyboardShortcutEnabled: accessConfig.keyboardShortcutEnabled !== false,
    keyboardShortcut: accessConfig.keyboardShortcut || 'Ctrl+Shift+A',
    directUrlPath: accessConfig.directUrlPath || '/admin',
    sessionTimeoutHours: accessConfig.sessionTimeoutHours || 24
  });

  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'editor' });
  const [createdUserKey, setCreatedUserKey] = useState('');
  const [logSearch, setLogSearch] = useState('');
  const [downloadingBackup, setDownloadingBackup] = useState(false);

  useEffect(() => {
    setAccessForm({
      saHoldDurationMs: accessConfig.saHoldDurationMs || 5000,
      keyboardShortcutEnabled: accessConfig.keyboardShortcutEnabled !== false,
      keyboardShortcut: accessConfig.keyboardShortcut || 'Ctrl+Shift+A',
      directUrlPath: accessConfig.directUrlPath || '/admin',
      sessionTimeoutHours: accessConfig.sessionTimeoutHours || 24
    });
  }, [accessConfig]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        l.actor_email.toLowerCase().includes(q) ||
        l.entity_type.toLowerCase().includes(q)
    );
  }, [auditLogs, logSearch]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      await apiRequest('/api/admin/account/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: curPass, newPassword: newPass })
      });
      setCurPass('');
      setNewPass('');
      onNotify('Password updated securely.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to change password.');
    }
  };

  const handleDownloadBackup = async () => {
    setErr('');
    setDownloadingBackup(true);
    try {
      const headers = new Headers();
      const token = getSessionToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch('/api/admin/backup', {
        method: 'GET',
        headers,
        credentials: 'include'
      });
      if (!res.ok) {
        let msg = `Backup download failed (${res.status}).`;
        try {
          const payload = (await res.json()) as { error?: string };
          if (payload?.error) msg = payload.error;
        } catch {
          // ignore non-json error response
        }
        throw new Error(msg);
      }
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `sarthak-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      onNotify('Downloaded full JSON backup.');
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to download JSON backup.');
    } finally {
      setDownloadingBackup(false);
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    try {
      const text = await file.text();
      const json = JSON.parse(text) as Record<string, unknown>;
      await apiRequest('/api/admin/backup/restore', {
        method: 'POST',
        body: JSON.stringify(json)
      });
      await onRefresh();
      onNotify('Full JSON backup restored & published.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Invalid backup file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide">Admin Settings, Security &amp; Backups</h2>
        <p className="text-sm text-[#9AA2AE]">
          Configure password, TOTP 2FA, recovery keys, SA hold behavior, role-based access, JSON backups, and audit logs.
        </p>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Password & Recovery Key */}
        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2 flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#DC263B]" /> Password &amp; Recovery Key
          </h3>
          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Current Password</label>
              <input
                type="password"
                className="cms-input"
                value={curPass}
                onChange={(e) => setCurPass(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">New Password (min 8 characters)</label>
              <input
                type="password"
                minLength={8}
                className="cms-input"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="cms-btn cms-btn-primary">
              Update Password
            </button>
          </form>

          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold">Emergency Recovery Key</p>
                <p className="text-[11px] text-[#9AA2AE]">Used for Forgot Password reset. Invalidates old key.</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setErr('');
                  try {
                    const res = await apiRequest<{ ok: boolean; recoveryKey: string }>('/api/admin/account/recovery-key', {
                      method: 'POST'
                    });
                    setRotatedKey(res.recoveryKey);
                    onNotify('New recovery key generated.');
                  } catch (e2) {
                    setErr(e2 instanceof ApiError ? e2.message : 'Unable to rotate recovery key.');
                  }
                }}
                className="cms-btn cms-btn-secondary"
              >
                <KeyRound className="w-3.5 h-3.5" /> Rotate Key
              </button>
            </div>
            {rotatedKey && (
              <div className="flex items-center justify-between gap-2 bg-[#08090C] border border-[#DC263B]/40 rounded px-3 py-2">
                <code className="font-mono-code text-xs text-[#F5F7FA]">{rotatedKey}</code>
                <button
                  type="button"
                  onClick={async () => {
                    if (navigator.clipboard) {
                      await navigator.clipboard.writeText(rotatedKey);
                      setCopiedKey(true);
                      window.setTimeout(() => setCopiedKey(false), 1800);
                    }
                  }}
                  className="cms-btn cms-btn-secondary py-1 px-2 text-xs"
                >
                  {copiedKey ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Optional TOTP 2FA */}
        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#DC263B]" /> Two-Factor Authentication (TOTP)
          </h3>

          {currentUser.totpEnabled ? (
            <div className="space-y-3">
              <p className="text-xs text-emerald-300 font-medium">
                Two-Factor Authentication is currently ENABLED on {currentUser.email}.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setErr('');
                  try {
                    await apiRequest('/api/admin/account/2fa/disable', {
                      method: 'POST',
                      body: JSON.stringify({ password: disablePass })
                    });
                    setDisablePass('');
                    await onRefresh();
                    onNotify('2FA disabled.');
                  } catch (e2) {
                    setErr(e2 instanceof ApiError ? e2.message : 'Unable to disable 2FA.');
                  }
                }}
                className="space-y-2.5"
              >
                <input
                  type="password"
                  className="cms-input"
                  placeholder="Confirm current password to disable 2FA"
                  value={disablePass}
                  onChange={(e) => setDisablePass(e.target.value)}
                  required
                />
                <button type="submit" className="cms-btn cms-btn-danger">
                  Disable 2FA
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[#9AA2AE]">
                Add an extra verification step using Google Authenticator, Authy, or 1Password (RFC 6238 TOTP).
              </p>
              {!totpSecret ? (
                <button
                  type="button"
                  onClick={async () => {
                    setErr('');
                    try {
                      const res = await apiRequest<{ ok: boolean; secret: string; otpauthUri: string }>(
                        '/api/admin/account/2fa/setup',
                        { method: 'POST' }
                      );
                      setTotpSecret(res.secret);
                      setOtpAuthUri(res.otpauthUri);
                    } catch (e2) {
                      setErr(e2 instanceof ApiError ? e2.message : 'Unable to initialize 2FA setup.');
                    }
                  }}
                  className="cms-btn cms-btn-primary"
                >
                  Generate 2FA Secret
                </button>
              ) : (
                <div className="space-y-3 cms-subcard p-3.5">
                  <div>
                    <p className="text-[11px] text-[#9AA2AE] mb-1">Base32 Secret Key (add manually to Authenticator):</p>
                    <code className="block font-mono-code text-xs bg-[#08090C] p-2 rounded border border-white/10 select-all">
                      {totpSecret}
                    </code>
                  </div>
                  {otpAuthUri && (
                    <p className="text-[11px] text-[#9AA2AE] break-all font-mono-code">URI: {otpAuthUri}</p>
                  )}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setErr('');
                      try {
                        await apiRequest('/api/admin/account/2fa/enable', {
                          method: 'POST',
                          body: JSON.stringify({ code: totpCode })
                        });
                        setTotpSecret('');
                        setTotpCode('');
                        await onRefresh();
                        onNotify('Two-Factor Authentication enabled.');
                      } catch (e2) {
                        setErr(e2 instanceof ApiError ? e2.message : 'Invalid 6-digit code.');
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      className="cms-input font-mono-code text-sm tracking-widest"
                      placeholder="6-digit code"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                    />
                    <button type="submit" className="cms-btn cms-btn-primary shrink-0">
                      Enable 2FA
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>

        {/* SA Hold Trigger & Session Config */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setErr('');
            try {
              await apiRequest('/api/admin/settings/admin_access', {
                method: 'PUT',
                body: JSON.stringify(accessForm)
              });
              await onRefresh();
              onNotify('Admin access & session settings updated.');
            } catch (e2) {
              setErr(e2 instanceof ApiError ? e2.message : 'Unable to save access settings.');
            }
          }}
          className="cms-card p-5 space-y-4"
        >
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">
            SA Logo Hold &amp; Fallback Access Config
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">
                SA Hold Duration ({(accessForm.saHoldDurationMs / 1000).toFixed(1)}s)
              </label>
              <input
                type="number"
                min={2000}
                max={10000}
                step={500}
                className="cms-input tabular-nums"
                value={accessForm.saHoldDurationMs}
                onChange={(e) => setAccessForm({ ...accessForm, saHoldDurationMs: Number(e.target.value || 5000) })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Session Expiration (Hours)</label>
              <input
                type="number"
                min={1}
                max={168}
                className="cms-input tabular-nums"
                value={accessForm.sessionTimeoutHours || 24}
                onChange={(e) => setAccessForm({ ...accessForm, sessionTimeoutHours: Number(e.target.value || 24) })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Fallback Shortcut Key</label>
              <input
                className="cms-input font-mono-code text-xs"
                value={accessForm.keyboardShortcut}
                onChange={(e) => setAccessForm({ ...accessForm, keyboardShortcut: e.target.value })}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={accessForm.keyboardShortcutEnabled}
                  onChange={(e) => setAccessForm({ ...accessForm, keyboardShortcutEnabled: e.target.checked })}
                  className="accent-[#DC263B]"
                />
                Enable Ctrl+Shift+A shortcut on portfolio
              </label>
            </div>
          </div>
          <button type="submit" className="cms-btn cms-btn-primary">
            Save Access Settings
          </button>
        </form>

        {/* Database Backup & Restore + RBAC Users */}
        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2 flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#DC263B]" /> Backups &amp; Role-Based Users
          </h3>

          {currentUser.role === 'super_admin' ? (
            <>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={downloadingBackup}
                  onClick={handleDownloadBackup}
                  className="cms-btn cms-btn-secondary"
                >
                  <Download className="w-4 h-4" />
                  {downloadingBackup ? 'Exporting...' : 'Download JSON Backup'}
                </button>
                <label className="cms-btn cms-btn-secondary">
                  <Upload className="w-4 h-4" /> Restore JSON Backup
                  <input type="file" accept="application/json,.json" className="hidden" onChange={handleRestoreBackup} />
                </label>
              </div>

              <div className="pt-3 border-t border-white/10 space-y-3">
                <p className="text-xs font-semibold">Admin Accounts ({users.length})</p>
                <div className="space-y-1.5">
                  {users.map((u) => (
                    <div key={u.id} className="cms-subcard px-3 py-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold">{u.name}</span>{' '}
                        <span className="text-[#9AA2AE]">({u.email})</span>
                      </div>
                      <span className="font-mono-code text-[11px] uppercase text-[#DC263B]">{u.role}</span>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setErr('');
                    try {
                      const res = await apiRequest<{ ok: boolean; recoveryKey: string }>('/api/admin/users', {
                        method: 'POST',
                        body: JSON.stringify(newUser)
                      });
                      setCreatedUserKey(res.recoveryKey);
                      setNewUser({ name: '', email: '', password: '', role: 'editor' });
                      await onRefresh();
                      onNotify('Created admin account.');
                    } catch (e2) {
                      setErr(e2 instanceof ApiError ? e2.message : 'Unable to create user.');
                    }
                  }}
                  className="cms-subcard p-3 space-y-2"
                >
                  <p className="text-[11px] font-semibold text-[#CBD2DC] flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5 text-[#DC263B]" /> Add Editor or Super Admin
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className="cms-input text-xs"
                      placeholder="Name"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      required
                    />
                    <input
                      type="email"
                      className="cms-input text-xs"
                      placeholder="Email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      required
                    />
                    <input
                      type="password"
                      minLength={8}
                      className="cms-input text-xs"
                      placeholder="Temp password (8+ chars)"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      required
                    />
                    <select
                      className="cms-select text-xs"
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    >
                      <option value="editor">Editor</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                  <button type="submit" className="cms-btn cms-btn-primary text-xs">
                    Create Admin User
                  </button>
                  {createdUserKey && (
                    <p className="text-[11px] font-mono-code text-emerald-300">
                      New user recovery key: {createdUserKey}
                    </p>
                  )}
                </form>
              </div>
            </>
          ) : (
            <p className="text-xs text-[#9AA2AE]">
              Signed in with role <code className="font-mono-code text-[#F5F7FA]">{currentUser.role}</code>. Database
              backup &amp; user creation require <code className="font-mono-code">super_admin</code> privileges.
            </p>
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="cms-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base uppercase">Security &amp; Content Audit Logs</h3>
          <input
            className="cms-input w-64 text-xs"
            placeholder="Filter logs by action or email..."
            value={logSearch}
            onChange={(e) => setLogSearch(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto max-h-[340px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[#9AA2AE]">
                <th className="py-2 pr-4">Timestamp</th>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Target</th>
                <th className="py-2">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2 pr-4 tabular-nums text-[#9AA2AE] whitespace-nowrap">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="py-2 pr-4 text-[#F5F7FA]">{log.actor_email}</td>
                  <td className="py-2 pr-4 font-mono-code text-[#DC263B]">{log.action}</td>
                  <td className="py-2 pr-4 text-[#CBD2DC]">
                    {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                  </td>
                  <td className="py-2 font-mono-code text-[#9AA2AE]">{log.ip || 'local'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
