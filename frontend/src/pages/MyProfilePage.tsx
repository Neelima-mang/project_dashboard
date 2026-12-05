import React, { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Star,
  Plus,
  Edit2,
  X,
  FolderGit2,
  Calendar,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/api';
import { useCurrentUser } from '../components/ProtectedRoute';
import { AvailabilityBadge } from '../components/AvailabilityBadge';
import { ModalPortal } from '../components/ModalPortal';

interface SkillItem {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'AI / ML';
  level: 'Beginner' | 'Basic' | 'Intermediate' | 'Advanced' | 'Expert';
  years: number;
  stars?: number;
  pinned?: boolean;
}

interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

interface ProfileProject {
  id: number;
  name: string;
  status: string;
  progress: number;
  role: string;
  poc_name: string;
}

interface MyProfileData {
  id: number;
  username: string;
  name: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  job_title: string;
  department: string;
  initials: string;
  status: string;
  active_count: number;
  availability_override: string | null;
  leave_until: string | null;
  github_url: string;
  linkedin_url: string;
  certifications: CertificationItem[];
  skills: SkillItem[];
  want_to_learn: string[];
  projects: ProfileProject[];
}

const SKILL_CATEGORIES: Array<'All' | SkillItem['category']> = [
  'All',
  'Frontend',
  'Backend',
  'Database',
  'AI / ML',
];

const SKILL_LEVELS: SkillItem['level'][] = [
  'Beginner',
  'Basic',
  'Intermediate',
  'Advanced',
  'Expert',
];

const LEVEL_DOTS: Record<SkillItem['level'], number> = {
  Beginner: 1,
  Basic: 2,
  Intermediate: 3,
  Advanced: 4,
  Expert: 5,
};

export const MyProfilePage: React.FC = () => {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();

  const isAdminOrManager = Boolean(
    user?.is_admin || user?.is_manager || user?.role === 'ADMIN' || user?.role === 'MANAGER'
  );

  const [activeCategory, setActiveCategory] = useState<'All' | SkillItem['category']>('All');

  // Modals state
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
  const [isSkillOpen, setIsSkillOpen] = useState(false);
  const [isLearnOpen, setIsLearnOpen] = useState(false);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('');

  const [overrideStatus, setOverrideStatus] = useState<string>('NONE');
  const [leaveUntil, setLeaveUntil] = useState<string>('');

  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState<SkillItem['category']>('Frontend');
  const [skillLevel, setSkillLevel] = useState<SkillItem['level']>('Intermediate');
  const [skillYears, setSkillYears] = useState<string>('1');
  const [skillPinned, setSkillPinned] = useState(false);

  const [newLearnTopic, setNewLearnTopic] = useState('');

  const { data: profile, isLoading } = useQuery<MyProfileData>({
    queryKey: ['my-profile'],
    queryFn: () => api.getMyProfile(),
    enabled: !isAdminOrManager,
  });

  const updateProfileMutation = useMutation({
    mutationFn: (payload: any) => api.updateMyProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-profile'] });
      queryClient.invalidateQueries({ queryKey: ['auth-me'] });
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employees-workload'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Failed to update profile');
    },
  });

  const sortedAndFilteredSkills = useMemo(() => {
    const list = [...(profile?.skills || [])];
    list.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    if (activeCategory === 'All') return list;
    return list.filter(s => s.category === activeCategory);
  }, [profile?.skills, activeCategory]);

  if (isAdminOrManager) {
    return <Navigate to="/" replace />;
  }

  if (isLoading || !profile) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            <div className="lg:col-span-8 h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const openEditProfile = () => {
    setFirstName(profile.first_name || '');
    setMiddleName(profile.middle_name || '');
    setLastName(profile.last_name || '');
    setJobTitle(profile.job_title || '');
    setDepartment(profile.department || '');
    setIsEditProfileOpen(true);
  };

  const openAvailabilityModal = () => {
    setOverrideStatus(profile.availability_override || 'NONE');
    setLeaveUntil(profile.leave_until || '');
    setIsAvailabilityOpen(true);
  };

  const openAddSkillModal = () => {
    setEditingSkillId(null);
    setSkillName('');
    setSkillCategory('Frontend');
    setSkillLevel('Intermediate');
    setSkillYears('1');
    setSkillPinned(false);
    setIsSkillOpen(true);
  };

  const openEditSkillModal = (skill: SkillItem) => {
    setEditingSkillId(skill.id);
    setSkillName(skill.name);
    setSkillCategory(skill.category);
    setSkillLevel(skill.level);
    setSkillYears(String(skill.years ?? 1));
    setSkillPinned(Boolean(skill.pinned));
    setIsSkillOpen(true);
  };

  const handleSaveSkill = () => {
    if (!skillName.trim()) {
      toast.error('Skill name is required');
      return;
    }
    const yearsNum = Math.max(0, Number(skillYears) || 0);
    const current = [...(profile.skills || [])];

    const otherPinnedCount = current.filter(s => s.pinned && s.id !== editingSkillId).length;
    if (skillPinned && otherPinnedCount >= 3) {
      toast.error('You can star at most 3 top skills. Unstar one first.');
      return;
    }

    if (editingSkillId) {
      const updated = current.map(s =>
        s.id === editingSkillId
          ? {
              ...s,
              name: skillName.trim(),
              category: skillCategory,
              level: skillLevel,
              years: yearsNum,
              pinned: skillPinned,
            }
          : s
      );
      updateProfileMutation.mutate(
        { skills: updated },
        {
          onSuccess: () => {
            toast.success('Skill updated');
            setIsSkillOpen(false);
          },
        }
      );
    } else {
      const newItem: SkillItem = {
        id: `${Date.now()}`,
        name: skillName.trim(),
        category: skillCategory,
        level: skillLevel,
        years: yearsNum,
        pinned: skillPinned,
      };
      updateProfileMutation.mutate(
        { skills: [...current, newItem] },
        {
          onSuccess: () => {
            toast.success('Skill added');
            setIsSkillOpen(false);
          },
        }
      );
    }
  };

  const handleTogglePinSkill = (skillId: string) => {
    const current = profile.skills || [];
    const target = current.find(s => s.id === skillId);
    if (!target) return;

    const pinnedCount = current.filter(s => s.pinned).length;
    if (!target.pinned && pinnedCount >= 3) {
      toast.error('You can star at most 3 top skills. Unstar one first.');
      return;
    }

    const updated = current.map(s =>
      s.id === skillId ? { ...s, pinned: !s.pinned, stars: !s.pinned ? 1 : 0 } : s
    );
    updateProfileMutation.mutate({ skills: updated });
  };

  const handleDeleteSkill = (skillId: string) => {
    const updated = (profile.skills || []).filter(s => s.id !== skillId);
    updateProfileMutation.mutate(
      { skills: updated },
      {
        onSuccess: () => {
          toast.success('Skill removed');
          setIsSkillOpen(false);
        },
      }
    );
  };

  const handleAddLearnTopic = () => {
    const trimmed = newLearnTopic.trim();
    if (!trimmed) return;
    if ((profile.want_to_learn || []).includes(trimmed)) {
      toast.error('Topic already added');
      return;
    }
    updateProfileMutation.mutate(
      { want_to_learn: [...(profile.want_to_learn || []), trimmed] },
      {
        onSuccess: () => {
          toast.success('Topic added');
          setNewLearnTopic('');
          setIsLearnOpen(false);
        },
      }
    );
  };

  const handleRemoveLearnTopic = (topic: string) => {
    updateProfileMutation.mutate({
      want_to_learn: (profile.want_to_learn || []).filter(t => t !== topic),
    });
  };

  const activeProjects = (profile.projects || []).filter(
    p => p.status === 'In Progress' || p.status === 'Planning'
  );

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">My Profile</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Keep your skills, availability and account details up to date
        </p>
      </div>

      {/* Top Profile Banner Card */}
      <div className="bg-white dark:bg-[#0F1B30] rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#1565C0] text-white text-xl font-black flex items-center justify-center shrink-0 ring-2 ring-amber-400/80 ring-offset-2 ring-offset-white dark:ring-offset-[#0F1B30] shadow-sm">
            {profile.initials}
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
              {profile.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {profile.job_title} · {profile.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <AvailabilityBadge
                status={profile.status}
                activeCount={profile.active_count}
                leaveUntil={profile.leave_until}
              />
              {profile.department && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {profile.department}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openAvailabilityModal}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Set availability
          </button>
          <button
            type="button"
            onClick={openEditProfile}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#1565C0] hover:bg-blue-700 shadow-xs transition cursor-pointer"
          >
            Edit profile
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: My Projects */}
        <div className="lg:col-span-4 space-y-5">
          {/* My Projects Card */}
          <div className="bg-white dark:bg-[#0F1B30] rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[#1565C0]" />
                <span>My projects</span>
              </h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {activeProjects.length} active
              </span>
            </div>

            {(profile.projects || []).length === 0 ? (
              <p className="text-xs text-slate-400 italic">No projects assigned yet.</p>
            ) : (
              <div className="space-y-4">
                {profile.projects.map(p => (
                  <div key={p.id} className="space-y-1.5 pb-3 border-b last:border-b-0 last:pb-0 border-slate-100 dark:border-[#1E2D4A]">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {p.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#1565C0] dark:text-sky-400 font-semibold">
                        {p.status}
                      </span>
                      <span>Role: {p.role}</span>
                      {p.poc_name && <span>POC: {p.poc_name}</span>}
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1565C0] rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.max(0, p.progress || 0))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Skills + Want to learn */}
        <div className="lg:col-span-8 space-y-5">
          {/* Skills Card */}
          <div className="bg-white dark:bg-[#0F1B30] rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Skills</h3>
              <button
                type="button"
                onClick={openAddSkillModal}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-[#1565C0] hover:bg-blue-700 shadow-xs transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add skill</span>
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {SKILL_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-[#0B1F5C] text-white border-[#0B1F5C]'
                      : 'bg-white dark:bg-[#15223C] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#253554] hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Skills List */}
            {sortedAndFilteredSkills.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No skills in this category yet. Click <strong>+ Add skill</strong> to add one.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-[#1E2D4A]">
                {sortedAndFilteredSkills.map(skill => {
                  const filledDots = LEVEL_DOTS[skill.level] || 3;
                  return (
                    <div
                      key={skill.id}
                      className="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-[140px]">
                        <button
                          type="button"
                          onClick={() => handleTogglePinSkill(skill.id)}
                          className="cursor-pointer transition hover:scale-110"
                          title={skill.pinned ? 'Unstar skill' : 'Star top skill (max 3)'}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              skill.pinned
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            {skill.name}
                          </div>
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/40 text-[#1565C0] dark:text-sky-400">
                            {skill.category}
                          </span>
                        </div>
                      </div>

                      {/* 5-dot level indicator */}
                      <div className="flex flex-col items-start sm:items-center min-w-[90px]">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map(dot => (
                            <span
                              key={dot}
                              className={`w-2 h-2 rounded-full ${
                                dot <= filledDots
                                  ? 'bg-[#1565C0]'
                                  : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                          {skill.level}
                        </span>
                      </div>

                      {/* Years */}
                      <div className="text-xs text-slate-500 dark:text-slate-400 min-w-[45px]">
                        {skill.years} {skill.years === 1 ? 'yr' : 'yrs'}
                      </div>

                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => openEditSkillModal(skill)}
                        className="text-xs font-semibold text-slate-500 hover:text-[#1565C0] dark:text-slate-400 dark:hover:text-sky-400 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-[#1E2D4A]">
              You can star (★) up to 3 top skills. Starred skills show first on your Team Directory card. Skill levels: Beginner, Basic, Intermediate, Advanced, Expert.
            </p>
          </div>

          {/* Want to learn Card */}
          <div className="bg-white dark:bg-[#0F1B30] rounded-2xl border border-slate-200 dark:border-[#1E2D4A] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Want to learn</h3>
              <button
                type="button"
                onClick={() => setIsLearnOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {(profile.want_to_learn || []).length === 0 ? (
              <p className="text-xs text-slate-400 italic">No learning topics added yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.want_to_learn.map(topic => (
                  <span
                    key={topic}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50"
                  >
                    <span>{topic}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLearnTopic(topic)}
                      className="text-amber-600 hover:text-amber-900 dark:hover:text-amber-100 cursor-pointer"
                      title="Remove"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditProfileOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9990] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#0F1B30] w-full max-w-lg rounded-2xl border border-slate-200 dark:border-[#1E2D4A] shadow-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-[#1565C0]" />
                  <span>Edit Profile</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Middle Name</label>
                  <input
                    type="text"
                    value={middleName}
                    onChange={e => setMiddleName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={e => setJobTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1E2D4A]">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updateProfileMutation.isPending}
                  onClick={() =>
                    updateProfileMutation.mutate(
                      {
                        first_name: firstName,
                        middle_name: middleName,
                        last_name: lastName,
                        job_title: jobTitle,
                        department,
                      },
                      {
                        onSuccess: () => {
                          toast.success('Profile updated');
                          setIsEditProfileOpen(false);
                        },
                      }
                    )
                  }
                  className="px-4 py-2 bg-[#1565C0] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* Set Availability Modal */}
      {isAvailabilityOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9990] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#0F1B30] w-full max-w-sm rounded-2xl border border-slate-200 dark:border-[#1E2D4A] shadow-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#1565C0]" />
                <span>Set Availability</span>
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Availability Status</label>
                  <select
                    value={overrideStatus}
                    onChange={e => setOverrideStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                  >
                    <option value="NONE">Active / Available (Automatic)</option>
                    <option value="ON_LEAVE">Not Available (On Leave)</option>
                    <option value="AWAY">Not Available (Away)</option>
                  </select>
                </div>
                {overrideStatus !== 'NONE' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Not Available Until (optional)</label>
                      <input
                        type="date"
                        value={leaveUntil}
                        onChange={e => setLeaveUntil(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg px-2.5 py-2">
                      While marked Not Available, your name will not appear in the team selection list when creating new projects.
                    </p>
                  </>
                )}
              </div>
              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1E2D4A]">
                <button
                  type="button"
                  onClick={() => setIsAvailabilityOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updateProfileMutation.isPending}
                  onClick={() =>
                    updateProfileMutation.mutate(
                      {
                        availability_override: overrideStatus === 'NONE' ? null : overrideStatus,
                        leave_until: overrideStatus === 'NONE' ? null : leaveUntil || null,
                      },
                      {
                        onSuccess: () => {
                          toast.success('Availability updated');
                          setIsAvailabilityOpen(false);
                        },
                      }
                    )
                  }
                  className="px-4 py-2 bg-[#1565C0] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* Add / Edit Skill Modal */}
      {isSkillOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9990] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#0F1B30] w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#1E2D4A] shadow-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {editingSkillId ? 'Edit Skill' : 'Add Skill'}
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Skill Name *</label>
                  <input
                    type="text"
                    value={skillName}
                    onChange={e => setSkillName(e.target.value)}
                    placeholder="e.g. React, Python, PostgreSQL"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                    <select
                      value={skillCategory}
                      onChange={e => setSkillCategory(e.target.value as SkillItem['category'])}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                    >
                      {SKILL_CATEGORIES.filter(c => c !== 'All').map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Level</label>
                    <select
                      value={skillLevel}
                      onChange={e => setSkillLevel(e.target.value as SkillItem['level'])}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                    >
                      {SKILL_LEVELS.map(lvl => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Years</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={skillYears}
                      onChange={e => setSkillYears(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 mt-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skillPinned}
                      onChange={e => setSkillPinned(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>Pin skill (★)</span>
                  </label>
                </div>
              </div>
              <div className="pt-3 flex items-center justify-between border-t border-slate-100 dark:border-[#1E2D4A]">
                {editingSkillId ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(editingSkillId)}
                    className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl cursor-pointer"
                  >
                    Delete
                  </button>
                ) : (
                  <div />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSkillOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={updateProfileMutation.isPending}
                    onClick={handleSaveSkill}
                    className="px-4 py-2 bg-[#1565C0] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    Save Skill
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* Add Want-to-Learn Topic Modal */}
      {isLearnOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9990] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#0F1B30] w-full max-w-sm rounded-2xl border border-slate-200 dark:border-[#1E2D4A] shadow-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Add Learning Topic</h2>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">Topic *</label>
                <input
                  type="text"
                  value={newLearnTopic}
                  onChange={e => setNewLearnTopic(e.target.value)}
                  placeholder="e.g. Docker, Kubernetes"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#15223C] border border-slate-200 dark:border-[#253554] rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-[#1E2D4A]">
                <button
                  type="button"
                  onClick={() => setIsLearnOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updateProfileMutation.isPending}
                  onClick={handleAddLearnTopic}
                  className="px-4 py-2 bg-[#1565C0] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Add Topic
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};
