import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, AlertTriangle, AlertCircle, CheckCircle, Ship, MapPin, Warehouse, 
  DollarSign, Calendar, TrendingUp, TrendingDown, RefreshCw, BarChart2, 
  Bell, Users, Box, Cpu, FileText, Search, Plus, Trash2, Edit2, 
  ChevronRight, X, ChevronDown, Check, Sun, Moon, ArrowRight, 
  BookOpen, Terminal, Sparkles, Download, Layers, Eye, Filter, Info
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, Legend, 
  PieChart, Pie, Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

import { 
  initializeSystemData, 
  runAgentOrchestration, 
  runSupplierRiskAgent, 
  runInventoryAgent, 
  runWeatherAgent, 
  runLogisticsAgent, 
  runMarketIntelligenceAgent, 
  runFinancialImpactAgent, 
  runDecisionAgent 
} from './agents/AgentEngine';

export default function App() {
  // --- APPLICATION STATE ---
  const [currentPage, setCurrentPage] = useState('landing'); // landing, login, dashboard, suppliers, inventory, monitor, alerts, market, financial, recommendation, reports
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [systemData, setSystemData] = useState(() => initializeSystemData());
  const [selectedScenario, setSelectedScenario] = useState('baseline'); // baseline, typhoon, blizzard, strike, silicon
  const [searchQuery, setSearchQuery] = useState('');
  
  // Simulation Thinking Logs
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [thinkingLogs, setThinkingLogs] = useState([]);
  
  // Onboarding Walkthrough
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  
  // Modal states for CRUD
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showEditSupplierModal, setShowEditSupplierModal] = useState(null);
  const [supplierForm, setSupplierForm] = useState({ name: '', location: '', category: '', score: 85, capacity: 90, status: 'Normal', contact: '', notes: '' });
  
  const [showAddInventoryModal, setShowAddInventoryModal] = useState(false);
  const [showEditInventoryModal, setShowEditInventoryModal] = useState(null);
  const [inventoryForm, setInventoryForm] = useState({ name: '', sku: '', currentStock: 1000, dailyConsumption: 100, safetyStock: 1200, reorderQty: 2000, pricePerUnit: 800, supplierId: 'sup-1', warehouseId: 'wh-1' });

  // Filters
  const [alertFilter, setAlertFilter] = useState('All'); // All, Critical, Warning, Info
  const [inventoryFilter, setInventoryFilter] = useState('All'); // All, Low Stock, Safe

  // Onboarding contents
  const onboardingSteps = [
    {
      title: "Welcome to SupplyGuard AI Control Tower",
      content: "This is a Fortune-500 level multi-agent supply chain crisis management deck. Multiple autonomous AI agents work in the background to monitor raw materials, weather, transit routes, and stock levels."
    },
    {
      title: "Crisis Simulation Selector",
      content: "Use the 'Active Scenario' dropdown at the top right to simulate regional disasters (e.g. Typhoon in Shenzhen, Blizzard in Sweden). Watch the agents analyze the risks in real-time."
    },
    {
      title: "Live AI Monitoring",
      content: "Go to the 'Live AI Monitor' tab to inspect the exact step-by-step thinking logs of the 7 AI agents as they evaluate suppliers, shipping delays, and financial exposures."
    },
    {
      title: "Actionable Recommendations",
      content: "The 'Recommendation Center' provides structured advice including Problem, Cause, Evidence, Financial Impact, Recommended Actions, and Secondary Options with confidence ratings."
    },
    {
      title: "CRUD Management",
      content: "You can fully add, edit, or delete Suppliers and Products in their respective panels. The Multi-Agent simulation automatically updates all calculations instantly."
    }
  ];

  // --- SCENARIO SELECTOR CORRELATIONS ---
  useEffect(() => {
    // Whenever scenario changes, update the system data and run simulation thinking
    let updatedSuppliers = [...systemData.suppliers];
    let updatedRoutes = [...systemData.routes];
    let updatedTrends = { ...systemData.trends };
    let updatedAlerts = [...systemData.alerts];
    
    // Clear temporary alerts from previous scenario triggerings
    updatedAlerts = updatedAlerts.filter(a => a.id.startsWith('alert-'));

    if (selectedScenario === 'baseline') {
      updatedSuppliers = updatedSuppliers.map(s => {
        if (s.id === 'sup-1') return { ...s, status: 'Normal', activeWeatherEvent: null, capacity: 95 };
        if (s.id === 'sup-3') return { ...s, status: 'Normal', activeWeatherEvent: null, capacity: 85 };
        if (s.id === 'sup-2') return { ...s, status: 'Normal', activeWeatherEvent: null, capacity: 90 };
        return s;
      });
      updatedRoutes = updatedRoutes.map(r => {
        if (r.id === 'route-1') return { ...r, status: 'On Time', delayDays: 0 };
        if (r.id === 'route-3') return { ...r, status: 'On Time', delayDays: 0 };
        return r;
      });
      updatedTrends.materials = updatedTrends.materials.map(m => {
        if (m.name.includes("Silica")) return { ...m, availability: 'Moderate', currentPrice: 63 };
        return m;
      });
    } 
    else if (selectedScenario === 'typhoon') {
      // Typhoon in Shenzhen (Supplier 1)
      updatedSuppliers = updatedSuppliers.map(s => {
        if (s.id === 'sup-1') return { ...s, status: 'Delayed', activeWeatherEvent: 'Category-4 Typhoon', capacity: 35 };
        return s;
      });
      updatedRoutes = updatedRoutes.map(r => {
        if (r.id === 'route-1') return { ...r, status: 'Congested', delayDays: 9 };
        return r;
      });
      
      const newAlert = {
        id: `scen-alert-${Date.now()}-1`,
        title: "Category-4 Typhoon Warning (Shenzhen)",
        severity: "Critical",
        source: "Weather Agent",
        timestamp: "Just now",
        message: "Severe Typhoon near Shenzhen Port has disrupted cargo handling. Lead times extended by 9 days.",
        status: "Active"
      };
      updatedAlerts.unshift(newAlert);
    } 
    else if (selectedScenario === 'blizzard') {
      // Sweden Blizzard (Supplier 3)
      updatedSuppliers = updatedSuppliers.map(s => {
        if (s.id === 'sup-3') return { ...s, status: 'Offline', activeWeatherEvent: 'Heavy Blizzard & Freeze', capacity: 10 };
        return s;
      });
      updatedRoutes = updatedRoutes.map(r => {
        if (r.id === 'route-3') return { ...r, status: 'Disrupted', delayDays: 14 };
        return r;
      });
      
      const newAlert = {
        id: `scen-alert-${Date.now()}-2`,
        title: "Winter Storm Disruption (Gothenburg)",
        severity: "Critical",
        source: "Weather Agent",
        timestamp: "Just now",
        message: "Heavy blizzard and rail shutdowns. Supplier offline. Route Gothenburg rail yards -> Rotterdam blocked.",
        status: "Active"
      };
      updatedAlerts.unshift(newAlert);
    } 
    else if (selectedScenario === 'strike') {
      // Chile Port Strike (Supplier 2)
      updatedSuppliers = updatedSuppliers.map(s => {
        if (s.id === 'sup-2') return { ...s, status: 'Delayed', activeWeatherEvent: 'Labor Strike', capacity: 50 };
        return s;
      });
      updatedRoutes = updatedRoutes.map(r => {
        if (r.id === 'route-2') return { ...r, status: 'Disrupted', delayDays: 11 };
        return r;
      });
      
      const newAlert = {
        id: `scen-alert-${Date.now()}-3`,
        title: "Valparaiso Port Labor Strike",
        severity: "Critical",
        source: "Logistics Agent",
        timestamp: "Just now",
        message: "Port workers in Chile declare strike. Ships unable to dock or load lithium packages.",
        status: "Active"
      };
      updatedAlerts.unshift(newAlert);
    } 
    else if (selectedScenario === 'silicon') {
      // Global Silicon Deficit
      updatedTrends.materials = updatedTrends.materials.map(m => {
        if (m.name.includes("Silica")) return { ...m, availability: 'Shortage', currentPrice: 138 };
        return m;
      });
      
      const newAlert = {
        id: `scen-alert-${Date.now()}-4`,
        title: "Global Silicon Shortage Announced",
        severity: "Warning",
        source: "Market Intelligence Agent",
        timestamp: "Just now",
        message: "Silica metal output drops. Spot prices spiked to ₹138/unit. Production delay warning for castings.",
        status: "Active"
      };
      updatedAlerts.unshift(newAlert);
    }

    setSystemData(prev => ({
      ...prev,
      suppliers: updatedSuppliers,
      routes: updatedRoutes,
      trends: updatedTrends,
      alerts: updatedAlerts
    }));

    // Trigger AI thinking cycle animation
    triggerThinkingCycle();
  }, [selectedScenario]);

  // --- THINKING SIMULATOR ---
  const triggerThinkingCycle = () => {
    setIsThinking(true);
    setThinkingStep(0);
    setThinkingLogs([]);
  };

  useEffect(() => {
    if (!isThinking) return;

    const logMessages = [
      "Supplier Risk Agent: Inspecting 5 global supplier performance records & capacity rates...",
      "Inventory Agent: Reviewing stock depletion rates, warehouse capacities & remaining production days...",
      "Weather Agent: Checking live Doppler radars & climate feeds for East Asia, Europe, and South America...",
      "Logistics Agent: Mapping maritime route congestion, customs processing speeds, and air options...",
      "Market Intelligence Agent: Querying raw material spot pricing index and calculating backup procurement pools...",
      "Financial Impact Agent: Simulating factory downtime costs, late penalties, and supplier transition premiums...",
      "Decision Agent: Compiling agent opinions, calculating risk exposure, and synthesizing recommendations...",
      "Autonomous Audit Complete: Systems secured."
    ];

    if (thinkingStep < logMessages.length) {
      const timer = setTimeout(() => {
        setThinkingLogs(prev => [...prev, {
          time: new Date().toLocaleTimeString(),
          msg: logMessages[thinkingStep],
          agent: getAgentNameByStep(thinkingStep)
        }]);
        setThinkingStep(prev => prev + 1);
      }, 350);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setIsThinking(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isThinking, thinkingStep]);

  const getAgentNameByStep = (step) => {
    switch(step) {
      case 0: return "Supplier Agent";
      case 1: return "Inventory Agent";
      case 2: return "Weather Agent";
      case 3: return "Logistics Agent";
      case 4: return "Market Agent";
      case 5: return "Financial Agent";
      case 6: return "Decision Agent";
      default: return "System";
    }
  };

  // --- RUN MULTI-AGENT CORRIDORS ---
  // Run the orchestration loop for all products using currently modified suppliers, routes, and pricing
  const agentEvaluations = useMemo(() => {
    return systemData.products.map(product => {
      const supplier = systemData.suppliers.find(s => s.id === product.supplierId) || systemData.suppliers[0];
      return runAgentOrchestration(supplier, product, systemData.routes, systemData.suppliers, systemData.trends);
    });
  }, [systemData]);

  // Aggregate global indicators
  const stats = useMemo(() => {
    let criticalCount = 0;
    let warningCount = 0;
    let totalExposure = 0;
    let potentialSavings = 0;

    agentEvaluations.forEach(evalResult => {
      const d = evalResult.decisionResult;
      const f = evalResult.financialResult;
      if (d.overallRiskLevel === 'Critical') criticalCount++;
      else if (d.overallRiskLevel === 'Warning') warningCount++;

      totalExposure += f.potentialLoss;
      potentialSavings += f.estimatedSavings;
    });

    const activeSuppliers = systemData.suppliers.length;
    const activeWarehouses = systemData.warehouses.length;

    let overallHealth = 100;
    if (criticalCount > 0) overallHealth -= (criticalCount * 20 + warningCount * 8);
    else if (warningCount > 0) overallHealth -= (warningCount * 8);
    overallHealth = Math.max(10, overallHealth);

    return {
      criticalCount,
      warningCount,
      totalExposure,
      potentialSavings,
      activeSuppliers,
      activeWarehouses,
      overallHealth
    };
  }, [agentEvaluations, systemData]);

  // --- CRUD HANDLERS ---
  const handleAddSupplier = (e) => {
    e.preventDefault();
    const newId = `sup-${Date.now()}`;
    const newSupplier = {
      ...supplierForm,
      id: newId,
      score: Number(supplierForm.score),
      capacity: Number(supplierForm.capacity),
    };
    
    // Add default route
    const newRoute = {
      id: `route-${Date.now()}`,
      supplierId: newId,
      warehouseId: "wh-1",
      origin: `${supplierForm.location} Hub`,
      destination: "Port of Oakland",
      transitMode: "Sea",
      delayDays: 0,
      status: "On Time",
      averageTransitDays: 20,
      carrier: "DHL Ocean Lines",
    };

    setSystemData(prev => ({
      ...prev,
      suppliers: [...prev.suppliers, newSupplier],
      routes: [...prev.routes, newRoute]
    }));
    
    setShowAddSupplierModal(false);
    setSupplierForm({ name: '', location: '', category: '', score: 85, capacity: 90, status: 'Normal', contact: '', notes: '' });
    triggerThinkingCycle();
  };

  const handleEditSupplierSubmit = (e) => {
    e.preventDefault();
    setSystemData(prev => ({
      ...prev,
      suppliers: prev.suppliers.map(s => s.id === showEditSupplierModal ? { ...s, ...supplierForm } : s)
    }));
    setShowEditSupplierModal(null);
    triggerThinkingCycle();
  };

  const handleDeleteSupplier = (id) => {
    setSystemData(prev => ({
      ...prev,
      suppliers: prev.suppliers.filter(s => s.id !== id),
      routes: prev.routes.filter(r => r.supplierId !== id)
    }));
    triggerThinkingCycle();
  };

  const handleAddInventory = (e) => {
    e.preventDefault();
    const newId = `prod-${Date.now()}`;
    const newProduct = {
      ...inventoryForm,
      id: newId,
      currentStock: Number(inventoryForm.currentStock),
      dailyConsumption: Number(inventoryForm.dailyConsumption),
      safetyStock: Number(inventoryForm.safetyStock),
      reorderQty: Number(inventoryForm.reorderQty),
      pricePerUnit: Number(inventoryForm.pricePerUnit),
    };

    setSystemData(prev => ({
      ...prev,
      products: [...prev.products, newProduct]
    }));

    setShowAddInventoryModal(false);
    setInventoryForm({ name: '', sku: '', currentStock: 1000, dailyConsumption: 100, safetyStock: 1200, reorderQty: 2000, pricePerUnit: 800, supplierId: 'sup-1', warehouseId: 'wh-1' });
    triggerThinkingCycle();
  };

  const handleEditInventorySubmit = (e) => {
    e.preventDefault();
    setSystemData(prev => ({
      ...prev,
      products: prev.products.map(p => p.id === showEditInventoryModal ? { ...p, ...inventoryForm } : p)
    }));
    setShowEditInventoryModal(null);
    triggerThinkingCycle();
  };

  const handleDeleteInventory = (id) => {
    setSystemData(prev => ({
      ...prev,
      products: prev.products.filter(p => p.id !== id)
    }));
    triggerThinkingCycle();
  };

  // --- REPORT GENERATION SIMULATORS ---
  const downloadReport = (format, type) => {
    const textContent = `
========================================
SUPPLYGUARD AI - SYSTEM AUDIT REPORT
Format: ${format.toUpperCase()} | Type: ${type.toUpperCase()}
Generated: ${new Date().toLocaleString()}
Overall Health Index: ${stats.overallHealth}%
Critical Risks Monitored: ${stats.criticalCount}
Financial Exposure: ₹${stats.totalExposure.toLocaleString()}
========================================
Summary of active risks:
${agentEvaluations.map(e => `
- Product: ${systemData.products.find(p => p.id === e.productId)?.name}
  Risk Level: ${e.decisionResult.overallRiskLevel}
  Problem: ${e.decisionResult.recommendation.problem}
  Switching cost: ₹${e.financialResult.switchingCost.toLocaleString()}
`).join('\n')}
========================================
EOF
    `;
    const element = document.createElement("a");
    const file = new Blob([textContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `SupplyGuard_${type}_Report.${format === 'excel' ? 'csv' : 'txt'}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // --- NAVIGATION CONTROLLER ---
  if (currentPage === 'landing') {
    return (
      <div className={`min-h-screen font-sans transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
        {/* Navigation Bar */}
        <nav className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-blue-500 fill-blue-500/10" />
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">SupplyGuard<span className="text-blue-500 font-medium">AI</span></span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className="p-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setCurrentPage('login')} 
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-lg shadow-blue-500/20 transition-all active:scale-95"
            >
              Access Control Tower
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <header className="max-w-6xl mx-auto px-6 py-20 text-center relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-400 font-medium text-xs mb-8 border border-blue-500/20 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen Supply Chain Intelligence
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto mb-6 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 dark:from-white dark:via-blue-400 dark:to-white bg-clip-text text-transparent">
            Autonomous Multi-Agent Crisis Control Platform
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Not a chatbot. SupplyGuard AI orchestrates a swarm of 7 AI Agents monitoring weather, logistics, spot pricing, and warehouse buffers to proactively safeguard your operations.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <button 
              onClick={() => setCurrentPage('login')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-xl shadow-blue-500/30 flex items-center justify-center gap-2 group transition-all"
            >
              Launch Platform Demo <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 font-semibold transition-all text-center"
            >
              Explore AI Agents
            </a>
          </div>
        </header>

        {/* Brand Showcase Widgets */}
        <section className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center border-y border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30">
          <div>
            <p className="text-3xl font-extrabold text-blue-500">7</p>
            <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Specialized AI Agents</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-blue-500">&lt; 350ms</p>
            <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Reasoning Latency</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-blue-500">24/7</p>
            <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Autonomous Surveillance</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-blue-500">100%</p>
            <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Decisions Explained</p>
          </div>
        </section>

        {/* Agent Cards Section */}
        <section id="features" className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">Inside the Multi-Agent Control Core</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Our 7 proprietary AI agents work concurrently to prevent stock-outs, mitigate weather damage, and optimize procurement rates.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Agent 1 */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/40 hover:scale-[1.02] transition-all">
              <Cpu className="w-10 h-10 text-blue-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">1. Supplier Risk Agent</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Audits supplier manufacturing capacities, quality ratings, delivery timetables, and overall creditworthiness score.
              </p>
            </div>
            {/* Agent 2 */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/40 hover:scale-[1.02] transition-all">
              <Box className="w-10 h-10 text-emerald-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">2. Inventory Agent</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Tracks depletion trends, safety stock violations, warehouse volume capacities, and issues immediate auto-reorder levels.
              </p>
            </div>
            {/* Agent 3 */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/40 hover:scale-[1.02] transition-all">
              <AlertTriangle className="w-10 h-10 text-yellow-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">3. Weather Agent</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Gathers Doppler storm updates, flood alerts, hurricanes, and heavy winter freezes to flag regional delays before shipments leave.
              </p>
            </div>
            {/* Agent 4 */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/40 hover:scale-[1.02] transition-all">
              <Ship className="w-10 h-10 text-indigo-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">4. Logistics Agent</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Analyzes shipping routes, port gridlocks, and air corridor speeds to propose fast alternative intermodal freight routes.
              </p>
            </div>
            {/* Agent 5 */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/40 hover:scale-[1.02] transition-all">
              <TrendingUp className="w-10 h-10 text-pink-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">5. Market Intelligence Agent</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Watches spot pricing, raw metals volatility, and supplier capacities to capture bulk-buy discounts and ideal buying windows.
              </p>
            </div>
            {/* Agent 6 */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/30 dark:bg-slate-900/40 hover:scale-[1.02] transition-all">
              <DollarSign className="w-10 h-10 text-purple-500 mb-4" />
              <h3 className="text-xl font-bold mb-2">6. Financial Impact Agent</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Models factory idle costs, delay fees, freight surges, and supplier switching premiums to provide clear cost-benefit metrics.
              </p>
            </div>
          </div>
          
          <div className="mt-12 text-center">
            <div className="inline-block p-6 rounded-2xl border border-blue-500/20 bg-blue-500/5 max-w-2xl mx-auto">
              <p className="text-lg font-bold flex items-center justify-center gap-2 text-blue-400 mb-2">
                <Shield className="w-5 h-5" /> Master Agent orchestration
              </p>
              <p className="text-sm text-slate-400">
                All 6 specialized agents stream their data directly into the <strong>Decision Agent</strong>, which computes final confidence matrices and compiles executive response plans.
              </p>
            </div>
          </div>
        </section>
        
        {/* Footer */}
        <footer className="py-12 border-t border-slate-200 dark:border-slate-900 text-center text-slate-500 text-xs">
          <p>&copy; 2026 SupplyGuard AI Inc. All rights reserved. Powered by Google Antigravity & Gemini Cognitive Architecture.</p>
        </footer>
      </div>
    );
  }

  if (currentPage === 'login') {
    return (
      <div className={`min-h-screen flex items-center justify-center font-sans ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
        <div className="w-full max-w-md p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <Shield className="w-8 h-8 text-white" />
          </div>
          
          <div className="text-center mt-6 mb-8">
            <h2 className="text-2xl font-bold">SupplyGuard AI</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Log into the Enterprise Crisis Control Tower</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); setCurrentPage('dashboard'); setShowOnboarding(true); }} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Corporate Email Address</label>
              <input 
                type="email" 
                defaultValue="ops-manager@fortune500.com" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white font-medium"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Verification Key / Password</label>
              <input 
                type="password" 
                defaultValue="••••••••••••" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                required
              />
            </div>

            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span>Keep active session</span>
              </label>
              <a href="#" className="text-blue-500 hover:underline">Request hardware token</a>
            </div>

            <button 
              type="submit" 
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold tracking-wide transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]"
            >
              Sign In to Control Tower
            </button>
          </form>

          <div className="relative my-6 text-center">
            <hr className="border-slate-200 dark:border-slate-800" />
            <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 text-xs bg-white dark:bg-slate-900 text-slate-400 font-semibold uppercase tracking-wider">or SSO federated access</span>
          </div>

          <button 
            onClick={() => { setCurrentPage('dashboard'); setShowOnboarding(true); }}
            className="w-full py-3 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-sm font-semibold transition-all"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Continue with Google OAuth
          </button>
        </div>
      </div>
    );
  }

  // --- WIDGET RENDERERS & DATA EXTRACTORS ---
  
  // Calculate specific risk level status classes
  const getRiskStatusBadge = (lvl) => {
    switch(lvl) {
      case 'Critical': return 'bg-red-500/10 text-red-500 border border-red-500/30';
      case 'Warning': return 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/30';
      default: return 'bg-green-500/10 text-green-500 border border-green-500/30';
    }
  };

  const getRiskColor = (lvl) => {
    switch(lvl) {
      case 'Critical': return 'text-red-500';
      case 'Warning': return 'text-yellow-500';
      default: return 'text-green-500';
    }
  };

  const getRiskTextBg = (lvl) => {
    switch(lvl) {
      case 'Critical': return 'bg-red-500';
      case 'Warning': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  // Pre-calculate search lists
  const filteredSuppliers = systemData.suppliers.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredInventory = systemData.products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    if (inventoryFilter === 'Low Stock') {
      return matchesSearch && p.currentStock < p.safetyStock;
    }
    if (inventoryFilter === 'Safe') {
      return matchesSearch && p.currentStock >= p.safetyStock;
    }
    return matchesSearch;
  });

  const filteredAlerts = systemData.alerts.filter(a => {
    if (alertFilter === 'All') return true;
    return a.severity === alertFilter;
  });

  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} transition-colors duration-200`}>
      {/* ONBOARDING MODAL */}
      <AnimatePresence>
        {showOnboarding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2.5 py-1 rounded-full">
                  Onboarding Tour ({onboardingStep + 1}/{onboardingSteps.length})
                </span>
                <button onClick={() => setShowOnboarding(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                {onboardingSteps[onboardingStep].title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                {onboardingSteps[onboardingStep].content}
              </p>

              <div className="flex justify-between items-center">
                <button 
                  onClick={() => setOnboardingStep(prev => Math.max(0, prev - 1))}
                  disabled={onboardingStep === 0}
                  className="px-4 py-2 text-sm font-semibold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  Previous
                </button>
                
                {onboardingStep < onboardingSteps.length - 1 ? (
                  <button 
                    onClick={() => setOnboardingStep(prev => prev + 1)}
                    className="px-5 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-lg shadow-blue-500/10"
                  >
                    Next Step
                  </button>
                ) : (
                  <button 
                    onClick={() => setShowOnboarding(false)}
                    className="px-5 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-lg shadow-emerald-500/10"
                  >
                    Begin Audit Operations
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-h-screen overflow-hidden">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col justify-between hidden md:flex">
          <div>
            <div className="p-6 flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800">
              <Shield className="w-7 h-7 text-blue-500 fill-blue-500/10" />
              <div>
                <h1 className="text-lg font-bold tracking-tight m-0 text-slate-900 dark:text-white">SupplyGuard</h1>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Agent Control Tower</span>
              </div>
            </div>

            <div className="p-4 space-y-1.5">
              <button 
                onClick={() => { setCurrentPage('dashboard'); setSearchQuery(''); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'dashboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <Layers className="w-4 h-4" /> Control Tower
              </button>

              <button 
                onClick={() => { setCurrentPage('suppliers'); setSearchQuery(''); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'suppliers' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <Users className="w-4 h-4" /> Suppliers
              </button>

              <button 
                onClick={() => { setCurrentPage('inventory'); setSearchQuery(''); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'inventory' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <Box className="w-4 h-4" /> Inventory
              </button>

              <button 
                onClick={() => { setCurrentPage('monitor'); setSearchQuery(''); }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'monitor' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <div className="flex items-center gap-3">
                  <Terminal className="w-4 h-4" /> Live AI Monitor
                </div>
                {isThinking && (
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                )}
              </button>

              <button 
                onClick={() => { setCurrentPage('alerts'); setSearchQuery(''); }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'alerts' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4" /> Alerts Center
                </div>
                {systemData.alerts.filter(a => a.status === 'Active').length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">
                    {systemData.alerts.filter(a => a.status === 'Active').length}
                  </span>
                )}
              </button>

              <button 
                onClick={() => { setCurrentPage('market'); setSearchQuery(''); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'market' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <TrendingUp className="w-4 h-4" /> Market Intelligence
              </button>

              <button 
                onClick={() => { setCurrentPage('financial'); setSearchQuery(''); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'financial' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <DollarSign className="w-4 h-4" /> Financial Exposure
              </button>

              <button 
                onClick={() => { setCurrentPage('recommendation'); setSearchQuery(''); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'recommendation' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <Sparkles className="w-4 h-4" /> Recommendations
              </button>

              <button 
                onClick={() => { setCurrentPage('reports'); setSearchQuery(''); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${currentPage === 'reports' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/15' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'}`}
              >
                <FileText className="w-4 h-4" /> Report Hub
              </button>
            </div>
          </div>

          {/* Sidebar footer */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-sm text-blue-500">
                  OM
                </div>
                <div>
                  <p className="text-xs font-bold leading-tight">Operations Lead</p>
                  <span className="text-[10px] text-slate-400">Fortune 500 Corp</span>
                </div>
              </div>
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
            <button 
              onClick={() => setCurrentPage('landing')} 
              className="w-full py-2 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold text-slate-500 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 transition-all"
            >
              Disconnect Console
            </button>
          </div>
        </aside>

        {/* MAIN BODY AREA */}
        <main className="flex-1 flex flex-col min-h-screen overflow-y-auto">
          
          {/* HEADER TOP BAR */}
          <header className="h-16 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
            {/* Page title and state indicators */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold uppercase tracking-wider text-slate-400 md:inline hidden">Monitor Node</span>
              <ChevronRight className="w-4 h-4 text-slate-400 md:inline hidden" />
              <span className="text-base font-extrabold text-slate-900 dark:text-white capitalize">{currentPage}</span>
              
              {/* Overall status dot */}
              <div className={`ml-2 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${getRiskStatusBadge(stats.criticalCount > 0 ? 'Critical' : stats.warningCount > 0 ? 'Warning' : 'Safe')}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${getRiskTextBg(stats.criticalCount > 0 ? 'Critical' : stats.warningCount > 0 ? 'Warning' : 'Safe')} animate-pulse`} />
                <span>Health Index: {stats.overallHealth}%</span>
              </div>
            </div>

            {/* Scenario Selector & Quick Simulation controls */}
            <div className="flex items-center gap-3">
              {/* Quick Simulator selectors */}
              <div className="flex items-center gap-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2 py-1 rounded-xl">
                <span className="text-[10px] uppercase font-bold text-slate-400">Active Scenario:</span>
                <select 
                  value={selectedScenario}
                  onChange={(e) => setSelectedScenario(e.target.value)}
                  className="bg-transparent text-xs font-bold text-blue-500 focus:outline-none cursor-pointer pr-4"
                >
                  <option value="baseline" className="dark:bg-slate-950">Baseline Operations</option>
                  <option value="typhoon" className="dark:bg-slate-950">Typhoon in Shenzhen Hub</option>
                  <option value="blizzard" className="dark:bg-slate-950">Winter Blizzard in Sweden</option>
                  <option value="strike" className="dark:bg-slate-950">Santiago Port Strike</option>
                  <option value="silicon" className="dark:bg-slate-950">Global Silicon Deficit</option>
                </select>
              </div>

              {/* Onboarding Trigger */}
              <button 
                onClick={() => { setOnboardingStep(0); setShowOnboarding(true); }}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 flex items-center gap-1.5 text-xs font-bold"
                title="Start Guided Tour"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden lg:inline">Tour</span>
              </button>

              <button 
                onClick={triggerThinkingCycle}
                className={`p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 text-xs font-bold shadow-lg shadow-blue-500/10 ${isThinking ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={isThinking}
              >
                <RefreshCw className={`w-4 h-4 ${isThinking ? 'animate-spin' : ''}`} />
                <span className="hidden lg:inline">Run Audit</span>
              </button>
            </div>
          </header>

          {/* ACTIVE CONTENT WORKSPACE */}
          <div className="flex-1 p-6 space-y-6">

            {/* WIDGET: IS THINKING PROGRESS ACCORDION */}
            <AnimatePresence>
              {isThinking && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border border-blue-500/30 rounded-2xl bg-blue-500/5 glow-blue"
                >
                  <div className="p-4 flex items-center justify-between border-b border-blue-500/20">
                    <div className="flex items-center gap-2 text-blue-500">
                      <Cpu className="w-5 h-5 animate-spin" />
                      <span className="text-sm font-bold uppercase tracking-wider">Multi-Agent Cognitive Thinking Cycle In Progress...</span>
                    </div>
                    <span className="text-xs font-semibold text-blue-400">{Math.round((thinkingStep / 8) * 100)}% Complete</span>
                  </div>
                  
                  {/* Thinking Steps grid visualizer */}
                  <div className="p-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 bg-slate-900/50">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <div 
                        key={index} 
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          index < thinkingStep 
                            ? 'bg-blue-500/20 border-blue-500 text-white' 
                            : index === thinkingStep 
                              ? 'bg-blue-500/10 border-blue-500/50 text-blue-300 animate-pulse scale-95' 
                              : 'bg-slate-950/40 border-slate-800 text-slate-600'
                        }`}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wider mb-1">Agent {index + 1}</p>
                        <span className="text-xs font-semibold block truncate">
                          {getAgentNameByStep(index)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Micro logs ticker */}
                  <div className="px-4 pb-4 max-h-32 overflow-y-auto font-mono text-[11px] text-slate-400 space-y-1">
                    {thinkingLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-2">
                        <span className="text-blue-500 font-bold">[{log.time}]</span>
                        <span className="text-emerald-400 font-semibold">{log.agent}:</span>
                        <span>{log.msg}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>


            {/* VIEW: CONTROL TOWER DASHBOARD */}
            {currentPage === 'dashboard' && (
              <div className="space-y-6">
                
                {/* 1. Global KPI Metrics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Card: Risk Exposure */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden">
                    <div className="space-y-1.5 z-10">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Financial Exposure</span>
                      <h3 className="text-2xl font-black text-red-500">₹{stats.totalExposure.toLocaleString()}</h3>
                      <p className="text-[11px] text-slate-400">Potential downtime loss models</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-red-500/10 text-red-500 z-10">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    {stats.totalExposure > 0 && (
                      <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 blur-2xl rounded-full" />
                    )}
                  </div>

                  {/* Card: Prevented Savings */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden">
                    <div className="space-y-1.5 z-10">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Est. Savings Pool</span>
                      <h3 className="text-2xl font-black text-emerald-500">₹{stats.potentialSavings.toLocaleString()}</h3>
                      <p className="text-[11px] text-slate-400">Preventive action gains</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-500 z-10">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    {stats.potentialSavings > 0 && (
                      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full" />
                    )}
                  </div>

                  {/* Card: Active Risk Count */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden">
                    <div className="space-y-1.5 z-10">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Monitored Corridors</span>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                        {systemData.products.length} <span className="text-xs text-slate-400 font-medium">Lines</span>
                      </h3>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500" /> {stats.criticalCount} Critical | <span className="inline-block w-2.5 h-2.5 rounded-full bg-yellow-500" /> {stats.warningCount} Warn
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-blue-500/10 text-blue-500 z-10">
                      <Layers className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Card: Active Shipments */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow relative overflow-hidden">
                    <div className="space-y-1.5 z-10">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Routes</span>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                        {systemData.routes.filter(r => r.status === 'On Time').length}/{systemData.routes.length}
                      </h3>
                      <p className="text-[11px] text-slate-400">Transit channels active</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-purple-500/10 text-purple-500 z-10">
                      <Ship className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                {/* 2. Primary Analytics Visualizations Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Recharts Area Chart for Historic Risk Levels */}
                  <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white">Supply Chain Risk Indices</h4>
                        <p className="text-xs text-slate-400">Monthly aggregate risk volatility tracking</p>
                      </div>
                      <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md">Live Forecast</span>
                    </div>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={systemData.riskScoreHistory} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                          <Tooltip 
                            contentStyle={{ 
                              background: isDarkMode ? '#0f172a' : '#ffffff', 
                              border: isDarkMode ? '1px solid #334155' : '1px solid #cbd5e1',
                              borderRadius: '8px',
                              color: isDarkMode ? '#ffffff' : '#000000'
                            }} 
                          />
                          <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#riskGrad)" name="Risk Score Index" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Recharts Pie Chart for Route Split */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white">Risk Exposure Breakdown</h4>
                      <p className="text-xs text-slate-400">Total lines risk segmenting</p>
                    </div>
                    <div className="h-56 flex items-center justify-center relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Critical', value: stats.criticalCount, color: '#ef4444' },
                              { name: 'Warning', value: stats.warningCount, color: '#eab308' },
                              { name: 'Safe', value: systemData.products.length - (stats.criticalCount + stats.warningCount), color: '#10b981' }
                            ].filter(s => s.value > 0)}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {/* Color mapping */}
                            {[
                              { name: 'Critical', value: stats.criticalCount, color: '#ef4444' },
                              { name: 'Warning', value: stats.warningCount, color: '#eab308' },
                              { name: 'Safe', value: systemData.products.length - (stats.criticalCount + stats.warningCount), color: '#10b981' }
                            ].filter(s => s.value > 0).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-3xl font-extrabold">{stats.overallHealth}%</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Health Index</span>
                      </div>
                    </div>
                    <div className="flex justify-center gap-4 text-xs font-semibold">
                      <div className="flex items-center gap-1.5 text-red-500">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Critical ({stats.criticalCount})
                      </div>
                      <div className="flex items-center gap-1.5 text-yellow-500">
                        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> Warning ({stats.warningCount})
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-500">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Safe ({systemData.products.length - stats.criticalCount - stats.warningCount})
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Lower Row: Live Alerts Stream & Active Decisional Summaries */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Live Alerts panel */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white">Active Global Alert Feeds</h4>
                        <p className="text-xs text-slate-400">Triggered autonomously by agent core</p>
                      </div>
                      <button 
                        onClick={() => setCurrentPage('alerts')}
                        className="text-xs font-bold text-blue-500 hover:underline flex items-center gap-1"
                      >
                        Alerts Center <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                      {systemData.alerts.length === 0 ? (
                        <p className="text-sm text-slate-400 text-center py-10">No active alerts recorded.</p>
                      ) : (
                        systemData.alerts.map(alert => (
                          <div 
                            key={alert.id}
                            className={`p-3.5 rounded-xl border flex gap-3 text-xs ${
                              alert.severity === 'Critical' 
                                ? 'bg-red-500/5 border-red-500/20' 
                                : alert.severity === 'Warning' 
                                  ? 'bg-yellow-500/5 border-yellow-500/20' 
                                  : 'bg-blue-500/5 border-blue-500/20'
                            }`}
                          >
                            <div className="mt-0.5">
                              {alert.severity === 'Critical' ? <AlertCircle className="w-4.5 h-4.5 text-red-500" /> : alert.severity === 'Warning' ? <AlertTriangle className="w-4.5 h-4.5 text-yellow-500" /> : <Info className="w-4.5 h-4.5 text-blue-500" />}
                            </div>
                            <div className="flex-1 space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="font-extrabold text-slate-900 dark:text-white">{alert.title}</span>
                                <span className="text-[10px] text-slate-400">{alert.timestamp}</span>
                              </div>
                              <p className="text-slate-600 dark:text-slate-400 leading-normal">{alert.message}</p>
                              <div className="flex justify-between items-center text-[10px] pt-1">
                                <span className="font-semibold text-blue-400">Source: {alert.source}</span>
                                <span className={`px-2 py-0.5 rounded-md font-bold ${
                                  alert.status === 'Active' ? 'bg-red-500/10 text-red-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                                }`}>{alert.status}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Active Agent Decisions Widget */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white">Cognitive Decisions Pipeline</h4>
                        <p className="text-xs text-slate-400">Aggregated recommendations by the Decision Agent</p>
                      </div>
                      <button 
                        onClick={() => setCurrentPage('recommendation')}
                        className="text-xs font-bold text-blue-500 hover:underline flex items-center gap-1"
                      >
                        Recommendation Center <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                      {agentEvaluations.map(evalResult => {
                        const product = systemData.products.find(p => p.id === evalResult.productId);
                        const dec = evalResult.decisionResult;
                        return (
                          <div 
                            key={evalResult.productId}
                            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 space-y-2 flex flex-col justify-between"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <h5 className="font-extrabold text-sm text-slate-900 dark:text-white">{product?.name}</h5>
                                <p className="text-[10px] text-slate-400">SKU: {product?.sku}</p>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${getRiskStatusBadge(dec.overallRiskLevel)}`}>
                                Risk: {dec.overallRiskLevel}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {dec.executiveSummary}
                            </p>

                            <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800 text-[10px] font-semibold text-slate-500">
                              <span>Confidence Score: {dec.confidenceScore}%</span>
                              <span className="text-blue-500 hover:underline flex items-center gap-0.5 cursor-pointer" onClick={() => setCurrentPage('recommendation')}>
                                View Full Advice <ChevronRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

              </div>
            )}


            {/* VIEW: SUPPLIER MANAGEMENT */}
            {currentPage === 'suppliers' && (
              <div className="space-y-6">
                
                {/* Dashboard Controls Row */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search suppliers by category, tag..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      setSupplierForm({ name: '', location: '', category: 'Semiconductors', score: 85, capacity: 90, status: 'Normal', contact: '', notes: '' });
                      setShowAddSupplierModal(true);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/15"
                  >
                    <Plus className="w-4 h-4" /> Add Enterprise Supplier
                  </button>
                </div>

                {/* Suppliers grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredSuppliers.map(supplier => {
                    const supRoute = systemData.routes.find(r => r.supplierId === supplier.id);
                    const runAgent = runSupplierRiskAgent(supplier, systemData.routes, systemData.products[0]);
                    
                    return (
                      <div 
                        key={supplier.id}
                        className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between gap-5 relative overflow-hidden"
                      >
                        {/* Status bar glow */}
                        {supplier.status === 'Offline' && <div className="absolute top-0 left-0 right-0 h-1 bg-red-500" />}
                        {supplier.status === 'Delayed' && <div className="absolute top-0 left-0 right-0 h-1 bg-yellow-500" />}
                        
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                                {supplier.name}
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  supplier.status === 'Normal' ? 'bg-green-500/10 text-green-500' : supplier.status === 'Delayed' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'
                                }`}>
                                  {supplier.status}
                                </span>
                              </h4>
                              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3.5 h-3.5" /> {supplier.location}
                              </p>
                            </div>
                            
                            <div className="text-right">
                              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Risk Score</span>
                              <span className={`text-base font-extrabold ${getRiskColor(runAgent.riskLevel)}`}>
                                {runAgent.riskScore} ({runAgent.riskLevel})
                              </span>
                            </div>
                          </div>

                          {/* Detail specs grid */}
                          <div className="grid grid-cols-3 gap-4 py-3 border-y border-slate-100 dark:border-slate-800/80 text-xs">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Material Group</span>
                              <span className="font-bold text-slate-800 dark:text-slate-200">{supplier.category}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Quality Rating</span>
                              <span className="font-bold text-slate-800 dark:text-slate-200">{supplier.score}/100</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Prod. Capacity</span>
                              <span className="font-bold text-slate-800 dark:text-slate-200">{supplier.capacity}%</span>
                            </div>
                          </div>

                          {/* Shipping routes details */}
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">Freight Carrier Details</span>
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-semibold">{supRoute ? `${supRoute.carrier} (${supRoute.transitMode})` : 'No route configured'}</span>
                              <span className="text-slate-400">{supRoute ? `Transit: ${supRoute.averageTransitDays}d (+${supRoute.delayDays}d delay)` : ''}</span>
                            </div>
                          </div>

                          {/* Agent opinion summary */}
                          {runAgent.reasons.length > 0 && (
                            <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/10 text-xs text-red-400/90 leading-relaxed">
                              <strong>Supplier Risk Agent Warnings:</strong>
                              <ul className="list-disc pl-4 mt-1 space-y-0.5">
                                {runAgent.reasons.map((r, idx) => <li key={idx}>{r}</li>)}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Actions buttons */}
                        <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800/80 pt-4">
                          <span className="text-[10px] font-mono text-slate-400">{supplier.contact}</span>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => {
                                setSupplierForm(supplier);
                                setShowEditSupplierModal(supplier.id);
                              }}
                              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
                              title="Edit Supplier Specifications"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteSupplier(supplier.id)}
                              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 text-slate-500 dark:text-slate-300"
                              title="Dismantle Supplier Relationship"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}


            {/* VIEW: INVENTORY MANAGEMENT */}
            {currentPage === 'inventory' && (
              <div className="space-y-6">
                
                {/* Filters and Add Controls */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        placeholder="Search product inventory..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-semibold"
                      />
                    </div>
                    
                    {/* Inventory warning filter */}
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1.5 rounded-xl">
                      <button 
                        onClick={() => setInventoryFilter('All')} 
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${inventoryFilter === 'All' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        All
                      </button>
                      <button 
                        onClick={() => setInventoryFilter('Low Stock')} 
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${inventoryFilter === 'Low Stock' ? 'bg-yellow-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                      >
                        Low Stock
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      setInventoryForm({ name: '', sku: '', currentStock: 1000, dailyConsumption: 100, safetyStock: 1200, reorderQty: 2000, pricePerUnit: 800, supplierId: systemData.suppliers[0]?.id || 'sup-1', warehouseId: 'wh-1' });
                      setShowAddInventoryModal(true);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/15"
                  >
                    <Plus className="w-4 h-4" /> Add Product SKU
                  </button>
                </div>

                {/* Inventory Table Container */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                          <th className="p-4">SKU / Product Details</th>
                          <th className="p-4">Current Stock</th>
                          <th className="p-4">Safety Margin</th>
                          <th className="p-4">Daily Draw</th>
                          <th className="p-4">Downtime Date Predict</th>
                          <th className="p-4">Reorder Level</th>
                          <th className="p-4">Unit Value</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                        {filteredInventory.map(product => {
                          const inventoryAgent = runInventoryAgent(product);
                          const isLow = product.currentStock < product.safetyStock;
                          
                          return (
                            <tr key={product.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-800/10">
                              <td className="p-4">
                                <span className="block font-extrabold text-sm text-slate-900 dark:text-white">{product.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono">SKU: {product.sku}</span>
                              </td>
                              <td className="p-4">
                                <span className={`block font-black ${isLow ? 'text-yellow-500' : 'text-slate-800 dark:text-slate-100'}`}>
                                  {product.currentStock.toLocaleString()} units
                                </span>
                              </td>
                              <td className="p-4">
                                <span className="block text-slate-500">{product.safetyStock.toLocaleString()} units</span>
                              </td>
                              <td className="p-4">
                                <span className="block text-slate-500">{product.dailyConsumption} / day</span>
                              </td>
                              <td className="p-4">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block ${
                                  inventoryAgent.daysRemaining <= 7 ? 'bg-red-500/10 text-red-500' : inventoryAgent.daysRemaining <= 15 ? 'bg-yellow-500/10 text-yellow-500' : 'bg-green-500/10 text-green-500'
                                }`}>
                                  {inventoryAgent.daysRemaining} Production Days
                                </span>
                              </td>
                              <td className="p-4 text-slate-500">
                                {product.reorderQty.toLocaleString()} units
                              </td>
                              <td className="p-4 text-slate-500">
                                ₹{product.pricePerUnit.toLocaleString()}
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex gap-2 justify-end">
                                  <button 
                                    onClick={() => {
                                      setInventoryForm(product);
                                      setShowEditInventoryModal(product.id);
                                    }}
                                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
                                    title="Edit Product specs"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteInventory(product.id)}
                                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 text-slate-500 dark:text-slate-300"
                                    title="Delete Product spec"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}


            {/* VIEW: LIVE MONITOR */}
            {currentPage === 'monitor' && (
              <div className="space-y-6">
                
                {/* Monitor description banner */}
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-slate-900 dark:text-white">Real-Time Cognitive Logic Console</h4>
                    <p className="text-xs text-slate-400">Watch the step-by-step reasoning cycle as AI agents calculate supply risks.</p>
                  </div>
                  <button 
                    onClick={triggerThinkingCycle}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/15"
                  >
                    Simulate New Audit Cycle
                  </button>
                </div>

                {/* Console output display */}
                <div className="p-6 rounded-2xl border border-slate-800 bg-slate-950 font-mono text-xs text-slate-300 min-h-[400px] shadow-2xl relative">
                  <div className="absolute top-4 right-4 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold font-sans">Stream Active</span>
                  </div>

                  <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-2">
                    <div className="text-slate-500 border-b border-slate-900 pb-2">
                      <p>SYSTEM INITIALIZATION - CONSOLE INTERFACE V3.12</p>
                      <p>COGNITIVE HARDWARE: Google Antigravity & Gemini Cognitive Hub</p>
                      <p>------------------------------------------------------------</p>
                    </div>

                    {thinkingLogs.length === 0 ? (
                      <div className="text-center py-20 text-slate-600 font-sans">
                        <Terminal className="w-12 h-12 mx-auto mb-4 opacity-40 text-blue-500" />
                        <p className="font-bold">Console Silent.</p>
                        <p className="text-xs">No active audits running. Click "Simulate New Audit Cycle" to stream logs.</p>
                      </div>
                    ) : (
                      thinkingLogs.map((log, index) => (
                        <div key={index} className="space-y-1 border-l-2 border-slate-800 pl-4 py-1">
                          <div className="flex items-center gap-2">
                            <span className="text-blue-500 font-bold">[{log.time}]</span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-blue-400 font-sans">{log.agent}</span>
                          </div>
                          <p className="text-slate-100">{log.msg}</p>
                        </div>
                      ))
                    )}

                    {isThinking && (
                      <div className="flex items-center gap-2 text-blue-400 animate-pulse pt-4">
                        <span>&gt; Thinking...</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}


            {/* VIEW: ALERTS CENTER */}
            {currentPage === 'alerts' && (
              <div className="space-y-6">
                
                {/* Severity filters bar */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    {['All', 'Critical', 'Warning', 'Info'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setAlertFilter(level)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          alertFilter === level ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>

                  <span className="text-xs text-slate-400 font-bold">
                    Active Unresolved Alerts: {systemData.alerts.filter(a => a.status === 'Active').length}
                  </span>
                </div>

                {/* Alerts Stack */}
                <div className="space-y-4">
                  {filteredAlerts.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900">
                      <CheckCircle className="w-12 h-12 mx-auto mb-3 text-emerald-500" />
                      <p className="font-bold">All corridors green.</p>
                      <p className="text-xs">No alerts matching the selected filter were detected.</p>
                    </div>
                  ) : (
                    filteredAlerts.map(alert => (
                      <div 
                        key={alert.id}
                        className={`p-6 rounded-2xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm transition-all ${
                          alert.severity === 'Critical' 
                            ? 'bg-red-500/5 border-red-500/20' 
                            : alert.severity === 'Warning' 
                              ? 'bg-yellow-500/5 border-yellow-500/20' 
                              : 'bg-blue-500/5 border-blue-500/20'
                        }`}
                      >
                        <div className="flex gap-4 items-start">
                          <div className="mt-1">
                            {alert.severity === 'Critical' ? <AlertCircle className="w-6 h-6 text-red-500" /> : alert.severity === 'Warning' ? <AlertTriangle className="w-6 h-6 text-yellow-500" /> : <Info className="w-6 h-6 text-blue-500" />}
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5">
                              <span className="font-extrabold text-sm text-slate-900 dark:text-white">{alert.title}</span>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                alert.severity === 'Critical' ? 'bg-red-500/20 text-red-400' : alert.severity === 'Warning' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400'
                              }`}>{alert.severity}</span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">{alert.message}</p>
                            <div className="flex gap-4 text-[10px] text-slate-400 font-semibold">
                              <span>Source: {alert.source}</span>
                              <span>•</span>
                              <span>Timestamp: {alert.timestamp}</span>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-3 shrink-0">
                          {alert.status === 'Active' ? (
                            <button 
                              onClick={() => {
                                setSystemData(prev => ({
                                  ...prev,
                                  alerts: prev.alerts.map(a => a.id === alert.id ? { ...a, status: 'Acknowledged' } : a)
                                }));
                              }}
                              className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300"
                            >
                              Acknowledge
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-emerald-500" /> Acknowledged
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>
            )}


            {/* VIEW: MARKET INTEL */}
            {currentPage === 'market' && (
              <div className="space-y-6">
                
                {/* Title and summary info */}
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 dark:text-white mb-2">Raw Materials Commodity Spot Index</h4>
                  <p className="text-xs text-slate-400">Tracking global market supply volumes and industrial raw pricing indices.</p>
                </div>

                {/* Price trends list and Recharts visualization */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Trends List cards */}
                  <div className="space-y-4">
                    {systemData.trends.materials.map((mat, idx) => {
                      const isUp = mat.trend.toLowerCase().includes('up');
                      const isShortage = mat.availability === 'Shortage' || mat.availability === 'Tight';
                      
                      return (
                        <div 
                          key={idx}
                          className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex justify-between items-center"
                        >
                          <div className="space-y-1">
                            <span className="font-extrabold text-sm text-slate-900 dark:text-white">{mat.name}</span>
                            <div className="flex gap-2 text-[10px] font-semibold text-slate-400">
                              <span>Availability: 
                                <strong className={`ml-1 font-bold ${isShortage ? 'text-red-500' : 'text-emerald-500'}`}>
                                  {mat.availability}
                                </strong>
                              </span>
                            </div>
                          </div>

                          <div className="text-right space-y-1">
                            <span className="text-sm font-black block">₹{mat.currentPrice.toLocaleString()}</span>
                            <span className={`text-[10px] font-bold flex items-center gap-1 justify-end ${isUp ? 'text-red-500' : 'text-emerald-500'}`}>
                              {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                              {mat.trend}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Recharts chart visualization */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Silica Ore Price Index (Casting)</h4>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={systemData.trends.materials.find(m => m.name.includes('Silica'))?.history.map((price, idx) => ({ month: `M${idx+1}`, Price: price })) || []}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                          <Tooltip />
                          <Line type="monotone" dataKey="Price" stroke="#3b82f6" strokeWidth={2.5} tickLine={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                </div>

              </div>
            )}


            {/* VIEW: FINANCIAL EXPOSURE */}
            {currentPage === 'financial' && (
              <div className="space-y-6">
                
                {/* Summaries Banner */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm text-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Calculated Late Penalties</span>
                    <h3 className="text-2xl font-black text-slate-950 dark:text-white mt-1">
                      ₹{agentEvaluations.reduce((sum, e) => sum + e.financialResult.delayPenalties, 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm text-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Holding Inventory Charge</span>
                    <h3 className="text-2xl font-black text-slate-950 dark:text-white mt-1">
                      ₹{agentEvaluations.reduce((sum, e) => sum + e.financialResult.holdingCost, 0).toLocaleString()}
                    </h3>
                  </div>
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm text-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Switching Supplier Premium</span>
                    <h3 className="text-2xl font-black text-slate-950 dark:text-white mt-1">
                      ₹{agentEvaluations.reduce((sum, e) => sum + e.financialResult.switchingCost, 0).toLocaleString()}
                    </h3>
                  </div>
                </div>

                {/* Recharts Bar chart comparing Potential Loss vs Savings */}
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Product Corridor Financial Impact Modeling</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={agentEvaluations.map(e => ({
                          name: systemData.products.find(p => p.id === e.productId)?.name.substring(0, 15) + '...',
                          Exposure: e.financialResult.potentialLoss,
                          Savings: e.financialResult.estimatedSavings,
                        }))}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#e2e8f0'} />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="Exposure" fill="#ef4444" radius={[4, 4, 0, 0]} name="Financial Exposure (₹)" />
                        <Bar dataKey="Savings" fill="#10b981" radius={[4, 4, 0, 0]} name="Savings by Mitigation (₹)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>
            )}


            {/* VIEW: RECOMMENDATIONS */}
            {currentPage === 'recommendation' && (
              <div className="space-y-6">
                
                {/* Overall status block */}
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 dark:text-white mb-1">Autonomous Resolution Operations</h4>
                  <p className="text-xs text-slate-400">Select active advice cards below to resolve supply chain failures instantly.</p>
                </div>

                <div className="space-y-6">
                  {agentEvaluations.map(evalResult => {
                    const product = systemData.products.find(p => p.id === evalResult.productId);
                    const dec = evalResult.decisionResult;
                    const rec = dec.recommendation;

                    return (
                      <div 
                        key={evalResult.productId}
                        className={`p-6 rounded-3xl border ${
                          dec.overallRiskLevel === 'Critical' 
                            ? 'border-red-500/30 bg-red-500/5 shadow-red-500/5 hover:shadow-red-500/10' 
                            : dec.overallRiskLevel === 'Warning' 
                              ? 'border-yellow-500/30 bg-yellow-500/5 shadow-yellow-500/5 hover:shadow-yellow-500/10' 
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                        } border shadow-lg transition-all relative overflow-hidden`}
                      >
                        {/* Heading header banner */}
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4 pb-4 border-b border-slate-200 dark:border-slate-800/80">
                          <div>
                            <span className="text-[10px] uppercase font-black text-slate-400">Decisional Core Dispatch</span>
                            <h4 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">{product?.name}</h4>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs text-slate-400 font-semibold">Confidence Rating: {dec.confidenceScore}%</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${getRiskStatusBadge(dec.overallRiskLevel)}`}>
                              {dec.overallRiskLevel} Risk
                            </span>
                          </div>
                        </div>

                        {/* Structured Output Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
                          
                          <div className="space-y-4">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Problem Statement</span>
                              <p className="text-slate-900 dark:text-slate-100 font-bold">{rec.problem}</p>
                            </div>
                            
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Root Cause</span>
                              <p className="text-slate-600 dark:text-slate-400">{rec.cause}</p>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Calculated Evidence</span>
                              <p className="text-slate-600 dark:text-slate-400 font-mono">{rec.evidence}</p>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Financial Impact Summary</span>
                              <p className="text-red-500 font-extrabold text-sm">{rec.financialImpact}</p>
                            </div>
                          </div>

                          <div className="space-y-4 md:border-l md:border-slate-200 md:dark:border-slate-850 md:pl-6">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Recommended Response Action</span>
                              <div className="p-3 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-500 dark:text-blue-400 font-extrabold">
                                {rec.recommendedAction}
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Action Reason & Savings</span>
                              <p className="text-slate-600 dark:text-slate-400">{rec.reason}</p>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Secondary Option / Alternative Corridor</span>
                              <p className="text-slate-600 dark:text-slate-400 font-semibold">{rec.alternativeOptions}</p>
                            </div>

                            {/* Execution button simulation */}
                            {dec.overallRiskLevel !== 'Safe' && (
                              <button 
                                onClick={() => {
                                  alert("Mitigation action plan dispatched. Secondary carrier engaged, bulk purchase contract issued.");
                                  setSelectedScenario('baseline'); // resolve the crisis!
                                }}
                                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold tracking-wide text-center block shadow-lg shadow-blue-600/25 active:scale-95 transition-transform"
                              >
                                Authorize Risk Mitigation Plan
                              </button>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}


            {/* VIEW: REPORTS HUB */}
            {currentPage === 'reports' && (
              <div className="space-y-6">
                
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 dark:text-white mb-1">Audit Reports Hub</h4>
                  <p className="text-xs text-slate-400">Download formatted audits and detailed risk evaluations instantly.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Card: Executive Briefing */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <h5 className="font-extrabold text-sm text-slate-900 dark:text-white">Executive Operations Report</h5>
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">PDF Format</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Comprehensive summary of supplier networks, active blizzards or strikes, inventory shortages, and total calculated financial exposure metrics.
                    </p>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-[10px] text-slate-400">Size: ~45 KB</span>
                      <button 
                        onClick={() => downloadReport('pdf', 'executive')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Download PDF
                      </button>
                    </div>
                  </div>

                  {/* Card: Financial Excel Datasheet */}
                  <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
                        <BarChart2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h5 className="font-extrabold text-sm text-slate-900 dark:text-white">Mitigation Savings Spreadsheet</h5>
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">CSV / Excel Format</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Spreadsheet detailing each monitored product SKU's holding costs, supplier switching premium expenses, late penalties, and estimated savings.
                    </p>
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-[10px] text-slate-400">Size: ~12 KB</span>
                      <button 
                        onClick={() => downloadReport('excel', 'financial')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> Download CSV
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>

          {/* Footer inside content area */}
          <footer className="py-6 border-t border-slate-200 dark:border-slate-900 text-center text-slate-500 text-[10px] mt-auto">
            <p>SupplyGuard AI Systems Corp • Local Console Sandbox Node</p>
          </footer>
        </main>

      </div>

      {/* --- ADD/EDIT DIALOGS (MODALS) --- */}
      
      {/* 1. Modal: Add Supplier */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h4 className="font-extrabold text-slate-900 dark:text-white">Add Enterprise Supplier</h4>
              <button onClick={() => setShowAddSupplierModal(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddSupplier} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Supplier Name</label>
                  <input 
                    type="text" 
                    value={supplierForm.name} 
                    onChange={e => setSupplierForm({...supplierForm, name: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    placeholder="e.g. Apex Electronics"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Location</label>
                  <input 
                    type="text" 
                    value={supplierForm.location} 
                    onChange={e => setSupplierForm({...supplierForm, location: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    placeholder="e.g. Shenzhen, China"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Material Category</label>
                  <select 
                    value={supplierForm.category}
                    onChange={e => setSupplierForm({...supplierForm, category: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="Semiconductors">Semiconductors</option>
                    <option value="Lithium Batteries">Lithium Batteries</option>
                    <option value="Alloy Casings">Alloy Casings</option>
                    <option value="Plastic Housings">Plastic Housings</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Contact Email</label>
                  <input 
                    type="email" 
                    value={supplierForm.contact} 
                    onChange={e => setSupplierForm({...supplierForm, contact: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    placeholder="e.g. contact@apex.com"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Quality Score (0-100)</label>
                  <input 
                    type="number" 
                    value={supplierForm.score} 
                    onChange={e => setSupplierForm({...supplierForm, score: e.target.value})}
                    min="0" max="100"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Capacity (0-100%)</label>
                  <input 
                    type="number" 
                    value={supplierForm.capacity} 
                    onChange={e => setSupplierForm({...supplierForm, capacity: e.target.value})}
                    min="0" max="100"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-slate-400">Notes / Performance Log</label>
                <textarea 
                  value={supplierForm.notes} 
                  onChange={e => setSupplierForm({...supplierForm, notes: e.target.value})}
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                  rows="2"
                  placeholder="Primary supplier for microprocessors..."
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/10"
              >
                Register Supplier Corridor
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal: Edit Supplier */}
      {showEditSupplierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h4 className="font-extrabold text-slate-900 dark:text-white">Modify Supplier Corridor</h4>
              <button onClick={() => setShowEditSupplierModal(null)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditSupplierSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Supplier Name</label>
                  <input 
                    type="text" 
                    value={supplierForm.name} 
                    onChange={e => setSupplierForm({...supplierForm, name: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Location</label>
                  <input 
                    type="text" 
                    value={supplierForm.location} 
                    onChange={e => setSupplierForm({...supplierForm, location: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Status</label>
                  <select 
                    value={supplierForm.status}
                    onChange={e => setSupplierForm({...supplierForm, status: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="Normal">Normal operations</option>
                    <option value="Delayed">Delayed output</option>
                    <option value="Offline">Offline / Halted</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Active Weather Event</label>
                  <input 
                    type="text" 
                    value={supplierForm.activeWeatherEvent || ''} 
                    onChange={e => setSupplierForm({...supplierForm, activeWeatherEvent: e.target.value || null})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    placeholder="e.g. Typhoon, Blizzard or empty"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400 font-semibold text-slate-400">Quality Score (0-100)</label>
                  <input 
                    type="number" 
                    value={supplierForm.score} 
                    onChange={e => setSupplierForm({...supplierForm, score: Number(e.target.value)})}
                    min="0" max="100"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-855 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Capacity (0-100%)</label>
                  <input 
                    type="number" 
                    value={supplierForm.capacity} 
                    onChange={e => setSupplierForm({...supplierForm, capacity: Number(e.target.value)})}
                    min="0" max="100"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-855 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg"
              >
                Apply Corridor Updates
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Modal: Add Inventory */}
      {showAddInventoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h4 className="font-extrabold text-slate-900 dark:text-white">Register Product SKU</h4>
              <button onClick={() => setShowAddInventoryModal(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddInventory} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Product Name</label>
                  <input 
                    type="text" 
                    value={inventoryForm.name} 
                    onChange={e => setInventoryForm({...inventoryForm, name: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    placeholder="e.g. AI micro-processor"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">SKU Code</label>
                  <input 
                    type="text" 
                    value={inventoryForm.sku} 
                    onChange={e => setInventoryForm({...inventoryForm, sku: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    placeholder="SG-MCU-99"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Stock Count</label>
                  <input 
                    type="number" 
                    value={inventoryForm.currentStock} 
                    onChange={e => setInventoryForm({...inventoryForm, currentStock: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Safety Reserve</label>
                  <input 
                    type="number" 
                    value={inventoryForm.safetyStock} 
                    onChange={e => setInventoryForm({...inventoryForm, safetyStock: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Daily Demand</label>
                  <input 
                    type="number" 
                    value={inventoryForm.dailyConsumption} 
                    onChange={e => setInventoryForm({...inventoryForm, dailyConsumption: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Assigned Supplier</label>
                  <select 
                    value={inventoryForm.supplierId}
                    onChange={e => setInventoryForm({...inventoryForm, supplierId: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                  >
                    {systemData.suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 text-slate-400 font-semibold text-slate-400">Unit Price (₹)</label>
                  <input 
                    type="number" 
                    step="1"
                    value={inventoryForm.pricePerUnit} 
                    onChange={e => setInventoryForm({...inventoryForm, pricePerUnit: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg"
              >
                Register Product SKU
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal: Edit Inventory */}
      {showEditInventoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h4 className="font-extrabold text-slate-900 dark:text-white">Modify Product SKU</h4>
              <button onClick={() => setShowEditInventoryModal(null)} className="text-slate-400 hover:text-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleEditInventorySubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400 font-semibold text-slate-400">Product Name</label>
                  <input 
                    type="text" 
                    value={inventoryForm.name} 
                    onChange={e => setInventoryForm({...inventoryForm, name: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">SKU Code</label>
                  <input 
                    type="text" 
                    value={inventoryForm.sku} 
                    onChange={e => setInventoryForm({...inventoryForm, sku: e.target.value})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block mb-1 text-slate-400">Stock Count</label>
                  <input 
                    type="number" 
                    value={inventoryForm.currentStock} 
                    onChange={e => setInventoryForm({...inventoryForm, currentStock: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400 font-semibold text-slate-400">Safety Reserve</label>
                  <input 
                    type="number" 
                    value={inventoryForm.safetyStock} 
                    onChange={e => setInventoryForm({...inventoryForm, safetyStock: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400">Daily Demand</label>
                  <input 
                    type="number" 
                    value={inventoryForm.dailyConsumption} 
                    onChange={e => setInventoryForm({...inventoryForm, dailyConsumption: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg"
              >
                Apply SKU Modifications
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
