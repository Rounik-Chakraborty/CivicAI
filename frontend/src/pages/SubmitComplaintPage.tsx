import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  MapPin, 
  Users, 
  Calendar, 
  AlertTriangle, 
  Zap, 
  ShieldAlert, 
  Info, 
  RotateCcw,
  CheckCircle2
} from 'lucide-react';
import { CivicApi } from '../services/api';
import { ComplaintAnalyzeResponse, ComplaintAnalyzeRequest } from '../types';

interface SubmitComplaintPageProps {
  onAnalysisComplete: (result: ComplaintAnalyzeResponse, formData: ComplaintAnalyzeRequest) => void;
}

const STATES_DISTRICTS: Record<string, string[]> = {
  "Delhi": ["Central Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "New Delhi", "Dwarka"],
  "Maharashtra": ["Mumbai City", "Mumbai Suburban", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad"],
  "Karnataka": ["Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli"],
  "Uttar Pradesh": ["Lucknow", "Kanpur Nagar", "Varanasi", "Agra", "Noida / Gautam Buddha Nagar", "Ghaziabad", "Prayagraj"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar"],
  "West Bengal": ["Kolkata", "Howrah", "North 24 Parganas", "South 24 Parganas", "Hooghly", "Siliguri"],
  "Telangana": ["Hyderabad", "Medchal-Malkajgiri", "Rangareddy", "Warangal", "Nizamabad", "Karimnagar"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur"],
  "Kerala": ["Thiruvananthapuram", "Ernakulam", "Kozhikode", "Thrissur", "Kollam", "Kannur"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Mohali / SAS Nagar"]
};

const LOCATION_TYPES = [
  "Residential Area",
  "Commercial Market",
  "Highway / Main Road",
  "Public Park / Square",
  "Industrial Area",
  "Slum / Informal Settlement",
  "Hospital / School Zone",
  "Rural Village"
];

const PRESETS = [
  {
    title: "⚡ Live High-Voltage Cable",
    category: "Electricity",
    text: "High voltage electrical cables are hanging loose and touching the sidewalk near the entrance gate. Sparks are flying during breeze and posing immediate life safety hazard for school children.",
    state: "Delhi",
    district: "South Delhi",
    locationType: "Hospital / School Zone",
    urbanRural: "Urban",
    affected: 500,
    days: 2,
    safetyRisk: true,
    outage: true
  },
  {
    title: "💧 Sewage in Drinking Water",
    category: "Water Supply",
    text: "Extremely dangerous sewage contamination in the drinking water pipeline. Tap water smells like sewer and is coming out brown. Multiple families have reported severe stomach infection and diarrhea.",
    state: "Maharashtra",
    district: "Mumbai Suburban",
    locationType: "Residential Area",
    urbanRural: "Urban",
    affected: 1200,
    days: 4,
    safetyRisk: true,
    outage: true
  },
  {
    title: "🕳️ Massive Road Cave-in",
    category: "Roads & Potholes",
    text: "Critical road collapse near the main market intersection. Half the carriageway has sunk into the storm drain underneath, leaving a 5-foot trench. Two-wheelers are skidding and traffic is paralyzed.",
    state: "Karnataka",
    district: "Bengaluru Urban",
    locationType: "Commercial Market",
    urbanRural: "Urban",
    affected: 5000,
    days: 3,
    safetyRisk: true,
    outage: false
  },
  {
    title: "🏥 Medicine Shortage in PHC",
    category: "Public Health",
    text: "Essential life-saving medicines, fever syrups, and insulin are completely out of stock at the government primary healthcare dispensary for the past 10 days. Poor patients cannot afford private pharmacies.",
    state: "Uttar Pradesh",
    district: "Varanasi",
    locationType: "Hospital / School Zone",
    urbanRural: "Semi-Urban",
    affected: 300,
    days: 10,
    safetyRisk: false,
    outage: true
  },
  {
    title: "💡 Broken Street Lights",
    category: "Street Lights",
    text: "The street light near the entrance of our colony has not been working for the last five days and the area becomes very dark at night, making it unsafe for pedestrians and elderly residents.",
    state: "Gujarat",
    district: "Ahmedabad",
    locationType: "Residential Area",
    urbanRural: "Urban",
    affected: 150,
    days: 5,
    safetyRisk: false,
    outage: false
  }
];

export const SubmitComplaintPage: React.FC<SubmitComplaintPageProps> = ({ onAnalysisComplete }) => {
  const [complaintText, setComplaintText] = useState('');
  const [state, setState] = useState('Delhi');
  const [district, setDistrict] = useState(STATES_DISTRICTS['Delhi'][0]);
  const [locationType, setLocationType] = useState('Residential Area');
  const [urbanRural, setUrbanRural] = useState('Urban');
  const [affectedPeople, setAffectedPeople] = useState(100);
  const [daysReported, setDaysReported] = useState(3);
  const [hasSafetyRisk, setHasSafetyRisk] = useState(false);
  const [hasServiceOutage, setHasServiceOutage] = useState(false);
  const [citizenName, setCitizenName] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newState = e.target.value;
    setState(newState);
    if (STATES_DISTRICTS[newState]) {
      setDistrict(STATES_DISTRICTS[newState][0]);
    }
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setComplaintText(preset.text);
    setState(preset.state);
    setDistrict(preset.district);
    setLocationType(preset.locationType);
    setUrbanRural(preset.urbanRural);
    setAffectedPeople(preset.affected);
    setDaysReported(preset.days);
    setHasSafetyRisk(preset.safetyRisk);
    setHasServiceOutage(preset.outage);
    setError(null);
  };

  const resetForm = () => {
    setComplaintText('');
    setState('Delhi');
    setDistrict(STATES_DISTRICTS['Delhi'][0]);
    setLocationType('Residential Area');
    setUrbanRural('Urban');
    setAffectedPeople(100);
    setDaysReported(3);
    setHasSafetyRisk(false);
    setHasServiceOutage(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText || complaintText.trim().length < 5) {
      setError('Please provide a detailed complaint description (at least 5 characters).');
      return;
    }

    setIsLoading(true);
    setError(null);

    const formData: ComplaintAnalyzeRequest = {
      complaint_text: complaintText.trim(),
      state,
      district,
      location_type: locationType,
      urban_rural: urbanRural,
      affected_people_estimate: Number(affectedPeople),
      days_reported: Number(daysReported),
      has_safety_risk: hasSafetyRisk,
      has_service_outage: hasServiceOutage,
    };

    try {
      const response = await CivicApi.analyzeComplaint(formData);
      onAnalysisComplete(response, formData);
    } catch (err: any) {
      setError(err.message || 'AI Analysis failed. Please verify the backend server is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in px-4">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Natural Language AI Grievance Intake</span>
        </div>
        <h1 className="font-display font-black text-3xl sm:text-4xl text-white">
          File a Civic Grievance
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Describe the civic issue in your own words. Our AI pipeline will automatically classify the category, evaluate priority, calculate severity, route to the correct department, and search historical precedents.
        </p>
      </div>

      {/* Realistic One-Click Demo Scenarios */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Quick-Fill Realistic Scenarios (1-Click Test)
          </span>
          <button
            type="button"
            onClick={resetForm}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-blue-600/80 text-slate-300 hover:text-white border border-slate-700 hover:border-blue-400 transition-all active:scale-95 shadow-sm"
            >
              {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Submission Form */}
      <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 shadow-2xl">
        
        {/* Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1">
              Complaint Description <span className="text-red-400">*</span>
            </label>
            <span className="text-xs text-slate-400 font-mono">
              {complaintText.length} chars
            </span>
          </div>

          <textarea
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
            rows={5}
            placeholder={`Describe the problem you are facing...

Example:
The street light near the entrance of our colony has not been working for the last five days and the area becomes very dark at night.`}
            className="w-full rounded-2xl bg-slate-950/80 border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 text-slate-100 placeholder-slate-500 text-sm p-4 outline-none transition-all resize-y leading-relaxed font-sans"
            required
          />
        </div>

        {/* Optional Situational Context Grid */}
        <div className="pt-2 border-t border-slate-800/80 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
            <span>Situational & Geographic Context (Optional)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* State */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400">State / Region</label>
              <select
                value={state}
                onChange={handleStateChange}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs px-3 py-2.5 outline-none focus:border-cyan-400"
              >
                {Object.keys(STATES_DISTRICTS).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* District */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400">District / Zone</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs px-3 py-2.5 outline-none focus:border-cyan-400"
              >
                {(STATES_DISTRICTS[state] || []).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Location Type */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400">Location Type</label>
              <select
                value={locationType}
                onChange={(e) => setLocationType(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs px-3 py-2.5 outline-none focus:border-cyan-400"
              >
                {LOCATION_TYPES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            {/* Urban / Rural */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400">Urban / Rural Classification</label>
              <select
                value={urbanRural}
                onChange={(e) => setUrbanRural(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs px-3 py-2.5 outline-none focus:border-cyan-400"
              >
                <option value="Urban">Urban</option>
                <option value="Semi-Urban">Semi-Urban</option>
                <option value="Rural">Rural</option>
              </select>
            </div>

            {/* Affected People */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400 flex items-center justify-between">
                <span>Affected People (Est.)</span>
                <span className="text-cyan-400 font-mono">~{affectedPeople.toLocaleString()}</span>
              </label>
              <input
                type="number"
                min={1}
                max={500000}
                value={affectedPeople}
                onChange={(e) => setAffectedPeople(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs px-3 py-2.5 outline-none focus:border-cyan-400 font-mono"
              />
            </div>

            {/* Days Reported */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400 flex items-center justify-between">
                <span>Days Unresolved</span>
                <span className="text-amber-400 font-mono">{daysReported} days</span>
              </label>
              <input
                type="number"
                min={0}
                max={365}
                value={daysReported}
                onChange={(e) => setDaysReported(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-xs px-3 py-2.5 outline-none focus:border-cyan-400 font-mono"
              />
            </div>

          </div>
        </div>

        {/* Hazard & Outage Checkboxes */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasSafetyRisk}
              onChange={(e) => setHasSafetyRisk(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-red-500 focus:ring-red-500 focus:ring-offset-0"
            />
            <div>
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> Direct Public Safety Hazard
              </span>
              <p className="text-[11px] text-slate-400">Open pits, exposed wires, structural cracks, health risk</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasServiceOutage}
              onChange={(e) => setHasServiceOutage(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-amber-500 focus:ring-offset-0"
            />
            <div>
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" /> Complete Service Outage
              </span>
              <p className="text-[11px] text-slate-400">Zero water supply, blackout, disconnected utility</p>
            </div>
          </label>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-950/50 border border-red-800 text-xs text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Info className="w-3.5 h-3.5" /> Models run in &lt;5ms
          </span>

          <button
            type="submit"
            disabled={isLoading || !complaintText.trim()}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-blue-500/25 hover:shadow-cyan-400/30 flex items-center gap-2 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Running Multi-Model Inference...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-200" />
                <span>Analyze Complaint</span>
              </>
            )}
          </button>
        </div>

      </form>

    </div>
  );
};
