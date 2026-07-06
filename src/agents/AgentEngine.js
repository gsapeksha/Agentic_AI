// SupplyGuard AI Multi-Agent Control Tower Engine

// --- INITIAL STATE / DATABASE ---
export const initialSuppliers = [
  {
    id: "sup-1",
    name: "Apex Electronics Corp",
    location: "Shenzhen, China",
    category: "Semiconductors",
    score: 88,
    capacity: 95, // %
    status: "Normal", // Normal, Delayed, Offline
    contact: "sales@apexelectronics.com",
    activeWeatherEvent: null,
    notes: "Primary supplier for Microprocessors. High quality, moderate lead time.",
  },
  {
    id: "sup-2",
    name: "LithiumTech Energies",
    location: "Santiago, Chile",
    category: "Lithium Batteries",
    score: 92,
    capacity: 90,
    status: "Normal",
    contact: "procurement@lithiumtech.cl",
    activeWeatherEvent: null,
    notes: "Sole source for standard battery modules. Sensitive to port strikes.",
  },
  {
    id: "sup-3",
    name: "Nordic Precision Casting",
    location: "Gothenburg, Sweden",
    category: "Alloy Casings",
    score: 74,
    capacity: 65,
    status: "Delayed",
    contact: "h.larsson@nordiccasting.se",
    activeWeatherEvent: "Heavy Blizzard",
    notes: "Suffering from raw silica shortages and severe winter storms.",
  },
  {
    id: "sup-4",
    name: "Pacific Heavy Polymers",
    location: "Kaohsiung, Taiwan",
    category: "Plastic Housings",
    score: 95,
    capacity: 100,
    status: "Normal",
    contact: "contact@pacificpolymers.tw",
    activeWeatherEvent: null,
    notes: "Extremely reliable supplier. Low price-point.",
  },
  {
    id: "sup-5",
    name: "Austin Advanced Circuitry",
    location: "Austin, Texas, USA",
    category: "PCB Boards",
    score: 85,
    capacity: 80,
    status: "Normal",
    contact: "contact@austincircuitry.com",
    activeWeatherEvent: null,
    notes: "Domestic backup option for custom printed circuit boards. Premium price.",
  }
];

export const initialProducts = [
  {
    id: "prod-1",
    name: "AI Micro-Controller Node",
    sku: "SG-MCU-402",
    currentStock: 4200,
    dailyConsumption: 350,
    safetyStock: 2500,
    reorderQty: 5000,
    pricePerUnit: 1040,
    supplierId: "sup-1",
    warehouseId: "wh-1",
  },
  {
    id: "prod-2",
    name: "High-Density Lithium Pack",
    sku: "SG-BAT-990",
    currentStock: 1200,
    dailyConsumption: 120,
    safetyStock: 1500,
    reorderQty: 2500,
    pricePerUnit: 7100,
    supplierId: "sup-2",
    warehouseId: "wh-1",
  },
  {
    id: "prod-3",
    name: "Molded Alloy Housing (Medium)",
    sku: "SG-HSG-301",
    currentStock: 950,
    dailyConsumption: 150,
    safetyStock: 1800,
    reorderQty: 3000,
    pricePerUnit: 1830,
    supplierId: "sup-3",
    warehouseId: "wh-2",
  },
  {
    id: "prod-4",
    name: "Reinforced Polymer Chassis",
    sku: "SG-CHA-112",
    currentStock: 8900,
    dailyConsumption: 400,
    safetyStock: 3000,
    reorderQty: 6000,
    pricePerUnit: 570,
    supplierId: "sup-4",
    warehouseId: "wh-2",
  }
];

export const initialWarehouses = [
  {
    id: "wh-1",
    name: "GigaCenter West Coast",
    location: "Oakland, California, USA",
    capacity: 25000, // units
    currentOccupancy: 12500,
    safetyLevel: 75,
  },
  {
    id: "wh-2",
    name: "EuroHub Logistics",
    location: "Rotterdam, Netherlands",
    capacity: 40000,
    currentOccupancy: 28000,
    safetyLevel: 80,
  }
];

