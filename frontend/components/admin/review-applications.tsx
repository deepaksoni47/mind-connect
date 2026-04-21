"use client";

import { useEffect, useState } from "react";
import { supportService } from "@/services/supportService";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Phone, 
  ChevronRight, 
  MessageCircle, 
  Calendar,
  Search,
  Filter,
  Loader2,
  AlertTriangle,
  Mail,
  Globe,
  Zap,
  BookOpen,
  MapPin,
  Shield,
  Activity,
  Star,
  AlertCircle
} from "lucide-react";

interface PeerApplication {
  _id: string;
  userId: {
    username: string;
    email: string;
  };
  fullName: string;
  email: string;
  phoneNumber: string;
  age?: number;
  gender?: string;
  country?: string;
  timezone?: string;

  // Intent
  motivation: string;
  supportExperience: string;
  listenerQualities: string;
  hopelessnessResponse: string;

  // Experience
  personalHistory?: string;
  therapyHistory?: string;
  volunteerExperience?: string;
  formalTraining?: string;
  languages: string[];

  // Availability
  availableDays: string[];
  availableTimeSlots: string[];
  preferredMode: "chat" | "voice" | "text" | "any";
  preferredTopics: string[];

  // Safety
  safetyAgreements: Record<string, boolean>;
  crisisQuizResponse: string;

  // Admin
  status: "pending" | "approved" | "rejected";
  riskScore: number;
  trustLevel: number;
  createdAt: string;
}

