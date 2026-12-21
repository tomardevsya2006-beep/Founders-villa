import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export const day = (ago = 0) => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toLocaleDateString('en-CA'); };
export type Prefs = { deep: [string,string]; workout: [string,string]; family: [string,string]; goal: string };
export type Member = { id: number; name: string; role: string };
export type Exercise = { id: number; name: string; sets: number; reps: number; kg: number };
export type Msg = { id: number; p: 'P0'|'P1'|'Noise'; from: string; text: string; at: number };
export type Task = { id: number; title: string; due: string; impact: number; mins: number; who: string; status: 'Assigned'|'In Progress'|'Done' };
const soon = (h: number) => new Date(Date.now() + h*36e5).toISOString();
type State = { inbox: Msg[]; company: { name: string; size: string; industry: string }; team: Member[];
  water: Record<string,number>; waterTarget: number; gym: Record<string,Exercise[]>; split: string; prefs: Prefs; onboarded: boolean; tasks: Task[]; shield: boolean; archived: number[];
  steps: Record<string,number>; target: number; workouts: string[]; energy: string; set: (p: Partial<State>) => void };
export const useStore = create<State>()(persist((set) => ({
  inbox: [{ id:1, p:'P0', from:'Investor', text:'Can we get the metrics by 5 PM?', at:Date.now()-6e5 }, { id:2, p:'P1', from:'Arjun', text:'PR ready for review', at:Date.now()-18e5 }, { id:3, p:'Noise', from:'Newsletter', text:'10 growth hacks', at:Date.now()-36e5 }],
  company: { name:'', size:'2–10', industry:'' }, team: [], water: {}, waterTarget: 3000, gym: {}, split: 'Push',
  prefs: { deep:['09:00','13:00'], workout:['18:30','19:30'], family:['20:00','22:30'], goal:'Ship the MVP demo' },
  onboarded: false, shield: true, archived: [], steps: {}, target: 8000,
  workouts: [], energy: 'Steady',
  tasks: [],
  set,
}), { name: 'founders-villa-v4' }));