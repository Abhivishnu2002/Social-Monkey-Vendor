"use client";

import React, { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

interface Server {
  id: string;
  name: string;
  phone: string;
  email: string;
  color: string; // Hex color code for avatar background
}

type ServerSubView = "list" | "add-form" | "edit-form";

export default function ServersPage() {
  const [servers, setServers] = useState<Server[]>([]);
  const [view, setView] = useState<ServerSubView>("list");
  const [editingServer, setEditingServer] = useState<Server | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // Form Fields State
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Toggle eye icons for password
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchServers = async () => {
      setIsFetching(true);
      try {
        const data = await apiFetch<Array<{ id: number; full_name: string; phone_number: string; email: string; role: string }>>("/server/");
        const colors = ["#C8382B", "#B5922F", "#1BBF77", "#2441C2", "#7B3AC3"];
        setServers(data.map((s, i) => ({
          id: String(s.id),
          name: s.full_name,
          phone: s.phone_number,
          email: s.email,
          color: colors[i % colors.length],
        })));
      } catch {
        // empty
      } finally {
        setIsFetching(false);
      }
    };
    fetchServers();
  }, []);

  const handleDeleteServer = async (id: string) => {
    if (!confirm("Delete this server account?")) return;
    try {
      await apiFetch(`/server/${id}/`, { method: "DELETE" });
      setServers(servers.filter((s) => s.id !== id));
      showToast("Server deleted.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const handleAddNewServerClick = () => {
    setEditingServer(null);
    setNewName("");
    setNewPhone("");
    setNewEmail("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError("");
    setView("add-form");
  };

  const handleEditServerClick = (server: Server) => {
    setEditingServer(server);
    setNewName(server.name);
    setNewPhone(server.phone);
    setNewEmail(server.email);
    setNewPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormError("");
    setView("edit-form");
  };

  const handleConfirmAddServer = async (e: React.MouseEvent) => {
    e.preventDefault();
    setFormError("");
    if (!newName || !newPhone || !newEmail || !newPassword) {
      setFormError("Please fill in all fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match!");
      return;
    }
    setIsLoading(true);
    try {
      await apiFetch<Record<string, unknown>>("/server/", {
        method: "POST",
        body: JSON.stringify({
          full_name: newName,
          phone_number: newPhone,
          email: newEmail,
          password: newPassword,
          re_enter_password: confirmPassword,
        }),
      });
      // Refetch
      const data = await apiFetch<Array<{ id: number; full_name: string; phone_number: string; email: string; role: string }>>("/server/");
      const colors = ["#C8382B", "#B5922F", "#1BBF77", "#2441C2", "#7B3AC3"];
      setServers(data.map((s, i) => ({ id: String(s.id), name: s.full_name, phone: s.phone_number, email: s.email, color: colors[i % colors.length] })));
      showToast("Server account created!");
      setView("list");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create server");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmEditServer = async (e: React.MouseEvent) => {
    e.preventDefault();
    setFormError("");
    if (!newName || !newPhone || !newEmail) {
      setFormError("Please fill in Name, Phone, and Email.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setFormError("Passwords do not match!");
      return;
    }
    setIsLoading(true);
    try {
      const payload: Record<string, string> = {
        full_name: newName,
        phone_number: newPhone,
        email: newEmail,
      };
      if (newPassword) {
        payload.password = newPassword;
        payload.re_enter_password = confirmPassword;
      }
      await apiFetch(`/server/${editingServer!.id}/`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      // Refetch
      const data = await apiFetch<Array<{ id: number; full_name: string; phone_number: string; email: string; role: string }>>("/server/");
      const colors = ["#C8382B", "#B5922F", "#1BBF77", "#2441C2", "#7B3AC3"];
      setServers(data.map((s, i) => ({ id: String(s.id), name: s.full_name, phone: s.phone_number, email: s.email, color: colors[i % colors.length] })));
      showToast("Server account updated!");
      setView("list");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to update server");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDoneClick = () => {
    setView("list");
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6 font-outfit">

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-emerald-500 text-white rounded-2xl shadow-xl text-sm font-semibold animate-fade-in">
          {toast}
        </div>
      )}

      {/* Restaurant ID Card */}
      <div className="flex justify-start shrink-0">
        <div className="bg-white rounded-2xl shadow-xs border border-zinc-100 px-6 py-3.5 select-none">
          <p className="text-zinc-500 font-medium text-sm">
            Total Servers:{" "}
            <span className="font-bold text-zinc-950">
              {isFetching ? "Loading..." : servers.length}
            </span>
          </p>
        </div>
      </div>

      {/* Main Card Content */}
      <div className="bg-white rounded-[2rem] shadow-xl border border-zinc-100/50 p-6 sm:p-10 md:p-12 relative flex-1 flex flex-col justify-between">
        
        {/* -------------------- 1. SERVER LIST VIEW -------------------- */}
        {view === "list" && (
          <div className="space-y-6 animate-fade-in">
            {/* Desktop Table view */}
            <div className="hidden md:block overflow-x-auto select-none">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 text-[#091540] text-xs font-bold uppercase tracking-wider">
                    <th className="pb-4">Server name</th>
                    <th className="pb-4">Phone Number</th>
                    <th className="pb-4">Email ID</th>
                    <th className="pb-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100/80">
                  {servers.map((server) => {
                    const initial = server.name.charAt(0).toUpperCase();

                    return (
                      <tr key={server.id} className="text-zinc-900 text-sm font-semibold hover:bg-zinc-50/50 transition">
                        <td className="py-4 flex items-center space-x-3">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                            style={{ backgroundColor: server.color }}
                          >
                            {initial}
                          </div>
                          <span className="whitespace-pre-line">{server.name}</span>
                        </td>
                        <td className="py-4">{server.phone}</td>
                        <td className="py-4 text-zinc-500 font-medium">{server.email}</td>
                        <td className="py-4 text-right space-x-2">
                          <button
                            onClick={() => handleEditServerClick(server)}
                            className="inline-flex items-center space-x-1.5 px-3 py-2 border border-[#3c1a4c] hover:bg-[#3c1a4c]/5 text-[#3c1a4c] font-semibold text-xs rounded-lg transition cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                            </svg>
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteServer(server.id)}
                            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-[#EE6D5F] hover:bg-[#DF5D4F] text-white font-medium text-xs rounded-lg transition cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {servers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-zinc-400 font-medium">
                        No servers registered. Click "Add new Server" below to start.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile List view */}
            <div className="block md:hidden space-y-4 select-none">
              <div className="flex justify-between text-[#091540] text-xs font-bold border-b border-zinc-100 pb-2">
                <span>Server name</span>
                <span>Phone Number</span>
              </div>
              <div className="divide-y divide-zinc-100">
                {servers.map((server) => {
                  const initial = server.name.charAt(0).toUpperCase();

                  return (
                    <div key={server.id} className="py-4 flex items-center justify-between hover:bg-zinc-50/50 transition">
                      <div className="flex items-center space-x-3.5">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                          style={{ backgroundColor: server.color }}
                        >
                          {initial}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-zinc-900 text-sm font-semibold">{server.name}</span>
                          <span className="text-zinc-400 text-xs">{server.email}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-zinc-900 text-sm font-semibold">{server.phone}</span>
                        <button onClick={() => handleEditServerClick(server)} className="text-brand-purple text-xs font-bold border border-brand-purple/20 px-2.5 py-1.5 rounded-lg">Edit</button>
                      </div>
                    </div>
                  );
                })}
                {servers.length === 0 && (
                  <div className="py-8 text-center text-zinc-400 font-medium">
                    No servers registered.
                  </div>
                )}
              </div>
            </div>

            {/* Add New Server Button Link */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleAddNewServerClick}
                className="flex items-center space-x-2 px-5 py-3 border border-[#3c1a4c] hover:bg-[#3c1a4c]/5 text-[#3c1a4c] font-semibold rounded-xl text-sm transition duration-200 cursor-pointer font-outfit"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                <span>Add new Server</span>
              </button>
            </div>
          </div>
        )}

        {/* -------------------- 2. ADD NEW SERVER FORM VIEW -------------------- */}
        {view === "add-form" && (
          <div className="max-w-xl w-full space-y-6 animate-fade-in select-none">
            
            {/* Server's Full Name */}
            <div className="space-y-2">
              <label htmlFor="serverFullName" className="block text-sm font-semibold text-zinc-700">
                Server's Full Name
              </label>
              <input
                id="serverFullName"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nagesh Sundharam"
                className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label htmlFor="serverPhone" className="block text-sm font-semibold text-zinc-700">
                Phone Number
              </label>
              <input
                id="serverPhone"
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="65456 54546"
                className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="serverEmail" className="block text-sm font-semibold text-zinc-700">
                Email
              </label>
              <input
                id="serverEmail"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="razalali@gmail.com"
                className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
              />
            </div>

            {/* Enter Password */}
            <div className="space-y-2">
              <label htmlFor="serverPass" className="block text-sm font-semibold text-zinc-700">
                Enter Password
              </label>
              <div className="relative">
                <input
                  id="serverPass"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="......................"
                  className="w-full px-5 py-3.5 pr-12 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 focus:outline-hidden"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Re-enter Password */}
            <div className="space-y-2">
              <label htmlFor="serverConfirmPass" className="block text-sm font-semibold text-zinc-700">
                Re-enter Password
              </label>
              <div className="relative">
                <input
                  id="serverConfirmPass"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="......................"
                  className="w-full px-5 py-3.5 pr-12 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 focus:outline-hidden"
                >
                  {showConfirmPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="pt-2 space-y-3">
                {formError && (
                  <p className="text-sm text-red-500">{formError}</p>
                )}
                <div className="flex space-x-3 justify-end">
                  <button
                    type="button"
                    onClick={handleDoneClick}
                    className="px-6 py-2.5 border border-zinc-200 text-zinc-700 font-semibold text-xs rounded-xl hover:bg-zinc-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmAddServer}
                    disabled={isLoading}
                    className="px-6 py-2.5 bg-[#5D3E6E] hover:bg-[#4C2D5C] text-white font-semibold text-xs rounded-xl transition cursor-pointer shadow-sm disabled:opacity-70"
                  >
                    {isLoading ? "Creating..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* -------------------- 3. EDIT SERVER FORM VIEW -------------------- */}
        {view === "edit-form" && (
          <div className="max-w-xl w-full space-y-6 animate-fade-in select-none">
            
            {/* Server's Full Name */}
            <div className="space-y-2">
              <label htmlFor="editServerFullName" className="block text-sm font-semibold text-zinc-700">
                Server's Full Name
              </label>
              <input
                id="editServerFullName"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nagesh Sundharam"
                className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label htmlFor="editServerPhone" className="block text-sm font-semibold text-zinc-700">
                Phone Number
              </label>
              <input
                id="editServerPhone"
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="65456 54546"
                className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label htmlFor="editServerEmail" className="block text-sm font-semibold text-zinc-700">
                Email
              </label>
              <input
                id="editServerEmail"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="razalali@gmail.com"
                className="w-full px-5 py-3.5 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
              />
            </div>

            {/* Enter Password (Optional for edit) */}
            <div className="space-y-2">
              <label htmlFor="editServerPass" className="block text-sm font-semibold text-zinc-700">
                Change Password (Leave blank to keep current)
              </label>
              <div className="relative">
                <input
                  id="editServerPass"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  className="w-full px-5 py-3.5 pr-12 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:border-brand-purple focus:ring-3 focus:ring-brand-purple/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 focus:outline-hidden"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Re-enter Password */}
            <div className="space-y-2">
              <label htmlFor="editServerConfirmPass" className="block text-sm font-semibold text-zinc-700">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="editServerConfirmPass"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full px-5 py-3.5 pr-12 text-sm text-zinc-900 placeholder-zinc-400 bg-white border border-zinc-200 rounded-xl focus:outline-hidden focus:ring-3 focus:ring-brand-purple/10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 focus:outline-hidden"
                >
                  {showConfirmPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="pt-2 space-y-3">
                {formError && (
                  <p className="text-sm text-red-500">{formError}</p>
                )}
                <div className="flex space-x-3 justify-end">
                  <button
                    type="button"
                    onClick={handleDoneClick}
                    className="px-6 py-2.5 border border-zinc-200 text-zinc-700 font-semibold text-xs rounded-xl hover:bg-zinc-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmEditServer}
                    disabled={isLoading}
                    className="px-6 py-2.5 bg-[#5D3E6E] hover:bg-[#4C2D5C] text-white font-semibold text-xs rounded-xl transition cursor-pointer shadow-sm disabled:opacity-70"
                  >
                    {isLoading ? "Saving..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Bottom Done Submit button */}
        <div className={`pt-8 md:pt-12 flex justify-end ${view === "list" ? "block md:hidden" : "block"}`}>
          <button
            onClick={handleDoneClick}
            className="w-full sm:w-auto px-12 py-3.5 bg-[#1E0C26] hover:bg-[#2D1439] text-white font-bold text-sm rounded-xl active:scale-98 transition shadow-md cursor-pointer font-outfit"
          >
            Done
          </button>
        </div>

      </div>

    </div>
  );
}
