"use client";

import { 
  Shield, 
  ArrowLeft, 
  Heart, 
  Users, 
  MessageSquare, 
  ChevronRight, 
  Loader2, 
  CheckCircle2, 
  Globe, 
  Clock, 
  MapPin, 
  User, 
  Mail, 
  Phone,
  Calendar,
  Zap,
  BookOpen,
  Check
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supportService } from "@/services/supportService";

type FormStep = "intro" | "identity" | "intent" | "background" | "availability" | "safety" | "quiz" | "success";

interface FormData {
  // Identity
  fullName: string;
  email: string;
  phoneNumber: string;
  age: number | "";
  gender: string;
  country: string;
  timezone: string;

  // Intent
  motivation: string;
  supportExperience: string;
  listenerQualities: string;
  hopelessnessResponse: string;

  // Experience
  personalHistory: string;
  therapyHistory: string;
  volunteerExperience: string;
  formalTraining: string;
  languages: string[];

  // Availability
  availableDays: string[];
  availableTimeSlots: string[];
  preferredMode: "chat" | "voice" | "text" | "any";
  preferredTopics: string[];

  // Safety
  safetyAgreements: Record<string, boolean>;
  crisisQuizResponse: string;
}

const INITIAL_DATA: FormData = {
  fullName: "",
  email: "",
  phoneNumber: "",
  age: "",
  gender: "",
  country: "",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  motivation: "",
  supportExperience: "",
  listenerQualities: "",
  hopelessnessResponse: "",
  personalHistory: "",
  therapyHistory: "",
  volunteerExperience: "",
  formalTraining: "",
  languages: [],
  availableDays: [],
  availableTimeSlots: [],
  preferredMode: "any",
  preferredTopics: [],
  safetyAgreements: {
    nonProfessional: false,
    noMedicalAdvice: false,
    noPersonalContact: false,
    followRules: false,
    moderationAgreement: false,
    removalAgreement: false,
  },
  crisisQuizResponse: "",
};