export const initialRoutes = [
  {
    id: "route-1",
    supplierId: "sup-1",
    warehouseId: "wh-1",
    origin: "Shenzhen Port",
    destination: "Port of Oakland",
    transitMode: "Sea",
    delayDays: 2,
    status: "Congested",
    averageTransitDays: 18,
    carrier: "Pacific Ocean Lines Inc",
  },
  {
    id: "route-2",
    supplierId: "sup-2",
    warehouseId: "wh-1",
    origin: "Valparaiso Port",
    destination: "Port of Oakland",
    transitMode: "Sea",
    delayDays: 0,
    status: "On Time",
    averageTransitDays: 22,
    carrier: "Southern Star Carriers",
  },
  {
    id: "route-3",
    supplierId: "sup-3",
    warehouseId: "wh-2",
    origin: "Gothenburg Rail Yard",
    destination: "Rotterdam Eurohub",
    transitMode: "Road",
    delayDays: 7,
    status: "Disrupted",
    averageTransitDays: 4,
    carrier: "ScanExpress Logistics",
  },
  {
    id: "route-4",
    supplierId: "sup-4",
    warehouseId: "wh-2",
    origin: "Kaohsiung Port",
    destination: "Rotterdam Eurohub",
    transitMode: "Sea",
    delayDays: 0,
    status: "On Time",
    averageTransitDays: 28,
    carrier: "Globetrotter Cargo",
  }
];

export const initialMarketTrends = {
  materials: [
    {
      name: "Semiconductor Wafers",
      currentPrice: 205, // INR per unit
      history: [175, 180, 184, 196, 192, 200, 213, 209, 207, 202, 203, 205],
      trend: "Upward",
      availability: "Moderate",
    },
    {
      name: "Battery-Grade Lithium",
      currentPrice: 1235, // INR per kg
      history: [935, 960, 1000, 1070, 1125, 1175, 1250, 1270, 1245, 1220, 1225, 1235],
      trend: "Stable High",
      availability: "Tight",
    },
    {
      name: "Silica Ore (Castings)",
      currentPrice: 71,
      history: [54, 57, 58, 60, 63, 66, 68, 73, 72, 71, 70, 71],
      trend: "Upward",
      availability: "Shortage",
    },
    {
      name: "Polymer Compounds",
      currentPrice: 96,
      history: [104, 103, 100, 99, 97, 96, 95, 96, 97, 96, 96, 96],
      trend: "Downward",
      availability: "Abundant",
    }
  ]
};

// --- AGENT IMPLEMENTATIONS ---

// 1. Supplier Risk Agent
export function runSupplierRiskAgent(supplier, routes, product) {
  let score = 0;
  let reasons = [];
  
  // Rule A: Capacity and Base Score
  if (supplier.score < 80) {
    score += 30;
    reasons.push(`Supplier rating is substandard (${supplier.score}/100).`);
  }
  if (supplier.capacity < 75) {
    score += 25;
    reasons.push(`Active production capacity is constrained at ${supplier.capacity}%.`);
  }
  
  // Rule B: Status anomalies
  if (supplier.status === "Delayed") {
    score += 40;
    reasons.push("Supplier has reported delayed processing cycles.");
  } else if (supplier.status === "Offline") {
    score += 70;
    reasons.push("Supplier facility is offline/non-operational.");
  }
  
  // Rule C: Routes check
  const route = routes.find(r => r.supplierId === supplier.id);
  if (route && route.delayDays > 3) {
    score += 20;
    reasons.push(`Active freight delay of ${route.delayDays} days detected on route.`);
  }

  let riskLevel = "Low";
  if (score >= 60) riskLevel = "Critical";
  else if (score >= 25) riskLevel = "Warning";

  return {
    agent: "Supplier Risk Agent",
    status: "Completed",
    riskScore: score,
    riskLevel,
    reasons,
    evidence: `Rating: ${supplier.score}/100, Capacity: ${supplier.capacity}%, Facility Status: ${supplier.status}.`
  };
}

