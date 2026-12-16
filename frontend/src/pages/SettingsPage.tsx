import React, { useState } from 'react';
import { CheckCircle2, Cpu, Save, Server, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/client';
import { BackendHealthPill } from '../components/common/BackendHealthPill';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();

  const [displayName, setDisplayName] = useState(user?.name || 'Alex Mercer');
  const [clubName, setClubName] = useState(user?.club || 'FootballVision-AI Lab');
  const [yoloModel, setYoloModel] = useState('yolov8x-football-reid');
  const [device, setDevice] = useState('cuda:0');
  const [targetFps, setTargetFps] = useState(30);
  const [autoHomography, setAutoHomography] = useState(true);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-[#7dfaa8]/40 bg-[#7dfaa8]/15 px-4 py-3 text-xs font-semibold text-[#7dfaa8]">
          <CheckCircle2 className="h-4 w-4" />
          Preferences saved locally.
        </div>
      )}

      {/* Profile Settings */}
      <div className="fv-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 font-ui text-base font-bold text-white">
          <User className="h-4 w-4 text-[#7dfaa8]" />
          Profile &amp; Workspace
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-white/65 mb-1.5">
              Analyst Name
            </label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7dfaa8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/65 mb-1.5">
              Club / Organization
            </label>
            <input
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7dfaa8]"
            />
          </div>
        </div>
      </div>

      {/* Django Backend Connection */}
      <div className="fv-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-ui text-base font-bold text-white">
            <Server className="h-4 w-4 text-[#7dfaa8]" />
            Django REST API Connection
          </div>
          <BackendHealthPill />
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/75 flex flex-wrap items-center justify-between gap-2">
          <span>Configured API Base URL:</span>
          <code className="font-mono text-[#7dfaa8]">{API_BASE_URL}</code>
        </div>
      </div>

      {/* AI Model & Processing Preferences */}
      <div className="fv-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 font-ui text-base font-bold text-white">
          <Cpu className="h-4 w-4 text-[#7dfaa8]" />
          AI Model &amp; Inference Preferences
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-white/65 mb-1.5">
              Detection Backbone
            </label>
            <select
              value={yoloModel}
              onChange={(e) => setYoloModel(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#07111e] px-3 py-2.5 text-xs text-white outline-none focus:border-[#7dfaa8]"
            >
              <option value="yolov8x-football-reid">YOLOv8x + DeepSORT ReID</option>
              <option value="yolov8m-fast">YOLOv8m (Fast Inference)</option>
              <option value="rtdetr-pitch">RT-DETR Tactical</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/65 mb-1.5">
              Compute Target
            </label>
            <select
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#07111e] px-3 py-2.5 text-xs text-white outline-none focus:border-[#7dfaa8]"
            >
              <option value="cuda:0">NVIDIA GPU (CUDA:0)</option>
              <option value="cpu">CPU Fallback</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/65 mb-1.5">
              Sampling FPS
            </label>
            <input
              type="number"
              min={5}
              max={60}
              value={targetFps}
              onChange={(e) => setTargetFps(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2.5 text-xs text-white outline-none focus:border-[#7dfaa8]"
            />
          </div>
        </div>

        <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs cursor-pointer">
          <span className="text-white/80 font-medium">
            Automatic Pitch Keypoint Homography Calibration
          </span>
          <input
            type="checkbox"
            checked={autoHomography}
            onChange={(e) => setAutoHomography(e.target.checked)}
            className="h-4 w-4 accent-[#7dfaa8]"
          />
        </label>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#7dfaa8] px-6 py-2.5 text-xs font-bold text-[#04170f] transition hover:bg-[#9ff0e2]"
        >
          <Save className="h-4 w-4" />
          Save Preferences
        </button>
      </div>
    </form>
  );
};