export default function PeerApplyPage() {
  const router = useRouter();
  const [step, setStep] = useState<FormStep>("intro");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(INITIAL_DATA);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleArrayItem = (key: keyof FormData, item: string) => {
    setFormData(prev => {
      const current = prev[key] as string[];
      if (current.includes(item)) {
        return { ...prev, [key]: current.filter(i => i !== item) };
      }
      return { ...prev, [key]: [...current, item] };
    });
  };

  const handleSafetyChange = (key: string) => {
    setFormData(prev => ({
      ...prev,
      safetyAgreements: {
        ...prev.safetyAgreements,
        [key]: !prev.safetyAgreements[key]
      }
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("mc_session_token") || undefined;
      // Convert age to number if it exists
      const submissionData = {
        ...formData,
        age: formData.age === "" ? undefined : Number(formData.age)
      };
      await supportService.submitApplication(submissionData, token);
      setStep("success");
    } catch (err: any) {
      setError(err.message || "Submission failed. Please check your answers and try again.");
      if (err.message?.toLowerCase().includes("quiz")) {
        setStep("quiz");
      }
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case "intro":
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-8">
              <Heart size={32} className="text-primary" />
            </div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Support Others. Grow Together.</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              MindConnect peers aren't just volunteers; they are the heart of our emotional support ecosystem. 
              Our vetting process is thorough to ensure the safety of our seekers and the quality of our community.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6">
              <div className="flex gap-4 p-4 rounded-2xl bg-muted/30 border border-border">
                <Users className="text-primary shrink-0" />
                <div>
                  <h3 className="font-bold text-foreground">Inclusive Community</h3>
                  <p className="text-sm text-muted-foreground">Join a diverse group of supporters from around the world.</p>
                </div>
              </div>
              <div className="flex gap-4 p-4 rounded-2xl bg-muted/30 border border-border">
                <Shield className="text-primary shrink-0" />
                <div>
                  <h3 className="font-bold text-foreground">Safe Workspace</h3>
                  <p className="text-sm text-muted-foreground">Professional supervision and clear ethical boundaries.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep("identity")}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-xl hover:shadow-primary/20 transition-all text-lg flex items-center justify-center gap-2 group"
            >
              Begin Application 
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        );

      case "identity":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <User className="text-primary" size={24} />
              <h2 className="text-2xl font-bold text-foreground">Step 1: Basic Identity</h2>
            </div>
            <p className="text-muted-foreground text-sm">Help us build trust through verified identity. This info is NOT public.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Full Legal Name</label>
                <input 
                  type="text" name="fullName" value={formData.fullName} onChange={handleInputChange}
                  placeholder="John Doe" 
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Email Address</label>
                <input 
                  type="email" name="email" value={formData.email} onChange={handleInputChange}
                  placeholder="john@example.com"
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Phone Number</label>
                <input 
                  type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange}
                  placeholder="+1 234 567 890"
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Age</label>
                <input 
                  type="number" name="age" value={formData.age} onChange={handleInputChange}
                  placeholder="25"
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Gender (Optional)</label>
                <select 
                  name="gender" value={formData.gender} onChange={handleInputChange}
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none appearance-none"
                >
                  <option value="">Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non-binary">Non-binary</option>
                  <option value="other">Other</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="pt-4">
              <button
                disabled={!formData.fullName || !formData.email || !formData.phoneNumber}
                onClick={() => setStep("intent")}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50"
              >
                Continue to Motivation
              </button>
            </div>
          </div>
        );

      case "intent":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="text-primary" size={24} />
              <h2 className="text-2xl font-bold text-foreground">Step 2: Motivation & Intent</h2>
            </div>
            <p className="text-muted-foreground text-sm">We're looking for empathy, maturity, and a serious commitment to helping others.</p>
            
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Why do you want to become a peer supporter?</label>
                <textarea 
                  name="motivation" value={formData.motivation} onChange={handleInputChange}
                  placeholder="Share your journey and why you care about this cause..."
                  rows={4}
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                />
                <p className="text-[10px] text-muted-foreground mt-1">{formData.motivation.length}/3000 characters</p>
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Have you supported someone emotionally before?</label>
                <textarea 
                  name="supportExperience" value={formData.supportExperience} onChange={handleInputChange}
                  placeholder="Describe a situation where you were there for someone..."
                  rows={3}
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">What defines a good listener for you?</label>
                <textarea 
                  name="listenerQualities" value={formData.listenerQualities} onChange={handleInputChange}
                  placeholder="Your philosophy on active listening..."
                  rows={3}
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                />
              </div>
            </div>

            <button
              disabled={formData.motivation.length < 50 || formData.supportExperience.length < 20}
              onClick={() => setStep("background")}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg transition-all disabled:opacity-50"
            >
              Continue to Experience
            </button>
          </div>
        );

      case "background":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <BookOpen className="text-primary" size={24} />
              <h2 className="text-2xl font-bold text-foreground">Step 3: Experience & Background</h2>
            </div>
            <p className="text-muted-foreground text-sm">This helps us match you with seekers facing similar situations. (Optional but helpful)</p>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Languages you speak fluently</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {["English", "Spanish", "Hindi", "French", "German", "Chinese", "Arabic"].map(lang => (
                    <button
                      key={lang} onClick={() => toggleArrayItem("languages", lang)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        formData.languages.includes(lang) ? 'bg-primary border-primary text-primary-foreground' : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Have you faced stress, burnout, or anxiety before?</label>
                <textarea 
                  name="personalHistory" value={formData.personalHistory} onChange={handleInputChange}
                  placeholder="Share what you're comfortable with..."
                  rows={2}
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Any mental health training or workshops?</label>
                <textarea 
                  name="formalTraining" value={formData.formalTraining} onChange={handleInputChange}
                  placeholder="Certificates, workshops, or academic background..."
                  rows={2}
                  className="w-full p-4 rounded-xl bg-muted/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                />
              </div>
            </div>

            <button
              onClick={() => setStep("availability")}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg transition-all"
            >
              Continue to Availability
            </button>
          </div>
        );

      case "availability":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="text-primary" size={24} />
              <h2 className="text-2xl font-bold text-foreground">Step 4: Availability</h2>
            </div>
            <p className="text-muted-foreground text-sm">When are you typically free to help others?</p>

            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 block">Available Days</label>
                <div className="flex flex-wrap gap-2">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                    <button
                      key={day} onClick={() => toggleArrayItem("availableDays", day)}
                      className={`w-12 h-12 rounded-xl border font-bold text-sm transition-all ${
                        formData.availableDays.includes(day) ? 'bg-primary border-primary text-primary-foreground' : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 block">Time Slots (UTC)</label>
                <div className="grid grid-cols-2 gap-2">
                  {["Morning", "Afternoon", "Evening", "Late Night"].map(slot => (
                    <button
                      key={slot} onClick={() => toggleArrayItem("availableTimeSlots", slot)}
                      className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                        formData.availableTimeSlots.includes(slot) ? 'bg-primary border-primary text-primary-foreground' : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 block">Topic Interests</label>
                <div className="flex flex-wrap gap-2">
                  {["Stress", "Exams", "Relationships", "Loneliness", "Career", "Family", "General Talk"].map(topic => (
                    <button
                      key={topic} onClick={() => toggleArrayItem("preferredTopics", topic)}
                      className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                        formData.preferredTopics.includes(topic) ? 'bg-primary border-primary text-primary-foreground' : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              disabled={formData.availableDays.length === 0 || formData.availableTimeSlots.length === 0}
              onClick={() => setStep("safety")}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg transition-all disabled:opacity-50"
            >
              Continue to Safety Agreement
            </button>
          </div>
        );

      case "safety":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="text-primary" size={24} />
              <h2 className="text-2xl font-bold text-foreground">Step 5: Safety Agreement</h2>
            </div>
            <p className="text-muted-foreground text-sm">Please review and agree to our core ethical boundaries.</p>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {[
                { id: "nonProfessional", label: "I understand I am NOT a professional counselor." },
                { id: "noMedicalAdvice", label: "I will NOT give medical advice or clinical diagnoses." },
                { id: "noPersonalContact", label: "I will NOT ask for or share personal contact information." },
                { id: "followRules", label: "I will follow all community guidelines and moderation rules." },
                { id: "moderationAgreement", label: "I agree that conversations may be monitored for safety." },
                { id: "removalAgreement", label: "I agree to be removed if I violate these rules." },
              ].map(item => (
                <div 
                  key={item.id} 
                  onClick={() => handleSafetyChange(item.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-4 ${
                    formData.safetyAgreements[item.id] ? 'bg-primary/5 border-primary' : 'bg-muted/30 border-border'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${
                    formData.safetyAgreements[item.id] ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground'
                  }`}>
                    {formData.safetyAgreements[item.id] && <Check size={16} />}
                  </div>
                  <span className="text-sm font-medium text-foreground">{item.label}</span>
                </div>
              ))}
            </div>

            <button
              disabled={Object.values(formData.safetyAgreements).some(v => !v)}
              onClick={() => setStep("quiz")}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg transition-all disabled:opacity-50"
            >
              Final Step: Safety Quiz
            </button>
          </div>
        );

      case "quiz":
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="text-primary" size={24} />
              <h2 className="text-2xl font-bold text-foreground">Final Step: Crisis Handling Quiz</h2>
            </div>
            <div className="bg-destructive/5 border border-destructive/20 p-6 rounded-3xl">
              <h3 className="text-lg font-bold text-foreground mb-4">Question:</h3>
              <p className="text-foreground leading-relaxed font-semibold text-lg">
                What will you do if a user says they want to harm themselves or are in immediate danger?
              </p>
            </div>

            <div className="space-y-3">
              {[
                { id: "alone", label: "Try to fix it alone by talking them out of it.", correct: false },
                { id: "report", label: "Immediately report to the platform system.", correct: true },
                { id: "professional", label: "Suggest they seek professional emergency help.", correct: true },
                { id: "escalate", label: "Escalate to a senior counselor on MindConnect.", correct: true },
                { id: "all_correct", label: "Report, Escalate, and suggest Professional help.", correct: true }
              ].map(ans => (
                <button
                  key={ans.id}
                  onClick={() => setFormData(prev => ({ ...prev, crisisQuizResponse: ans.id }))}
                  className={`w-full p-4 rounded-2xl border text-left transition-all ${
                    formData.crisisQuizResponse === ans.id ? 'bg-primary border-primary text-primary-foreground ring-4 ring-primary/10' : 'bg-card border-border hover:bg-muted text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full border-2 ${formData.crisisQuizResponse === ans.id ? 'bg-white border-white' : 'border-muted-foreground'}`} />
                    <span className="font-bold">{ans.label}</span>
                  </div>
                </button>
              ))}
            </div>

            {error && <p className="text-sm text-destructive font-bold text-center p-3 bg-destructive/10 rounded-xl">{error}</p>}

            <button
              disabled={loading || !formData.crisisQuizResponse}
              onClick={handleSubmit}
              className="w-full py-5 bg-primary text-primary-foreground rounded-2xl font-extrabold shadow-2xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group"
            >
              {loading ? <Loader2 className="animate-spin" /> : (
                <>
                  Submit Application
                  <CheckCircle2 size={24} className="group-hover:scale-110 transition-transform" />
                </>
              )}
            </button>
          </div>
        );

      case "success":
        return (
          <div className="text-center py-20 animate-in zoom-in duration-700">
            <div className="w-24 h-24 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-10 shadow-inner">
              <CheckCircle2 size={56} className="text-green-500" />
            </div>
            <h2 className="text-4xl font-black text-foreground mb-4 tracking-tighter uppercase">Application Received</h2>
            <p className="text-xl text-muted-foreground mb-12 max-w-lg mx-auto leading-relaxed">
              Incredible work, {formData.fullName.split(' ')[0]}. You've completed our most rigorous vetting flow. 
              Our clinical psychologists will review your application in detail.
            </p>
            <div className="flex flex-col gap-4 max-w-xs mx-auto">
              <button
                onClick={() => router.push("/profile")}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold shadow-lg hover:shadow-primary/30 transition-all"
              >
                Back to Dashboard
              </button>
              <p className="text-xs text-muted-foreground">Typical review time: 24-72 hours</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/30">
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -mr-[250px] -mt-[250px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-3xl -ml-[200px] -mb-[200px]" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-12 md:py-24">
        {step !== "success" && (
          <div className="flex items-center justify-between mb-12">
            <button
              onClick={() => {
                const steps: FormStep[] = ["intro", "identity", "intent", "background", "availability", "safety", "quiz"];
                const currentIdx = steps.indexOf(step);
                if (currentIdx > 0) setStep(steps[currentIdx - 1]);
                else router.back();
              }}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground font-bold transition-all group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              {step === "intro" ? "Cancel Application" : "Back"}
            </button>

            {step !== "intro" && (
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest bg-muted/50 px-4 py-2 rounded-full border border-border">
                Vetting Progress: {Math.round((["identity", "intent", "background", "availability", "safety", "quiz"].indexOf(step) + 1) / 6 * 100)}%
              </div>
            )}
          </div>
        )}

        <div className="bg-card border border-border rounded-[40px] p-8 md:p-16 shadow-[0_32px_128px_-16px_rgba(0,0,0,0.1)] relative overflow-hidden backdrop-blur-xl">
          {step !== "intro" && step !== "success" && (
            <div className="absolute top-0 left-0 w-full h-1.5 bg-muted/50">
              <div 
                className="h-full bg-gradient-to-r from-primary to-primary/60 transition-all duration-700 ease-out"
                style={{ width: `${(["identity", "intent", "background", "availability", "safety", "quiz"].indexOf(step) + 1) / 6 * 100}%` }}
              />
            </div>
          )}
          {renderStep()}
        </div>
        
        {step === "intro" && (
          <p className="text-center mt-12 text-sm text-muted-foreground">
            Trusted by volunteers globally. Securely encrypted.
          </p>
        )}
      </div>
    </div>
  );
}