// 2. Inventory Agent
export function runInventoryAgent(product, dailyConsumption = null) {
  const consumption = dailyConsumption || product.dailyConsumption;
  const daysRemaining = Math.max(0, Math.floor(product.currentStock / consumption));
  
  let riskLevel = "Safe";
  let reason = "Inventory levels are healthy and exceed safety thresholds.";
  let action = "Hold - Maintain current dispatch schedule.";
  
  if (daysRemaining <= 0) {
    riskLevel = "Critical";
    reason = `Inventory depleted. Production line has halted.`;
    action = `IMMEDIATE REORDER: Dispatch emergency shipment of ${product.reorderQty} units.`;
  } else if (product.currentStock < product.safetyStock * 0.5) {
    riskLevel = "Critical";
    reason = `Severe inventory stock-out warning. Current stock (${product.currentStock}) is less than 50% of safety reserves (${product.safetyStock}).`;
    action = `EXPEDITED REORDER: Issue purchase order of ${product.reorderQty} units with air-freight option.`;
  } else if (product.currentStock < product.safetyStock) {
    riskLevel = "Warning";
    reason = `Inventory fell below safety stock limits. Current: ${product.currentStock} units. Safety Target: ${product.safetyStock} units.`;
    action = `Standard Reorder: Queue order of ${product.reorderQty} units.`;
  } else if (product.currentStock > product.safetyStock * 3) {
    riskLevel = "Safe"; // But flag overstock
    reason = `Overstock detected. Warehouse holding costs are high. Current stock lasts ${daysRemaining} days.`;
    action = `Pause Orders: Suspend active reorders until inventory falls below ${product.safetyStock * 2} units.`;
  }

  return {
    agent: "Inventory Agent",
    status: "Completed",
    stock: product.currentStock,
    safetyStock: product.safetyStock,
    dailyConsumption: consumption,
    daysRemaining,
    riskLevel,
    reason,
    recommendedReorder: product.reorderQty,
    action,
  };
}

// 3. Weather Agent
export function runWeatherAgent(supplier, route) {
  let weatherAlert = null;
  let impactLevel = "Low";
  let delayImpactDays = 0;
  
  // Supplier weather
  if (supplier.activeWeatherEvent) {
    const event = supplier.activeWeatherEvent.toLowerCase();
    if (event.includes("typhoon") || event.includes("cyclone") || event.includes("earthquake")) {
      impactLevel = "Critical";
      delayImpactDays = 8;
      weatherAlert = `Severe local event [${supplier.activeWeatherEvent}] at ${supplier.location}. Local operations paused.`;
    } else if (event.includes("blizzard") || event.includes("flood") || event.includes("storm")) {
      impactLevel = "Warning";
      delayImpactDays = 4;
      weatherAlert = `Weather event [${supplier.activeWeatherEvent}] at ${supplier.location}. Expect logistics gridlock and reduced capacity.`;
    } else {
      impactLevel = "Warning";
      delayImpactDays = 1;
      weatherAlert = `Mild weather event [${supplier.activeWeatherEvent}] near ${supplier.location}.`;
    }
  }

  // Route weather/congestion delay
  if (route && route.status === "Disrupted") {
    impactLevel = impactLevel === "Critical" ? "Critical" : "Warning";
    delayImpactDays = Math.max(delayImpactDays, route.delayDays);
    weatherAlert = weatherAlert 
      ? `${weatherAlert} Additionally, shipping route ${route.origin} -> ${route.destination} is halted.`
      : `Shipping route disruption on lane ${route.origin} -> ${route.destination} due to severe maritime transit weather.`;
  }

  return {
    agent: "Weather Agent",
    status: "Completed",
    impactLevel,
    delayImpactDays,
    weatherAlert: weatherAlert || "No severe weather disruptions detected.",
  };
}

