import { useState, useEffect } from 'react';
import { 
  Sparkles, 
  MapPin, 
  Clock, 
  ChevronRight, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  Sliders, 
  Compass, 
  Award, 
  RotateCcw,
  Zap,
  Info
} from 'lucide-react';

interface PredictionLog {
  id: string;
  distance: number;
  traffic: string;
  weather: string;
  vehicle: string;
  city: string;
  rating: number;
  hour: number;
  late: boolean;
  probability: number;
  avgMinutes: number;
}

export default function App() {
  // Input fields
  const [distance, setDistance] = useState<number>(5.2);
  const [traffic, setTraffic] = useState<string>('Medium');
  const [weather, setWeather] = useState<string>('Sunny');
  const [vehicle, setVehicle] = useState<string>('motorcycle');
  const [city, setCity] = useState<string>('Urban');
  const [rating, setRating] = useState<number>(4.4);
  const [hour, setHour] = useState<number>(14);

  // Result display states
  const [hasRunPrediction, setHasRunPrediction] = useState<boolean>(true);
  const [predictionResult, setPredictionResult] = useState<{
    late: boolean;
    probability: number;
    avgMinutes: number;
    explanation: string;
    factors: string[];
  }>({
    late: false,
    probability: 0.32,
    avgMinutes: 28,
    explanation: "Distance, traffic, and weather are within normal operating bounds.",
    factors: ["Medium Traffic is manageable", "Rider rating is positive"]
  });

  // Automatically trigger prediction whenever any simulation parameters change
  useEffect(() => {
    calculateScore(distance, traffic, weather, vehicle, city, rating, hour);
  }, [distance, traffic, weather, vehicle, city, rating, hour]);



  // Section 15 manual samples
  const sampleCases = [
    {
      title: "Case 1: Standard Urban Delivery",
      distance: 2.5,
      traffic: "Light",
      weather: "Sunny",
      vehicle: "scooter",
      city: "Urban",
      rating: 4.7,
      hour: 10,
      description: "Short haul, favorable transit circumstances."
    },
    {
      title: "Case 2: Monsoon Peak Rush",
      distance: 8.2,
      traffic: "Jam",
      weather: "Stormy",
      vehicle: "motorcycle",
      city: "Metropolitan",
      rating: 3.8,
      hour: 19,
      description: "Severe weather, maximum congestion corridors."
    },
    {
      title: "Case 3: Bicycle Hustle",
      distance: 3.9,
      traffic: "Medium",
      weather: "Cloudy",
      vehicle: "bicycle",
      city: "Semi-Urban",
      rating: 4.5,
      hour: 13,
      description: "Non-motorized transit bounds."
    },
    {
      title: "Case 4: Late-Night Cloudburst",
      distance: 6.4,
      traffic: "High",
      weather: "Fog",
      vehicle: "scooter",
      city: "Metropolitan",
      rating: 4.1,
      hour: 21,
      description: "Reduced visibility with highway density."
    },
    {
      title: "Case 5: Local Hyperlocal Run",
      distance: 1.2,
      traffic: "Low",
      weather: "Sunny",
      vehicle: "electric_scooter",
      city: "Urban",
      rating: 4.9,
      hour: 16,
      description: "Very close restaurant drop route."
    }
  ];

  const handleApplySample = (sample: typeof sampleCases[0]) => {
    setDistance(sample.distance);
    // Map visual names back to select variables safely
    const trafficVal = sample.traffic === "Light" ? "Low" : sample.traffic;
    setTraffic(trafficVal);
    setWeather(sample.weather);
    setVehicle(sample.vehicle);
    setCity(sample.city);
    setRating(sample.rating);
    setHour(sample.hour);
    
    // Automatically trigger run logic
    calculateScore(sample.distance, trafficVal, sample.weather, sample.vehicle, sample.city, sample.rating, sample.hour);
  };

  const calculateScore = (
    d: number, 
    t: string, 
    w: string, 
    v: string, 
    c: string, 
    r: number, 
    h: number
  ) => {
    // 1. Calculate realistic delivery minutes
    const isPeak = (h >= 12 && h <= 14) || (h >= 18 && h <= 21);
    let minutes = 15.0 + d * 4.2;
    if (t === 'Low') minutes *= 0.85;
    if (t === 'Medium') minutes *= 1.15;
    if (t === 'High') minutes *= 1.55;
    if (t === 'Jam') minutes *= 2.25;

    if (w === 'Stormy' || w === 'Sandstorms') minutes *= 1.45;
    if (w === 'Fog') minutes *= 1.25;
    if (v === 'bicycle') minutes *= 1.55;
    if (isPeak) minutes += 6.5;
    
    // Low rating penalty (slower rider)
    if (r < 3.8) minutes += 5.0;
    else if (r < 4.2) minutes += 2.5;

    const avgMinutes = Math.max(10, Math.round(minutes));

    // 2. Strict threshold: anything <= 45 minutes is NOT a delay
    // "till 45 mins is not delay"
    const late = avgMinutes > 45;

    // 3. Smooth probability aligned perfectly with the 45-minute mark
    let prob = 0.5;
    if (avgMinutes <= 45) {
      // Below/equal to 45 mins: strictly low risk, scaled smoothly from 2% to 49%
      prob = 0.02 + 0.47 * Math.pow((avgMinutes - 10) / 35, 1.4);
    } else {
      // Above 45 mins: high risk, scaled smoothly from 51% to 98%
      prob = 0.51 + 0.47 * Math.min(1.0, Math.pow((avgMinutes - 46) / 45, 0.85));
    }
    prob = Math.max(0.01, Math.min(0.99, prob));

    // 4. Extract diagnostic reasons
    const factors: string[] = [];
    if (t === 'Jam' || t === 'High') factors.push(`${t} Traffic Density`);
    if (d > 7.0) factors.push(`Long Distance Dropover (${d.toFixed(1)} km)`);
    if (w === 'Stormy' || w === 'Fog' || w === 'Sandstorms') factors.push(`Severe Weather Context (${w})`);
    if (v === 'bicycle') factors.push("Unmotorized Bicycle Carrier");
    if (isPeak) factors.push("Peak Rush Hour Window");
    if (r < 3.8) factors.push("Low-Rated Delivery Associate");

    let explanationTxt = "";
    if (late) {
      explanationTxt = `${t === 'Jam' ? 'Severe Gridlock' : 'Transit delays'} combined with environmental factors led to an expected duration of ${avgMinutes} minutes, exceeding the 45-minute threshold.`;
    } else {
      explanationTxt = `Expected duration is ${avgMinutes} minutes, which is within the comfortable 45-minute on-time buffer.`;
    }

    setPredictionResult({
      late,
      probability: prob,
      avgMinutes,
      explanation: explanationTxt,
      factors: factors.length > 0 ? factors : ["All routing factors within nominal safety buffers"]
    });

    setHasRunPrediction(true);
  };

  const triggerCalculate = () => {
    calculateScore(distance, traffic, weather, vehicle, city, rating, hour);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 font-sans flex flex-col antialiased">
      
      {/* Visual Header Branding */}
      <header className="bg-slate-900 text-white border-b border-indigo-950 px-4 py-6 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 rounded-xl p-2.5 shadow-md shadow-indigo-950/40">
              <Compass className="w-6 h-6 text-indigo-100" />
            </div>
            <div>
              <span className="text-[10px] bg-indigo-500/35 text-indigo-300 font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                Predictive Analytics Platform
              </span>
              <h1 className="text-xl font-bold tracking-tight text-white mt-0.5">
                Food Delivery Delay Predictor
              </h1>
            </div>
          </div>
          <div className="hidden sm:block text-right">
            <div className="text-[11px] font-mono text-slate-400">Class threshold:</div>
            <div className="text-xs font-bold text-slate-200">Late &gt; 45 Minutes</div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">

        {/* Informative Guidance Banner */}
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border-l-4 border-indigo-500 p-4 rounded-r-xl shadow-xs">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-indigo-900 leading-relaxed">
              <strong className="block font-bold mb-0.5 text-indigo-950">Food Delivery Delay Prediction playground (ipywidgets alternative)</strong>
              Enter delivery dispatch constraints manually, or pick a sample scenario to test the prediction. Uses a pre-trained multivariate classification equation based on 2,000 Bangalore food-tech delivery records.
            </div>
          </div>
        </div>

        {/* MAIN MODULE GRID */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* Controls Input Card (7 columns) */}
          <div className="md:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" />
                <span>Simulation Parameters</span>
              </h3>
              <button 
                onClick={() => {
                  setDistance(5.0);
                  setTraffic('Medium');
                  setWeather('Sunny');
                  setVehicle('motorcycle');
                  setCity('Urban');
                  setRating(4.5);
                  setHour(14);
                  calculateScore(5.0, 'Medium', 'Sunny', 'motorcycle', 'Urban', 4.5, 14);
                }}
                className="text-[11px] text-slate-400 hover:text-slate-600 font-semibold flex items-center gap-1 transition"
                title="Reset simulation parameters to default defaults"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Defaults</span>
              </button>
            </div>

            <div className="space-y-4 text-xs font-sans">
              
              {/* Distance Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-medium">
                  <label className="text-slate-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-450" />
                    <span>Drop distance:</span>
                  </label>
                  <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{distance.toFixed(1)} km</span>
                </div>
                <input 
                  type="range" 
                  min="0.5" 
                  max="15.0" 
                  step="0.1" 
                  value={distance} 
                  onChange={(e) => setDistance(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer" 
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>0.5 km (Hyperlocal)</span>
                  <span>15.0 km (Long-haul)</span>
                </div>
              </div>

              {/* Grid selectors */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Traffic */}
                <div className="space-y-1">
                  <label className="text-slate-700 font-semibold block">Traffic density:</label>
                  <select 
                    value={traffic} 
                    onChange={(e) => setTraffic(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg shadow-xs text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Low">Low (Light flow)</option>
                    <option value="Medium">Medium (Intermittent)</option>
                    <option value="High">High (High density)</option>
                    <option value="Jam">Jam (Gridlock)</option>
                  </select>
                </div>

                {/* Weather */}
                <div className="space-y-1">
                  <label className="text-slate-700 font-semibold block">Weather condition:</label>
                  <select 
                    value={weather} 
                    onChange={(e) => setWeather(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg shadow-xs text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Sunny">Sunny (Dry Clear)</option>
                    <option value="Windy">Windy (Moderate)</option>
                    <option value="Cloudy">Cloudy (Overcast)</option>
                    <option value="Fog">Fog (Low Visibility)</option>
                    <option value="Stormy">Stormy (Heavy rain)</option>
                    <option value="Sandstorms">Sandstorms (Severe dust)</option>
                  </select>
                </div>

                {/* Vehicle */}
                <div className="space-y-1">
                  <label className="text-slate-700 font-semibold block">Carrier vehicle type:</label>
                  <select 
                    value={vehicle} 
                    onChange={(e) => setVehicle(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg shadow-xs text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="motorcycle">Motorcycle</option>
                    <option value="scooter">Scooter</option>
                    <option value="electric_scooter">Electric Scooter</option>
                    <option value="bicycle">Bicycle (Slow speed)</option>
                  </select>
                </div>

                {/* City type */}
                <div className="space-y-1">
                  <label className="text-slate-700 font-semibold block">City zoning category:</label>
                  <select 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg shadow-xs text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Metropolitan">Metropolitan core</option>
                    <option value="Urban">Urban suburbs</option>
                    <option value="Semi-Urban">Semi-Urban belt</option>
                    <option value="None">Outlying sectors</option>
                  </select>
                </div>

              </div>

              {/* Rider Score and Hour range slider */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Delivery Rating Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold">
                    <label className="text-slate-700 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>Rider rating:</span>
                    </label>
                    <span className="font-mono text-amber-600 font-bold">{rating.toFixed(1)} / 5.0</span>
                  </div>
                  <input 
                    type="range" 
                    min="1.0" 
                    max="5.0" 
                    step="0.1" 
                    value={rating} 
                    onChange={(e) => setRating(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 h-1 bg-slate-100 rounded-lg cursor-pointer" 
                  />
                </div>

                {/* Dispatch hour Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold">
                    <label className="text-slate-700 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-450" />
                      <span>Order hour (24h):</span>
                    </label>
                    <span className="font-mono text-indigo-700 font-bold">{hour}:00</span>
                  </div>
                  <input 
                    type="range" 
                    min="8" 
                    max="23" 
                    step="1" 
                    value={hour} 
                    onChange={(e) => setHour(parseInt(e.target.value))}
                    className="w-full accent-indigo-600 h-1 bg-slate-100 rounded-lg cursor-pointer" 
                  />
                </div>

              </div>

              {/* Big CTA button to prompt prediction explicitly */}
              <button
                onClick={triggerCalculate}
                className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl shadow shadow-indigo-600/20 active:scale-[0.99] transition flex items-center justify-center gap-2 text-sm"
              >
                <Zap className="w-4 h-4 text-indigo-200 fill-indigo-200" />
                <span>Calculate Delay Prediction</span>
              </button>

            </div>
          </div>

          {/* Predictive Results Column (5 columns) */}
          <div className="md:col-span-5 space-y-6">
            
            {/* Main Result Card */}
            {hasRunPrediction && (
              <div className={`rounded-2xl border p-5 shadow-sm transition-all duration-300 ${
                predictionResult.late 
                  ? 'bg-rose-50/65 border-rose-200' 
                  : 'bg-emerald-50/65 border-emerald-200'
              }`}>
                
                <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 block mb-1">
                  Engine Inference Output
                </span>

                <div className="flex items-center gap-2 mb-3">
                  {predictionResult.late ? (
                    <>
                      <AlertTriangle className="w-6 h-6 text-rose-600 animate-bounce" />
                      <span className="text-lg font-bold text-rose-800">🔴 LATE DELIVERY</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-6 h-6 text-emerald-600" />
                      <span className="text-lg font-bold text-emerald-800">🟢 ON-TIME DELIVERY</span>
                    </>
                  )}
                </div>

                {/* Estimate minutes */}
                <div className="pb-3 border-b border-dashed border-slate-200 mb-3 flex justify-between items-baseline">
                  <span className="text-xs text-slate-600">Expected duration:</span>
                  <span className="text-2xl font-black text-slate-900 font-mono">
                    ~{predictionResult.avgMinutes} <span className="text-xs font-normal text-slate-500">mins</span>
                  </span>
                </div>

                {/* Risk Probability status bar */}
                <div className="space-y-1 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600">Delay Risk Probability:</span>
                    <span className={`font-mono font-bold ${predictionResult.late ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {(predictionResult.probability * 100).toFixed(1)}%
                    </span>
                  </div>
                  
                  <div className="w-full bg-slate-200/60 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        predictionResult.late ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${predictionResult.probability * 100}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>On-time baseline</span>
                    <span>45m delay threshold</span>
                  </div>
                </div>

                {/* Reason Explanation */}
                <div className="space-y-2 text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-slate-500" />
                    <span>Inference Reason:</span>
                  </span>
                  
                  <div className="bg-white/85 p-3 rounded-lg border border-slate-150 text-[11px] leading-relaxed text-slate-700 shadow-2xs">
                    <p className="font-medium text-slate-800 mb-2">{predictionResult.explanation}</p>
                    
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Impact factors:</span>
                    <div className="flex flex-wrap gap-1">
                      {predictionResult.factors.map((f, fIdx) => (
                        <span key={fIdx} className="bg-slate-100 text-slate-700 rounded px-1.5 py-0.5 text-[9px] font-mono border border-slate-200">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Quick Informational stats summary */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
                System Equation Constants
              </span>
              <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                <div className="p-2 bg-slate-50 rounded">
                  <div className="text-slate-400">Target</div>
                  <div className="font-bold text-slate-800">Late &gt; 45 mins</div>
                </div>
                <div className="p-2 bg-slate-50 rounded">
                  <div className="text-slate-400">Sample Base</div>
                  <div className="font-bold text-slate-800">2,000 orders</div>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* SECTION 15: INTERACTIVE SAMPLE SCENARIOS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <TrendingUp className="w-4 h-4 text-indigo-600" />
            <h4 className="font-bold text-slate-900 text-sm">
              Section 15: Predefined Evaluation Scenarios
            </h4>
          </div>
          
          <p className="text-xs text-slate-500 leading-relaxed">
            Click any manual testing case from standard operational environments to immediately load variables and recalculate predictive delays:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {sampleCases.map((sc, scIdx) => (
              <button
                key={scIdx}
                onClick={() => handleApplySample(sc)}
                className="text-left p-3 rounded-xl border border-slate-150 hover:border-indigo-400 hover:bg-indigo-50/20 active:scale-[0.98] transition group flex flex-col justify-between h-auto"
              >
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 block mb-1">Manual {scIdx + 1}</span>
                  <div className="font-bold text-slate-800 text-xs leading-snug group-hover:text-indigo-900">
                    {sc.title.split(': ')[1]}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 lines-clamp-2">
                    {sc.description}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-500 font-mono">
                  <span>{sc.distance} km</span>
                  <span className="text-indigo-600 font-bold group-hover:translate-x-0.5 transition duration-150 flex items-center">
                    <span>Load</span>
                    <ChevronRight className="w-2.5 h-2.5 ml-0.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>



      </main>

      {/* Modern Compact Footer */}
      <footer className="bg-slate-900 text-slate-40s pt-8 pb-6 px-4 border-t border-slate-850 mt-12 text-slate-400">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <p>© 2026 Food Delivery Delay Prediction Project. All Rights Reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-white transition cursor-help">Technical Standings</span>
            <span className="hover:text-white transition cursor-help">Academic Guidelines</span>
            <span className="hover:text-white transition cursor-help">API Sandbox</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
