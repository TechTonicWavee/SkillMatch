import { create } from "zustand";
import type { Resume, Analysis } from "@/types/api";

interface ResumeState {
  resumes: Resume[];
  activeResume: Resume | null;
  activeAnalysis: Analysis | null;
  setResumes: (resumes: Resume[]) => void;
  setActiveResume: (resume: Resume) => void;
  setActiveAnalysis: (analysis: Analysis) => void;
  addResume: (resume: Resume) => void;
}

export const useResumeStore = create<ResumeState>((set) => ({
  resumes: [],
  activeResume: null,
  activeAnalysis: null,
  setResumes: (resumes) => set({ resumes }),
  setActiveResume: (activeResume) => set({ activeResume }),
  setActiveAnalysis: (activeAnalysis) => set({ activeAnalysis }),
  addResume: (resume) => set((s) => ({ resumes: [resume, ...s.resumes] })),
}));