// 4. Logistics Agent
export function runLogisticsAgent(route, supplier) {
  if (!route) {
    return {
      agent: "Logistics Agent",
      status: "Completed",
      riskLevel: "Warning",
      carrier: "N/A",
      delayDays: 0,
      alternativeRoute: "Establish Air Freight from Local Hub",
      alternativeProvider: "DHL Global Express",
      estimatedLeadTime: "3 days",
      message: "No current logistics route mapped. Supplier acts in localized cluster."
    };
  }

  let riskLevel = "Safe";
  let alternativeRoute = null;
  let alternativeProvider = null;
  let estimatedLeadTime = `${route.averageTransitDays} days`;

  if (route.status === "Disrupted" || route.delayDays > 5) {
    riskLevel = "Critical";
    alternativeRoute = `Air Freight from nearest metropolitan hub`;
    alternativeProvider = "FedEx Trade Networks / DHL";
    estimatedLeadTime = `3 - 5 days`;
  } else if (route.status === "Congested" || route.delayDays > 1) {
    riskLevel = "Warning";
    alternativeRoute = `Intermodal Rail Express (bypass standard port)`;
    alternativeProvider = "Expeditors International";
    estimatedLeadTime = `${Math.floor(route.averageTransitDays * 0.7)} days`;
  }

  return {
    agent: "Logistics Agent",
    status: "Completed",
    riskLevel,
    currentStatus: route.status,
    delayDays: route.delayDays,
    carrier: route.carrier,
    alternativeRoute: alternativeRoute || "No rerouting required. Maintain active sea corridor.",
    alternativeProvider: alternativeProvider || route.carrier,
    estimatedLeadTime,
  };
}

// 5. Market Intelligence Agent
export function runMarketIntelligenceAgent(product, suppliers, trends) {
  // Find material matching product name/sku/category
  let material = trends.materials.find(m => {
    if (product.name.toLowerCase().includes("mcu") || product.name.toLowerCase().includes("micro-controller")) {
      return m.name.toLowerCase().includes("semiconductor");
    }
    if (product.name.toLowerCase().includes("lithium") || product.name.toLowerCase().includes("battery")) {
      return m.name.toLowerCase().includes("lithium");
    }
    if (product.name.toLowerCase().includes("alloy") || product.name.toLowerCase().includes("housing")) {
      return m.name.toLowerCase().includes("silica") || m.name.toLowerCase().includes("casting");
    }
    return m.name.toLowerCase().includes("polymer");
  });

  if (!material) {
    material = trends.materials[0]; // fallback
  }

  let recommendations = [];
  let isOpportunity = false;
  
  if (material.trend === "Upward" || material.availability === "Shortage" || material.availability === "Tight") {
    recommendations.push(`Raw materials prices rising. Issue bulk buy contract before further price climbs.`);
    if (material.availability === "Shortage") {
      recommendations.push(`Critical raw material shortage spotted: [${material.name}]. Contact local backup suppliers immediately.`);
    }
  } else if (material.trend === "Downward") {
    isOpportunity = true;
    recommendations.push(`Material spot prices are declining. Minimize safety stocks and buy on-demand to reduce holding overheads.`);
  } else {
    recommendations.push(`Market prices stable. Standard procurement cycle recommended.`);
  }

  // Find a backup supplier (same category or domestic option)
  const productSupplier = suppliers.find(s => s.id === product.supplierId);
  const backupSupplier = suppliers.find(s => s.id !== product.supplierId && s.category === productSupplier?.category);

  return {
    agent: "Market Intelligence Agent",
    status: "Completed",
    materialName: material.name,
    currentPrice: material.currentPrice,
    priceTrend: material.trend,
    availability: material.availability,
    recommendations,
    backupSupplierName: backupSupplier ? backupSupplier.name : "Austin Advanced Circuitry (Domestic Tier-2)",
    isOpportunity,
  };
}