export function ReviewApplications() {
  const [applications, setApplications] = useState<PeerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<PeerApplication | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [riskScore, setRiskScore] = useState(0);
  const [trustLevel, setTrustLevel] = useState(0);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    if (selectedApp) {
      setReviewNotes(selectedApp.reviewedBy ? "" : ""); // Placeholder if already reviewed
      setRiskScore(selectedApp.riskScore || 0);
      setTrustLevel(selectedApp.trustLevel || 0);
    }
  }, [selectedApp]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("mc_session_token") || undefined;
      const response = await supportService.getApplications(token);
      setApplications(response.applications);
    } catch (err: any) {
      setError(err.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (status: "approved" | "rejected") => {
    if (!selectedApp) return;
    setReviewing(true);
    try {
      const token = localStorage.getItem("mc_session_token") || undefined;
      await supportService.reviewApplication(selectedApp._id, { 
        status, 
        reviewNotes,
        riskScore,
        trustLevel
      }, token);
      
      setApplications(prev => prev.map(app => 
        app._id === selectedApp._id ? { ...app, status, riskScore, trustLevel } : app
      ));
      setSelectedApp(null);
      setReviewNotes("");
      alert(`Application ${status} successfully.`);
    } catch (err: any) {
      alert(err.message || "Review failed");
    } finally {
      setReviewing(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Loader2 className="w-12 h-12 animate-spin text-primary" />
      <p className="text-muted-foreground animate-pulse">Loading vetting queue...</p>
    </div>
  );

  if (error) return (
    <div className="p-8 bg-destructive/10 border border-destructive/20 rounded-2xl flex flex-col items-center gap-4 text-center">
      <AlertTriangle className="text-destructive w-12 h-12" />
      <div>
        <h3 className="text-lg font-bold text-foreground">Cloud Sync Error</h3>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
      <button onClick={fetchApplications} className="px-6 py-2 bg-destructive text-destructive-foreground rounded-xl font-medium">
        Re-sync Queue
      </button>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-extrabold text-foreground tracking-tight flex items-center gap-3">
             Vetting Dashboard
             <span className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-bold">PRO</span>
          </h2>
          <p className="text-muted-foreground mt-2">Manage peer supporter recruitment and safety vetting.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Filter candidates..." 
              className="pl-10 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl outline-none focus:border-primary w-64 text-sm" 
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {applications.map((app) => (
          <div 
            key={app._id} 
            onClick={() => setSelectedApp(app)}
            className={`p-6 rounded-[32px] border transition-all cursor-pointer group hover:shadow-2xl hover:-translate-y-1 ${
              selectedApp?._id === app._id 
                ? 'bg-primary/5 border-primary shadow-xl ring-2 ring-primary/20' 
                : 'bg-card border-border hover:border-primary/40'
            }`}
          >
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary font-black text-2xl uppercase shadow-inner">
                {app.fullName.charAt(0)}
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  app.status === 'pending' ? 'bg-yellow-500/10 text-yellow-600' :
                  app.status === 'approved' ? 'bg-green-500/10 text-green-600' :
                  'bg-red-500/10 text-red-600'
                }`}>
                  {app.status}
                </span>
                {app.riskScore > 0 && (
                   <span className="flex items-center gap-1 text-[10px] font-bold text-destructive/80">
                     <AlertCircle size={10} /> Risk: {app.riskScore}/10
                   </span>
                )}
              </div>
            </div>
            
            <h3 className="text-xl font-bold text-foreground line-clamp-1 mb-1">{app.fullName}</h3>
            <p className="text-sm text-muted-foreground mb-6 font-medium">@{app.userId.username}</p>
            
            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-3 text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                <Globe size={14} className="text-primary/60" />
                <span className="font-medium">{app.country || "Global"} • {app.languages?.[0] || 'English'}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                <Calendar size={14} className="text-primary/60" />
                <span className="font-medium">{new Date(app.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-primary uppercase tracking-tighter group-hover:tracking-widest transition-all">Review Dossier</span>
              <div className="p-2 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                <ChevronRight size={18} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-background/60 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-card border border-border rounded-[48px] w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_64px_256px_-32px_rgba(0,0,0,0.3)] border-white/10">
            {/* Modal Header */}
            <div className="p-10 border-b border-border flex justify-between items-center bg-muted/20">
              <div className="flex gap-8 items-center">
                <div className="w-24 h-24 rounded-[32px] bg-primary text-primary-foreground flex items-center justify-center font-black text-5xl uppercase shadow-2xl shadow-primary/20 transition-transform hover:scale-105">
                  {selectedApp.fullName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-4xl font-black text-foreground tracking-tighter">{selectedApp.fullName}</h2>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-black uppercase tracking-widest">{selectedApp.status}</span>
                  </div>
                  <p className="text-lg text-muted-foreground font-medium">@{selectedApp.userId.username} • {selectedApp.age || '??'}y/o • {selectedApp.country || 'International'}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedApp(null)}
                className="p-4 hover:bg-muted rounded-full transition-all hover:rotate-90 text-muted-foreground hover:text-foreground"
              >
                <XCircle size={40} strokeWidth={1.5} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-10 lg:p-14 custom-scrollbar">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                
                {/* Left Column: Dossier */}
                <div className="lg:col-span-2 space-y-12">
                  
                  {/* Identity & Background Section */}
                  <section>
                    <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                       <User size={14} /> Background Dossier
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                       <div className="p-5 rounded-3xl bg-muted/30 border border-border">
                         <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Contact</p>
                         <p className="font-bold text-foreground truncate">{selectedApp.email}</p>
                         <p className="text-xs text-muted-foreground mt-1">{selectedApp.phoneNumber}</p>
                       </div>
                       <div className="p-5 rounded-3xl bg-muted/30 border border-border">
                         <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Languages</p>
                         <div className="flex flex-wrap gap-1 mt-1">
                            {selectedApp.languages.map(l => (
                              <span key={l} className="px-2 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-bold">{l}</span>
                            ))}
                         </div>
                       </div>
                    </div>
                  </section>

                  {/* Emotional Intelligence / Intent Section */}
                  <section>
                    <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                       <Zap size={14} /> Intent & Motivation Assessment
                    </h4>
                    <div className="space-y-6">
                      <div className="bg-muted/20 border border-border p-8 rounded-[32px] hover:bg-muted/30 transition-colors">
                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-4 tracking-widest">Why do they want to help?</p>
                        <p className="text-foreground leading-relaxed italic">"{selectedApp.motivation}"</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="p-6 rounded-3xl bg-primary/5 border border-primary/10">
                            <p className="text-[10px] font-black text-primary uppercase mb-2">Listener Qualities</p>
                            <p className="text-sm text-foreground line-clamp-4">{selectedApp.listenerQualities}</p>
                         </div>
                         <div className="p-6 rounded-3xl bg-destructive/5 border border-destructive/10">
                            <p className="text-[10px] font-black text-destructive uppercase mb-2">Crisis Scenario Response</p>
                            <p className="text-sm text-foreground line-clamp-4">{selectedApp.hopelessnessResponse}</p>
                         </div>
                      </div>
                    </div>
                  </section>

                  {/* Lived Experience */}
                  <section>
                     <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                       <BookOpen size={14} /> Lived Experience & Training
                    </h4>
                    <div className="space-y-4">
                       <div className="p-6 rounded-3xl bg-muted/30 border border-border">
                          <p className="text-xs font-bold text-muted-foreground mb-2 italic">Personal History:</p>
                          <p className="text-foreground text-sm leading-relaxed">{selectedApp.personalHistory || "No personal history shared."}</p>
                       </div>
                       <div className="p-6 rounded-3xl bg-muted/30 border border-border">
                          <p className="text-xs font-bold text-muted-foreground mb-2 italic">Formal Training:</p>
                          <p className="text-foreground text-sm leading-relaxed">{selectedApp.formalTraining || "No formal training listed."}</p>
                       </div>
                    </div>
                  </section>
                </div>

                {/* Right Column: Availability & Triage */}
                <div className="space-y-12">
                   {/* Availability Section */}
                   <section>
                      <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-6">Availability</h4>
                      <div className="p-8 rounded-[32px] bg-muted/30 border border-border space-y-8">
                         <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-3">Operating Days</p>
                            <div className="flex flex-wrap gap-2">
                               {selectedApp.availableDays.map(d => (
                                 <span key={d} className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center font-bold text-xs text-foreground">{d.charAt(0)}</span>
                               ))}
                            </div>
                         </div>
                         <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-3">Preferred Mode</p>
                            <div className="px-4 py-2 bg-primary/10 text-primary rounded-xl font-black text-xs uppercase text-center">{selectedApp.preferredMode}</div>
                         </div>
                         <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-3">Topic Expertise</p>
                            <div className="flex flex-wrap gap-2">
                               {selectedApp.preferredTopics.map(t => (
                                 <span key={t} className="px-3 py-1 bg-card border border-border rounded-lg text-[10px] font-bold text-muted-foreground">{t}</span>
                               ))}
                            </div>
                         </div>
                      </div>
                   </section>

                   {/* Safety section */}
                   <section>
                      <h4 className="text-[10px] font-black text-destructive uppercase tracking-[0.2em] mb-6">Safety Verification</h4>
                      <div className="p-8 rounded-[32px] bg-destructive/5 border border-destructive/10 space-y-4">
                         <div className="flex items-center justify-between text-xs font-bold text-destructive">
                            <span>Ethics Agreements</span>
                            <span>{Object.values(selectedApp.safetyAgreements).filter(v => v).length}/6</span>
                         </div>
                         <div className="w-full h-1 bg-destructive/20 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-destructive transition-all duration-1000" 
                              style={{ width: `${(Object.values(selectedApp.safetyAgreements).filter(v => v).length / 6) * 100}%` }}
                            />
                         </div>
                         <div className="pt-2">
                           <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Crisis Quiz Key</p>
                           <p className={`text-xs font-bold ${selectedApp.crisisQuizResponse === 'all_correct' || selectedApp.crisisQuizResponse === 'report' ? 'text-green-600' : 'text-orange-600'}`}>
                              Result: {selectedApp.crisisQuizResponse.toUpperCase()}
                           </p>
                         </div>
                      </div>
                   </section>
                </div>

              </div>
            </div>

            {/* Modal Footer: Action Bar */}
            <div className="p-10 border-t border-border bg-card">
              <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
                
                {/* Review Notes */}
                <div className="lg:col-span-6">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-3 block">Review Notes (Confidential)</label>
                  <textarea 
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Document clinical assessment and vetting rationale..."
                    className="w-full p-6 rounded-3xl bg-muted/30 border border-border outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all min-h-[120px] resize-none text-sm font-medium"
                  />
                </div>

                {/* Admin Scoring */}
                <div className="lg:col-span-3 space-y-6">
                   <div>
                      <div className="flex justify-between text-[10px] font-black uppercase mb-2">
                         <span>Risk Score</span>
                         <span className={riskScore > 5 ? 'text-destructive' : 'text-primary'}>{riskScore}/10</span>
                      </div>
                      <input 
                        type="range" min="0" max="10" value={riskScore}
                        onChange={(e) => setRiskScore(parseInt(e.target.value))}
                        className="w-full accent-primary" 
                      />
                   </div>
                   <div>
                      <div className="flex justify-between text-[10px] font-black uppercase mb-2">
                         <span>Trust Level</span>
                         <span className="text-primary">{trustLevel}/10</span>
                      </div>
                      <input 
                        type="range" min="0" max="10" value={trustLevel}
                        onChange={(e) => setTrustLevel(parseInt(e.target.value))}
                        className="w-full accent-primary" 
                      />
                   </div>
                </div>
                
                {/* Decision Actions */}
                <div className="lg:col-span-3 flex flex-col gap-3">
                  <button 
                    disabled={reviewing || selectedApp.status !== 'pending'}
                    onClick={() => handleReview("rejected")}
                    className="w-full py-4 rounded-2xl border-2 border-destructive text-destructive font-black uppercase tracking-widest text-xs hover:bg-destructive hover:text-white transition-all flex items-center justify-center gap-2 disabled:opacity-30 shadow-lg shadow-destructive/5"
                  >
                    <XCircle size={18} />
                    Reject
                  </button>
                  <button 
                    disabled={reviewing || selectedApp.status !== 'pending'}
                    onClick={() => handleReview("approved")}
                    className="w-full py-5 rounded-2xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 disabled:opacity-30"
                  >
                    <CheckCircle size={20} />
                    Grant Peer Access
                  </button>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