// 6. Financial Impact Agent
export function runFinancialImpactAgent(inventoryResult, supplierResult, logisticsResult, product) {
  let potentialLoss = 0;
  let revenueLoss = 0;
  let extraProcurementCost = 0;
  let delayPenalties = 0;
  let holdingCost = 0;
  let switchingCost = 0;
  let estimatedSavings = 0;

  // Holding Cost
  holdingCost = Math.round(product.currentStock * product.pricePerUnit * 0.05); 

  // If inventory runs out
  const daysRemaining = inventoryResult.daysRemaining;
  const isOutOrLow = inventoryResult.riskLevel === "Critical" || inventoryResult.riskLevel === "Warning";
  const delayDays = Math.max(supplierResult.riskScore > 30 ? 6 : 0, logisticsResult.delayDays || 0);

  if (isOutOrLow || daysRemaining < delayDays) {
    const downtimeDays = Math.max(0, delayDays - daysRemaining);
    if (downtimeDays > 0) {
      revenueLoss = downtimeDays * 2000000; // ₹2,000,000 lost production per day (equivalent to ~$25,000 USD)
      delayPenalties = downtimeDays * 400000; // contractual penalty in INR
      potentialLoss = revenueLoss + delayPenalties;
    }
  }

  if (supplierResult.riskLevel === "Critical" || supplierResult.riskLevel === "Warning") {
    // Switching cost to local supplier
    switchingCost = Math.round(product.reorderQty * product.pricePerUnit * 0.25);
    extraProcurementCost = Math.round(product.reorderQty * product.pricePerUnit * 0.15);
    
    // Preventive action saves revenue loss and penalties
    estimatedSavings = Math.max(0, (revenueLoss + delayPenalties) - switchingCost);
  }

  // Base warning cases (USD to INR conversion)
  if (potentialLoss === 0 && (supplierResult.riskLevel === "Warning" || inventoryResult.riskLevel === "Warning")) {
    potentialLoss = 1250000;
    estimatedSavings = 3150000;
  }
  if (potentialLoss === 0 && (supplierResult.riskLevel === "Critical" || inventoryResult.riskLevel === "Critical")) {
    potentialLoss = 6250000;
    estimatedSavings = 12000000;
  }

  return {
    agent: "Financial Impact Agent",
    status: "Completed",
    potentialLoss: potentialLoss,
    revenueLoss,
    extraProcurementCost,
    delayPenalties,
    holdingCost,
    switchingCost,
    estimatedSavings: estimatedSavings,
  };
}

// 7. Decision Agent (Synthesis)
export function runDecisionAgent(supplier, product, supplierRisk, inventoryRisk, weatherRisk, logisticsRisk, marketRisk, financialImpact) {
  // Aggregate and decide
  let scoreSum = 0;
  if (supplierRisk.riskLevel === "Critical") scoreSum += 40;
  else if (supplierRisk.riskLevel === "Warning") scoreSum += 20;

  if (inventoryRisk.riskLevel === "Critical") scoreSum += 45;
  else if (inventoryRisk.riskLevel === "Warning") scoreSum += 20;

  if (weatherRisk.impactLevel === "Critical") scoreSum += 35;
  else if (weatherRisk.impactLevel === "Warning") scoreSum += 15;

  if (logisticsRisk.riskLevel === "Critical") scoreSum += 30;
  else if (logisticsRisk.riskLevel === "Warning") scoreSum += 15;

  let riskLevel = "Safe";
  let confidenceScore = 98; // base confidence
  if (scoreSum >= 65) {
    riskLevel = "Critical";
    confidenceScore = Math.max(78, 98 - (scoreSum / 10));
  } else if (scoreSum >= 20) {
    riskLevel = "Warning";
    confidenceScore = Math.max(85, 98 - (scoreSum / 15));
  }

  // Action Compilation
  let problem = "Supply line performing normally.";
  let cause = "All monitoring parameters within acceptable margins.";
  let evidence = "No supplier delays, weather alerts, or low inventory states detected.";
  let action = "Maintain baseline replenishment cycles. No escalation needed.";
  let alternatePlan = "Monitor standard shipping routes for minor sea weather developments.";
  
  if (riskLevel === "Critical") {
    problem = `Critical production halt risk for ${product.name} due to ${supplierRisk.reasons[0] || 'supplier failure'}.`;
    cause = `Severe logistics blockage and supplier capacity collapse caused by weather events (${weatherRisk.weatherAlert}) and high route delay (${logisticsRisk.delayDays} days).`;
    evidence = `Current Stock: ${product.currentStock} units (Safety Threshold: ${product.safetyStock}). Supply chain depletion predicted in ${inventoryRisk.daysRemaining} days. Rerouting required.`;
    action = `Reroute logistics immediately. Procure ${product.reorderQty} units from secondary backup supplier [${marketRisk.backupSupplierName}] using expedited Express Road freight.`;
    alternatePlan = `Split-shipment: Source 30% via Air Cargo to keep assembly running for the next 10 days, while routing remaining 70% via secondary carrier [${logisticsRisk.alternativeProvider}].`;
  } else if (riskLevel === "Warning") {
    problem = `Warning: Tight supply pipeline for ${product.name} with minor delays.`;
    cause = `Supplier capacity constraints combined with raw materials spot price volatility (${marketRisk.priceTrend} price trend).`;
    evidence = `Current inventory is at ${product.currentStock} units, close to the safety stock mark (${product.safetyStock}). Supplier performance rating sits at ${supplier.score}/100.`;
    action = `Place early purchase order of ${product.reorderQty} units to secure material availability before further price hikes.`;
    alternatePlan = `Engage alternative supplier [${marketRisk.backupSupplierName}] for a test batch of 1,000 units to establish secondary route reliability.`;
  }

  return {
    agent: "Decision Agent",
    status: "Completed",
    overallRiskLevel: riskLevel,
    confidenceScore: Math.round(confidenceScore),
    executiveSummary: `SupplyGuard Multi-Agent system has flagged the supply corridor from ${supplier.name} to ${product.warehouseId === "wh-1" ? 'GigaCenter Oakland' : 'EuroHub Rotterdam'} as ${riskLevel.toUpperCase()}. A total financial exposure of ₹${financialImpact.potentialLoss.toLocaleString()} has been identified.`,
    recommendation: {
      problem,
      cause,
      evidence,
      riskLevel,
      financialImpact: `₹${financialImpact.potentialLoss.toLocaleString()}`,
      recommendedAction: action,
      reason: `Doing this will mitigate a production downtime of ${Math.max(0, weatherRisk.delayImpactDays - inventoryRisk.daysRemaining)} days, yielding net savings of ₹${financialImpact.estimatedSavings.toLocaleString()} compared to operational inactivity.`,
      alternativeOptions: alternatePlan,
      confidencePercentage: Math.round(confidenceScore)
    }
  };
}

// Orchestrator to run all agents for a product/supplier pair
export function runAgentOrchestration(supplier, product, routes, suppliers, trends) {
  const route = routes.find(r => r.supplierId === supplier.id);

  const supplierResult = runSupplierRiskAgent(supplier, routes, product);
  const inventoryResult = runInventoryAgent(product);
  const weatherResult = runWeatherAgent(supplier, route);
  const logisticsResult = runLogisticsAgent(route, supplier);
  const marketResult = runMarketIntelligenceAgent(product, suppliers, trends);
  const financialResult = runFinancialImpactAgent(inventoryResult, supplierResult, logisticsResult, product);
  const decisionResult = runDecisionAgent(
    supplier, 
    product, 
    supplierResult, 
    inventoryResult, 
    weatherResult, 
    logisticsResult, 
    marketResult, 
    financialResult
  );

  return {
    supplierId: supplier.id,
    productId: product.id,
    supplierResult,
    inventoryResult,
    weatherResult,
    logisticsResult,
    marketResult,
    financialResult,
    decisionResult
  };
}

// Generate the initial simulated data package
export function initializeSystemData() {
  return {
    suppliers: [...initialSuppliers],
    products: [...initialProducts],
    warehouses: [...initialWarehouses],
    routes: [...initialRoutes],
    trends: { ...initialMarketTrends },
    alerts: [
      {
        id: "alert-1",
        title: "Logistics Gridlock: Gothenburg Yard",
        severity: "Critical",
        source: "Logistics Agent",
        timestamp: "2 hours ago",
        message: "ScanExpress Rail Freight corridor disrupted due to heavy blizzard (7-day delay expected). Affects Alloy Housings.",
        status: "Active",
      },
      {
        id: "alert-2",
        title: "Safety Inventory Infringement",
        severity: "Warning",
        source: "Inventory Agent",
        timestamp: "4 hours ago",
        message: "Alloy Housing stock is at 950 units (Safety stock: 1800 units). Stock out forecasted in 6 days.",
        status: "Active",
      },
      {
        id: "alert-3",
        title: "Silicon Price Spike Warning",
        severity: "Info",
        source: "Market Intelligence Agent",
        timestamp: "1 day ago",
        message: "Silicon Ore spot prices increased by 12% in Sweden. Procurement overhead will rise in Q3.",
        status: "Acknowledged",
      }
    ],
    riskScoreHistory: [
      { month: "Jan", score: 18 },
      { month: "Feb", score: 22 },
      { month: "Mar", score: 15 },
      { month: "Apr", score: 25 },
      { month: "May", score: 32 },
      { month: "Jun", score: 62 },
    ]
  };
}
