// ═══════════════════════════════════════════════════════════════
// ProcureFlow — shared.js
// Multi-page shared JavaScript: sidebar, theme, charts, settings
// ═══════════════════════════════════════════════════════════════

// ── Page key → filename map (used for pipeline navigation) ──
const PAGE_FILES = {
  'dashboard': 'index.html',
  'pipeline-overview': 'pipeline-overview.html',
  's1': 's1-requirement-request.html',
  's2': 's2-purchase-opportunities.html',
  's3': 's3-opportunity-evaluation.html',
  's4': 's4-offer-creation.html',
  's5': 's5-negotiation.html',
  'purchase-orders': 's6-purchase-orders.html',
  'invoices': 's7-invoices.html',
  's6': 's8-payment-processing.html',
  'product-pickup': 's9-product-pickup.html',
  'product-delivery': 's10-product-delivery.html',
  'retail-offers': 's11-retail-offers.html',
  'wholesale-offers': 's12-wholesale-offers.html',
  's7': 's13-product-pickup-bol.html',
  's8': 's14-receiving-verification.html',
  's9': 's15-product-listing.html',
  's10': 's16-buybox-optimization.html',
  's11': 's17-inventory-monitoring.html',
  's12': 's18-selling-shipping.html',
  's13': 's19-customer-feedback.html',
  's14': 's20-returns-resolution.html',
  'vendor-rating': 's21-vendor-rating.html',
  'settings': 'settings.html'
};

// ── Sidebar collapse toggle ──
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('collapsed');
}

// ── Theme toggle ──
function toggleTheme() {
  const html  = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  const next   = isDark ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('procureflow-theme', next);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = isDark ? '☀' : '☾';
  // Re-initialise whichever charts are on this page
  reInitPageCharts();
}

// ── Destroy all Chart.js instances and re-run every init fn
//    whose canvas exists on the current page ──
function reInitPageCharts() {
  // Destroy existing instances
  Object.keys(Chart.instances || {}).forEach(k => {
    try { Chart.instances[k].destroy(); } catch(e) {}
  });
  // Clear _chart flags so guards re-fire
  document.querySelectorAll('canvas').forEach(c => { c._chart = null; });
  chartDefaults();
  // Call every init fn that has at least one canvas present
  const inits = [
    ['chartRevenue',     initDashboardCharts],
    ['chartConversion',  initPipelineCharts],
    ['chartBuyBox',      initBuyBoxChart],
    ['chartInventory',   initInventoryChart],
    ['chartFeedback',    initFeedbackChart],
    ['chartReturns',     initReturnsChart],
    ['chartPOValue',     initPOCharts],
    ['chartInvAging',    initInvoiceCharts],
    ['chartPickupVol',   initPickupCharts],
    ['chartDeliveryVol', initDeliveryCharts],
    ['chartRetailRev',   initRetailCharts],
    ['chartWSRev',       initWSCharts],
    ['chartVRDist',      initVRCharts],
  ];
  inits.forEach(([id, fn]) => {
    if (document.getElementById(id)) fn();
  });
}

// ── Pipeline card navigation (used in initPipelineCharts) ──
function navigateFromPipeline(key) {
  const file = PAGE_FILES[key];
  if (file) window.location.href = file;
}

// ═══════════════════════════════════════════════════════════════
// CHART HELPERS
// ═══════════════════════════════════════════════════════════════
function cv(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function chartDefaults() {
  Chart.defaults.font.family = "'DM Mono', monospace";
  Chart.defaults.color = cv('--text-3');
  Chart.defaults.borderColor = cv('--chart-grid');
}

function gridOpts() {
  return { color: cv('--chart-grid'), drawBorder: false };
}

function tooltipStyle() {
  return {
    backgroundColor: 'rgba(14,16,34,0.95)',
    titleColor: '#e8eaf6',
    bodyColor: '#9ea3c0',
    borderColor: 'rgba(99,102,241,0.3)',
    borderWidth: 1,
    padding: 10,
    cornerRadius: 8,
  };
}

// ═══════════════════════════════════════════════════════════════
// CHART INIT FUNCTIONS
// ═══════════════════════════════════════════════════════════════
function initDashboardCharts() {
  const months = ['Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];

  // Monthly Revenue
  const ctxRev = document.getElementById('chartRevenue');
  if(ctxRev && !ctxRev._chart) {
    ctxRev._chart = new Chart(ctxRev, {
      type:'line',
      data:{
        labels: months,
        datasets:[{
          label:'Revenue',
          data:[420,480,520,610,740,680,720,820],
          borderColor:'#6366f1',
          backgroundColor:'rgba(99,102,241,0.08)',
          fill:true, tension:0.4, pointRadius:4,
          pointBackgroundColor:'#6366f1', borderWidth:2
        },{
          label:'Profit',
          data:[120,148,164,190,228,205,224,262],
          borderColor:'#22d3a5',
          backgroundColor:'rgba(34,211,165,0.06)',
          fill:true, tension:0.4, pointRadius:4,
          pointBackgroundColor:'#22d3a5', borderWidth:2
        }]
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid: gridOpts(), ticks:{color:cv('--text-3')} },
          y:{ grid: gridOpts(), ticks:{color:cv('--text-3'), callback:v=>'$'+v+'K'} }
        }
      }
    });
  }

  // Opportunities vs Approved
  const ctxOpp = document.getElementById('chartOpps');
  if(ctxOpp && !ctxOpp._chart) {
    ctxOpp._chart = new Chart(ctxOpp, {
      type:'bar',
      data:{
        labels: months,
        datasets:[{
          label:'Incoming',data:[82,94,110,98,124,112,108,118],
          backgroundColor:'rgba(129,140,248,0.7)', borderRadius:5, borderSkipped:false
        },{
          label:'Approved',data:[58,68,78,72,88,78,80,86],
          backgroundColor:'rgba(34,211,165,0.7)', borderRadius:5, borderSkipped:false
        },{
          label:'Rejected',data:[24,26,32,26,36,34,28,32],
          backgroundColor:'rgba(244,63,94,0.6)', borderRadius:5, borderSkipped:false
        }]
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid:{display:false}, ticks:{color:cv('--text-3')} },
          y:{ grid: gridOpts(), ticks:{color:cv('--text-3')}, stacked:false }
        }
      }
    });
  }

  // Top Selling Products (horizontal bar)
  const ctxProd = document.getElementById('chartProducts');
  if(ctxProd && !ctxProd._chart) {
    ctxProd._chart = new Chart(ctxProd, {
      type:'bar',
      data:{
        labels:['iPhone 14 Pro','MacBook Air M2','AirPods Pro','iPad Pro 11"','Samsung S24 Ultra','Apple Watch S9','Google Pixel 8'],
        datasets:[{
          data:[284,212,388,168,142,196,118],
          backgroundColor:[
            'rgba(99,102,241,0.8)','rgba(34,211,165,0.7)','rgba(56,189,248,0.7)',
            'rgba(245,158,11,0.7)','rgba(244,63,94,0.7)','rgba(139,92,246,0.7)','rgba(20,184,166,0.7)'
          ],
          borderRadius:6, borderSkipped:false
        }]
      },
      options:{
        indexAxis:'y', responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid: gridOpts(), ticks:{color:cv('--text-3')} },
          y:{ grid:{display:false}, ticks:{color:cv('--text-2'),font:{size:11}} }
        }
      }
    });
  }

  // Vendor Performance
  const ctxVend = document.getElementById('chartVendor');
  if(ctxVend && !ctxVend._chart) {
    ctxVend._chart = new Chart(ctxVend, {
      type:'bar',
      data:{
        labels:['TechDeals','MacSource','iWholesale','AudioParts','DigiStock','MobilePro'],
        datasets:[{
          label:'Rating',data:[4.8,4.5,4.7,4.2,4.9,4.3],
          backgroundColor:'rgba(99,102,241,0.75)', borderRadius:5, borderSkipped:false, yAxisID:'y'
        },{
          label:'On-Time%',data:[98,94,97,88,99,91],
          type:'line', borderColor:'#f59e0b', backgroundColor:'transparent',
          pointBackgroundColor:'#f59e0b', borderWidth:2, pointRadius:4, yAxisID:'y2', tension:0.3
        }]
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid:{display:false}, ticks:{color:cv('--text-3'),font:{size:11}} },
          y:{ grid: gridOpts(), min:3, max:5, ticks:{color:cv('--text-3')} },
          y2:{ position:'right', grid:{display:false}, min:80, max:100, ticks:{color:cv('--text-3'),callback:v=>v+'%'} }
        }
      }
    });
  }
}

function initPipelineCharts() {
  chartDefaults();
  // Build pipeline visualization
  const pipelineData = [
    {n:'S1',  name:'Requirement<br>Request',       count:18,   key:'s1'},
    {n:'S2',  name:'Purchase<br>Opportunities',    count:248,  key:'s2'},
    {n:'S3',  name:'Opportunity<br>Evaluation',    count:42,   key:'s3'},
    {n:'S4',  name:'Offer<br>Creation',            count:28,   key:'s4'},
    {n:'S5',  name:'Negotiation',                  count:22,   key:'s5'},
    {n:'S6',  name:'Purchase<br>Orders',           count:37,   key:'purchase-orders'},
    {n:'S7',  name:'Invoices',                     count:14,   key:'invoices'},
    {n:'S8',  name:'Payment<br>Processing',        count:14,   key:'s6'},
    {n:'S9',  name:'Product<br>Pickup',            count:9,    key:'product-pickup'},
    {n:'S10', name:'Product<br>Delivery',          count:16,   key:'product-delivery'},
    {n:'S11', name:'Retail<br>Offers',             count:1214, key:'retail-offers'},
    {n:'S12', name:'Wholesale<br>Offers',          count:278,  key:'wholesale-offers'},
    {n:'S13', name:'Product Pickup<br>(BOL)',       count:9,    key:'s7'},
    {n:'S14', name:'Receiving &<br>Verification',  count:12,   key:'s8'},
    {n:'S15', name:'Product<br>Listing',           count:38,   key:'s9'},
    {n:'S16', name:'Buy Box<br>Optimization',      count:842,  key:'s10'},
    {n:'S17', name:'Inventory<br>Monitoring',      count:4218, key:'s11'},
    {n:'S18', name:'Selling &<br>Shipping',        count:184,  key:'s12'},
    {n:'S19', name:'Customer<br>Feedback',         count:94,   key:'s13'},
    {n:'S20', name:'Returns &<br>Resolution',      count:28,   key:'s14'},
    {n:'S21', name:'Vendor<br>Rating',             count:86,   key:'vendor-rating'},
  ];
  const wrap = document.getElementById('pipelineViz');
  if(wrap) {
    wrap.innerHTML = pipelineData.map((s,i) => `
      <div class="pipeline-stage">
        <div class="pipeline-card${i===1?' active-stage':''}" onclick="navigateFromPipeline('${s.key}')" style="cursor:pointer" title="Go to ${s.n}">
          <div class="pipeline-num">${s.n}</div>
          <div class="pipeline-name">${s.name}</div>
          <div class="pipeline-count">${s.count.toLocaleString()}</div>
        </div>
      </div>
      ${i < pipelineData.length-1 ? '<div class="pipeline-arrow-wrap"><div class="pipeline-arrow">›</div></div>' : ''}
    `).join('');
  }

  const ctxConv = document.getElementById('chartConversion');
  if(ctxConv && !ctxConv._chart) {
    ctxConv._chart = new Chart(ctxConv, {
      type:'bar',
      data:{
        labels:['S1→2','S2→3','S3→4','S4→5','S5→6','S6→7','S7→8','S8→9','S9→10','S10→11','S11→12','S12→13','S13→14','S14→15','S15→16','S16→17','S17→18','S18→19','S19→20','S20→21'],
        datasets:[{ label:'Conversion %',
          data:[100,95,72,84,61,95,88,96,92,100,84,80,88,98,100,96,94,88,12,100],
          backgroundColor: function(ctx) {
            const v = ctx.dataset.data[ctx.dataIndex];
            return v>=85 ? 'rgba(34,211,165,0.75)' : v>=65 ? 'rgba(245,158,11,0.75)' : 'rgba(244,63,94,0.75)';
          },
          borderRadius:5, borderSkipped:false
        }]
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip:{...tooltipStyle(),callbacks:{label:c=>c.parsed.y+'%'}} },
        scales:{
          x:{ grid:{display:false}, ticks:{color:cv('--text-3'),font:{size:9},maxRotation:45} },
          y:{ grid: gridOpts(), max:100, ticks:{color:cv('--text-3'),callback:v=>v+'%'} }
        }
      }
    });
  }

  const ctxDwell = document.getElementById('chartDwell');
  if(ctxDwell && !ctxDwell._chart) {
    ctxDwell._chart = new Chart(ctxDwell, {
      type:'line',
      data:{
        labels:['S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','S11','S12','S13','S14','S15','S16','S17','S18','S19','S20','S21'],
        datasets:[{ label:'Hours',
          data:[8,2,24,12,36,4,2,6,8,12,1,1,48,4,2,0.25,0.5,4,72,24,720],
          borderColor:'#818cf8', backgroundColor:'rgba(129,140,248,0.08)',
          fill:true, tension:0.3, pointRadius:4, pointBackgroundColor:'#818cf8', borderWidth:2
        }]
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid:{display:false}, ticks:{color:cv('--text-3'),font:{size:10}} },
          y:{ grid: gridOpts(), ticks:{color:cv('--text-3'),callback:v=>v+'h'} }
        }
      }
    });
  }
}

function initBuyBoxChart() {
  chartDefaults();
  const ctxBB = document.getElementById('chartBuyBox');
  if(ctxBB && !ctxBB._chart) {
    const days = Array.from({length:30},(_,i)=>`Mar ${i+1}`);
    ctxBB._chart = new Chart(ctxBB, {
      type:'line',
      data:{
        labels: days,
        datasets:[{ label:'Win Rate %',
          data:[68,70,72,69,74,76,73,71,75,78,74,73,70,72,76,74,73,75,77,74,72,74,76,73,74,75,72,73,74,73],
          borderColor:'#22d3a5', backgroundColor:'rgba(34,211,165,0.08)',
          fill:true, tension:0.4, pointRadius:2, borderWidth:2
        },{
          label:'Target',
          data: Array(30).fill(75),
          borderColor:'rgba(245,158,11,0.5)', borderDash:[6,4],
          borderWidth:1.5, pointRadius:0, fill:false
        }]
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid:{display:false}, ticks:{color:cv('--text-3'),maxTicksLimit:10} },
          y:{ grid: gridOpts(), min:60, max:85, ticks:{color:cv('--text-3'),callback:v=>v+'%'} }
        }
      }
    });
  }
}

function initInventoryChart() {
  chartDefaults();
  const ctxInv = document.getElementById('chartInventory');
  if(ctxInv && !ctxInv._chart) {
    ctxInv._chart = new Chart(ctxInv, {
      type:'doughnut',
      data:{
        labels:['Smartphones','Laptops','Tablets','Audio','Accessories','Wearables'],
        datasets:[{ data:[640,480,280,220,180,140],
          backgroundColor:['#6366f1','#22d3a5','#38bdf8','#f59e0b','#f43f5e','#a78bfa'],
          borderWidth:0, hoverOffset:6
        }]
      },
      options:{
        responsive:true, maintainAspectRatio:false, cutout:'68%',
        plugins:{
          legend:{ position:'right', labels:{ color:cv('--text-2'), boxWidth:10, padding:14, font:{size:11} } },
          tooltip: tooltipStyle()
        }
      }
    });
  }
}

function initFeedbackChart() {
  chartDefaults();
  const ctxFB = document.getElementById('chartFeedback');
  if(ctxFB && !ctxFB._chart) {
    ctxFB._chart = new Chart(ctxFB, {
      type:'bar',
      data:{
        labels:['Amazon','eBay','Walmart','Shopify','Wholesale','Other'],
        datasets:[
          { label:'Positive', data:[96.2,93.8,95.4,97.1,99.2,94.0], backgroundColor:'rgba(34,211,165,0.75)', borderRadius:5, borderSkipped:false },
          { label:'Neutral',  data:[2.4,3.8,2.8,1.6,0.6,3.2], backgroundColor:'rgba(245,158,11,0.6)', borderRadius:5, borderSkipped:false },
          { label:'Negative', data:[1.4,2.4,1.8,1.3,0.2,2.8], backgroundColor:'rgba(244,63,94,0.6)', borderRadius:5, borderSkipped:false }
        ]
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{ labels:{color:cv('--text-2'),boxWidth:10,padding:14}}, tooltip:{...tooltipStyle(),callbacks:{label:c=>c.dataset.label+': '+c.parsed.y+'%'}} },
        scales:{
          x:{ grid:{display:false}, ticks:{color:cv('--text-3')} },
          y:{ grid: gridOpts(), stacked:false, max:100, ticks:{color:cv('--text-3'),callback:v=>v+'%'} }
        }
      }
    });
  }
}

function initReturnsChart() {
  chartDefaults();
  const ctxRet = document.getElementById('chartReturns');
  if(ctxRet && !ctxRet._chart) {
    ctxRet._chart = new Chart(ctxRet, {
      type:'bar',
      data:{
        labels:['Product Issue','Listing Mismatch','Shipping Delay','Buyer Remorse','Wrong Item','Damage in Transit'],
        datasets:[{ label:'Returns',
          data:[42,28,18,24,14,10],
          backgroundColor:['rgba(244,63,94,0.75)','rgba(56,189,248,0.75)','rgba(245,158,11,0.75)','rgba(129,140,248,0.75)','rgba(244,63,94,0.55)','rgba(245,158,11,0.55)'],
          borderRadius:6, borderSkipped:false
        }]
      },
      options:{
        indexAxis:'y', responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid: gridOpts(), ticks:{color:cv('--text-3')} },
          y:{ grid:{display:false}, ticks:{color:cv('--text-2'),font:{size:11}} }
        }
      }
    });
  }
}


// ══════════════════════════════════════
// PURCHASE ORDERS CHARTS
// ══════════════════════════════════════
function initPOCharts() {
  const months = ['Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
  const ctxPOVal = document.getElementById('chartPOValue');
  if(ctxPOVal && !ctxPOVal._chart) {
    ctxPOVal._chart = new Chart(ctxPOVal, {
      type:'line',
      data:{
        labels: months,
        datasets:[{
          label:'PO Value $K', data:[148,182,210,260,198,224,284],
          borderColor:'#6366f1', backgroundColor:'rgba(99,102,241,0.1)',
          fill:true, tension:0.4, pointRadius:4, pointBackgroundColor:'#6366f1', borderWidth:2
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip:{...tooltipStyle(),callbacks:{label:c=>'$'+c.parsed.y+'K'}} },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3'),callback:v=>'$'+v+'K'}} }
      }
    });
  }
  const ctxPOSt = document.getElementById('chartPOStatus');
  if(ctxPOSt && !ctxPOSt._chart) {
    ctxPOSt._chart = new Chart(ctxPOSt, {
      type:'doughnut',
      data:{
        labels:['Fulfilled','Pending','Approved','Cancelled'],
        datasets:[{ data:[82,37,6,9], backgroundColor:['#22d3a5','#f59e0b','#6366f1','#f43f5e'], borderWidth:0, hoverOffset:6 }]
      },
      options:{ responsive:true, maintainAspectRatio:false, cutout:'68%',
        plugins:{ legend:{ position:'right', labels:{color:cv('--text-2'),boxWidth:10,padding:14,font:{size:11}} }, tooltip: tooltipStyle() }
      }
    });
  }
}

// ══════════════════════════════════════
// INVOICE CHARTS
// ══════════════════════════════════════
function initInvoiceCharts() {
  const months = ['Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
  const ctxIA = document.getElementById('chartInvAging');
  if(ctxIA && !ctxIA._chart) {
    ctxIA._chart = new Chart(ctxIA, {
      type:'bar',
      data:{
        labels:['0–30 days','31–60 days','61–90 days','90+ days (Overdue)'],
        datasets:[{
          label:'Amount $K', data:[481,58,36,43],
          backgroundColor:['rgba(34,211,165,0.75)','rgba(56,189,248,0.75)','rgba(245,158,11,0.75)','rgba(244,63,94,0.75)'],
          borderRadius:6, borderSkipped:false
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip:{...tooltipStyle(),callbacks:{label:c=>'$'+c.parsed.y+'K'}} },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3'),callback:v=>'$'+v+'K'}} }
      }
    });
  }
  const ctxIV = document.getElementById('chartInvVolume');
  if(ctxIV && !ctxIV._chart) {
    ctxIV._chart = new Chart(ctxIV, {
      type:'bar',
      data:{
        labels: months,
        datasets:[
          { label:'Raised', data:[24,28,32,38,30,34,40], backgroundColor:'rgba(99,102,241,0.75)', borderRadius:5, borderSkipped:false },
          { label:'Paid',   data:[20,24,28,34,26,30,36], backgroundColor:'rgba(34,211,165,0.7)', borderRadius:5, borderSkipped:false }
        ]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{ labels:{color:cv('--text-2'),boxWidth:10,padding:12,font:{size:11}} }, tooltip: tooltipStyle() },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3')}} }
      }
    });
  }
}

// ══════════════════════════════════════
// PRODUCT PICKUP CHARTS
// ══════════════════════════════════════
function initPickupCharts() {
  const weeks = ['W44','W45','W46','W47','W48','W49','W50','W51'];
  const ctxPV = document.getElementById('chartPickupVol');
  if(ctxPV && !ctxPV._chart) {
    ctxPV._chart = new Chart(ctxPV, {
      type:'bar',
      data:{
        labels: weeks,
        datasets:[{
          label:'Units Collected', data:[112,98,145,188,204,168,224,186],
          backgroundColor:'rgba(99,102,241,0.75)', borderRadius:6, borderSkipped:false
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3')}} }
      }
    });
  }
}

// ══════════════════════════════════════
// PRODUCT DELIVERY CHARTS
// ══════════════════════════════════════
function initDeliveryCharts() {
  const days = Array.from({length:14},(_,i)=>'Mar '+(10+i));
  const ctxDV = document.getElementById('chartDeliveryVol');
  if(ctxDV && !ctxDV._chart) {
    ctxDV._chart = new Chart(ctxDV, {
      type:'line',
      data:{
        labels: days,
        datasets:[
          { label:'Outbound', data:[148,162,174,142,188,196,158,168,180,192,172,184,176,184],
            borderColor:'#6366f1', backgroundColor:'rgba(99,102,241,0.08)', fill:true, tension:0.4, pointRadius:3, borderWidth:2 },
          { label:'Inbound',  data:[4,6,3,8,5,4,7,6,5,4,8,6,5,6],
            borderColor:'#22d3a5', backgroundColor:'rgba(34,211,165,0.06)', fill:true, tension:0.4, pointRadius:3, borderWidth:2 }
        ]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{ labels:{color:cv('--text-2'),boxWidth:10,padding:12,font:{size:11}} }, tooltip: tooltipStyle() },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3'),maxTicksLimit:7}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3')}} }
      }
    });
  }
  const ctxCP = document.getElementById('chartCarrierPerf');
  if(ctxCP && !ctxCP._chart) {
    ctxCP._chart = new Chart(ctxCP, {
      type:'bar',
      data:{
        labels:['FedEx','UPS','USPS','XPO Logistics','DHL'],
        datasets:[{ label:'On-Time %',
          data:[97,95,91,88,94],
          backgroundColor:['rgba(34,211,165,0.75)','rgba(99,102,241,0.75)','rgba(245,158,11,0.75)','rgba(244,63,94,0.65)','rgba(56,189,248,0.75)'],
          borderRadius:6, borderSkipped:false
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip:{...tooltipStyle(),callbacks:{label:c=>c.parsed.y+'%'}} },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),min:80,max:100,ticks:{color:cv('--text-3'),callback:v=>v+'%'}} }
      }
    });
  }
}

// ══════════════════════════════════════
// RETAIL OFFERS CHARTS
// ══════════════════════════════════════
function initRetailCharts() {
  const ctxRR = document.getElementById('chartRetailRev');
  if(ctxRR && !ctxRR._chart) {
    ctxRR._chart = new Chart(ctxRR, {
      type:'bar',
      data:{
        labels:['Amazon','eBay','Walmart','Shopify'],
        datasets:[{ label:'Revenue $K',
          data:[312,148,98,60],
          backgroundColor:['rgba(245,158,11,0.8)','rgba(56,189,248,0.75)','rgba(34,211,165,0.75)','rgba(139,92,246,0.75)'],
          borderRadius:8, borderSkipped:false
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip:{...tooltipStyle(),callbacks:{label:c=>'$'+c.parsed.y+'K'}} },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3'),callback:v=>'$'+v+'K'}} }
      }
    });
  }
  const ctxBBG = document.getElementById('chartBBGap');
  if(ctxBBG && !ctxBBG._chart) {
    ctxBBG._chart = new Chart(ctxBBG, {
      type:'bar',
      data:{
        labels:['−5% below BB','−2% to −5%','At BB Price','+1% to +3%','3%+ above BB'],
        datasets:[{ label:'Listings',
          data:[88,184,448,312,182],
          backgroundColor:['rgba(34,211,165,0.8)','rgba(34,211,165,0.5)','rgba(99,102,241,0.75)','rgba(245,158,11,0.7)','rgba(244,63,94,0.7)'],
          borderRadius:6, borderSkipped:false
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3'),font:{size:11}}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3')}} }
      }
    });
  }
}

// ══════════════════════════════════════
// WHOLESALE OFFERS CHARTS
// ══════════════════════════════════════
function initWSCharts() {
  const ctxWSR = document.getElementById('chartWSRev');
  if(ctxWSR && !ctxWSR._chart) {
    ctxWSR._chart = new Chart(ctxWSR, {
      type:'doughnut',
      data:{
        labels:['Platinum','Gold','Silver'],
        datasets:[{ data:[98,56,30], backgroundColor:['#a78bfa','#f59e0b','#38bdf8'], borderWidth:0, hoverOffset:6 }]
      },
      options:{ responsive:true, maintainAspectRatio:false, cutout:'65%',
        plugins:{ legend:{ position:'right', labels:{color:cv('--text-2'),boxWidth:10,padding:14,font:{size:11}} }, tooltip:{...tooltipStyle(),callbacks:{label:c=>'$'+c.parsed+'K'}} }
      }
    });
  }
  const months = ['Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
  const ctxWSO = document.getElementById('chartWSOrders');
  if(ctxWSO && !ctxWSO._chart) {
    ctxWSO._chart = new Chart(ctxWSO, {
      type:'line',
      data:{
        labels: months,
        datasets:[{
          label:'WS Units Sold', data:[820,940,1120,1380,1040,1160,1480],
          borderColor:'#22d3a5', backgroundColor:'rgba(34,211,165,0.08)',
          fill:true, tension:0.4, pointRadius:4, pointBackgroundColor:'#22d3a5', borderWidth:2
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3')}} }
      }
    });
  }
}


// ══════════════════════════════════════
// VENDOR RATING — DATA & FUNCTIONS
// ══════════════════════════════════════
const vendorData = [
  { id:'VND-001', name:'TechDeals LLC',        cat:'Electronics',  country:'USA',   pos:38, quality:4.9, ontime:98, pricing:4.6, comms:4.8, compliance:5.0 },
  { id:'VND-002', name:'MacSource Inc.',        cat:'Electronics',  country:'USA',   pos:24, quality:4.7, ontime:94, pricing:4.4, comms:4.6, compliance:4.8 },
  { id:'VND-003', name:'AudioParts Ltd.',       cat:'Audio',        country:'UK',    pos:19, quality:4.5, ontime:91, pricing:4.7, comms:4.3, compliance:4.6 },
  { id:'VND-004', name:'iWholesale Co.',        cat:'Electronics',  country:'USA',   pos:16, quality:4.8, ontime:97, pricing:4.5, comms:4.9, compliance:4.7 },
  { id:'VND-005', name:'DigiStock Pro',         cat:'Electronics',  country:'Canada',pos:14, quality:4.9, ontime:99, pricing:4.3, comms:4.7, compliance:5.0 },
  { id:'VND-006', name:'MobilePro Supply',      cat:'Electronics',  country:'USA',   pos:12, quality:4.4, ontime:92, pricing:4.8, comms:4.2, compliance:4.5 },
  { id:'VND-007', name:'GlobalElec Corp.',      cat:'Electronics',  country:'Germany',pos:10,quality:4.6, ontime:95, pricing:4.5, comms:4.4, compliance:4.9 },
  { id:'VND-008', name:'SoundWave Dist.',       cat:'Audio',        country:'USA',   pos:9,  quality:4.3, ontime:88, pricing:4.6, comms:4.1, compliance:4.4 },
  { id:'VND-009', name:'AppleZone Wholesale',   cat:'Electronics',  country:'USA',   pos:8,  quality:4.8, ontime:96, pricing:4.0, comms:4.7, compliance:4.8 },
  { id:'VND-010', name:'TabletKing Inc.',       cat:'Tablets',      country:'USA',   pos:7,  quality:4.5, ontime:93, pricing:4.4, comms:4.5, compliance:4.6 },
  { id:'VND-011', name:'WearTech Supply',       cat:'Wearables',    country:'Japan', pos:7,  quality:4.7, ontime:97, pricing:4.6, comms:4.8, compliance:4.9 },
  { id:'VND-012', name:'ClearanceKing Ltd.',    cat:'Electronics',  country:'UK',    pos:6,  quality:3.8, ontime:82, pricing:4.9, comms:3.6, compliance:3.9 },
  { id:'VND-013', name:'AccessoryHub Co.',      cat:'Accessories',  country:'China', pos:6,  quality:4.2, ontime:89, pricing:4.8, comms:4.0, compliance:4.1 },
  { id:'VND-014', name:'MobileWorld Dist.',     cat:'Electronics',  country:'USA',   pos:5,  quality:4.6, ontime:94, pricing:4.3, comms:4.5, compliance:4.7 },
  { id:'VND-015', name:'BeatsPro Supply',       cat:'Audio',        country:'USA',   pos:5,  quality:4.4, ontime:90, pricing:4.5, comms:4.2, compliance:4.5 },
  { id:'VND-016', name:'SmartGadget Ltd.',      cat:'Electronics',  country:'Canada',pos:5,  quality:4.1, ontime:86, pricing:4.4, comms:3.9, compliance:4.2 },
  { id:'VND-017', name:'PixelSource Inc.',      cat:'Electronics',  country:'USA',   pos:4,  quality:4.7, ontime:96, pricing:4.2, comms:4.6, compliance:4.8 },
  { id:'VND-018', name:'EarBuds Wholesale',     cat:'Audio',        country:'UK',    pos:4,  quality:3.5, ontime:78, pricing:4.7, comms:3.3, compliance:3.6 },
  { id:'VND-019', name:'WatchWorld Pro',        cat:'Wearables',    country:'Germany',pos:4, quality:4.5, ontime:93, pricing:4.3, comms:4.4, compliance:4.6 },
  { id:'VND-020', name:'TechResellers Inc.',    cat:'Electronics',  country:'USA',   pos:4,  quality:4.3, ontime:91, pricing:4.5, comms:4.1, compliance:4.4 },
  { id:'VND-021', name:'ProGadget Supply',      cat:'Accessories',  country:'China', pos:3,  quality:3.9, ontime:84, pricing:4.9, comms:3.7, compliance:4.0 },
  { id:'VND-022', name:'EliteDevices Co.',      cat:'Electronics',  country:'USA',   pos:3,  quality:4.8, ontime:98, pricing:4.1, comms:4.7, compliance:4.9 },
  { id:'VND-023', name:'BudgetTech Ltd.',       cat:'Accessories',  country:'China', pos:3,  quality:2.8, ontime:71, pricing:5.0, comms:2.9, compliance:2.7 },
  { id:'VND-024', name:'SamsungDist Pro',       cat:'Electronics',  country:'USA',   pos:3,  quality:4.6, ontime:95, pricing:4.4, comms:4.5, compliance:4.7 },
  { id:'VND-025', name:'AppleCert Dealer',      cat:'Electronics',  country:'Canada',pos:3,  quality:4.9, ontime:99, pricing:3.8, comms:4.8, compliance:5.0 },
  { id:'VND-026', name:'FreshTech Imports',     cat:'Electronics',  country:'India', pos:2,  quality:3.2, ontime:75, pricing:4.8, comms:3.0, compliance:3.3 },
  { id:'VND-027', name:'QuickShip Parts',       cat:'Accessories',  country:'USA',   pos:2,  quality:4.0, ontime:87, pricing:4.6, comms:3.9, compliance:4.1 },
  { id:'VND-028', name:'NordicAudio AB',        cat:'Audio',        country:'Sweden',pos:2,  quality:4.6, ontime:94, pricing:4.2, comms:4.5, compliance:4.7 },
  { id:'VND-029', name:'Tech4Business Co.',     cat:'Electronics',  country:'USA',   pos:2,  quality:3.6, ontime:80, pricing:4.5, comms:3.4, compliance:3.7 },
  { id:'VND-030', name:'GadgetPlanet Ltd.',     cat:'Electronics',  country:'UK',    pos:2,  quality:4.4, ontime:92, pricing:4.3, comms:4.3, compliance:4.5 },
];

function overallScore(v) {
  return +((v.quality + (v.ontime/20) + v.pricing + v.comms + v.compliance) / 5).toFixed(2);
}

function tierInfo(score) {
  if(score >= 4.5) return { label:'Preferred',    cls:'badge-success', dot:'#22d3a5' };
  if(score >= 3.0) return { label:'Conditional',  cls:'badge-warning', dot:'#f59e0b' };
  if(score >= 2.0) return { label:'Under Review', cls:'badge-danger',  dot:'#f43f5e' };
  return               { label:'Blacklisted',  cls:'badge-neutral', dot:'#636788' };
}

function starBar(score, max=5) {
  const pct = Math.round((score/max)*100);
  const color = score>=4.5?'var(--green)':score>=3?'var(--amber)':'var(--rose)';
  return `<div style="display:flex;align-items:center;gap:6px">
    <span style="font-family:'DM Mono',monospace;font-size:12px;font-weight:600;color:${color};min-width:28px">${score.toFixed(1)}</span>
    <div style="flex:1;height:5px;background:var(--bg-3);border-radius:99px;min-width:48px">
      <div style="height:100%;width:${pct}%;background:${color};border-radius:99px"></div>
    </div>
  </div>`;
}

function scoreCell(v, max=5) {
  const c = v>=4.5?'var(--green)':v>=3?'var(--amber)':'var(--rose)';
  return `<span style="font-family:'DM Mono',monospace;font-size:12px;font-weight:600;color:${c}">${v.toFixed(1)}</span>`;
}

let filteredVendors = [...vendorData];

function renderVendorTable(data) {
  const tbody = document.getElementById('vrTableBody');
  if(!tbody) return;
  const countEl = document.getElementById('vrCount');
  if (countEl) countEl.textContent = data.length;
  tbody.innerHTML = data.map((v,i) => {
    const overall = overallScore(v);
    const tier = tierInfo(overall);
    return `<tr>
      <td class="mono" style="color:var(--text-3)">${String(i+1).padStart(2,'0')}</td>
      <td>
        <div style="font-weight:600;color:var(--text);font-size:13px">${v.name}</div>
        <div style="font-size:11px;color:var(--text-3);font-family:'DM Mono',monospace">${v.id}</div>
      </td>
      <td><span class="badge badge-purple" style="font-size:10px">${v.cat}</span></td>
      <td style="font-size:12px;color:var(--text-2)">${v.country}</td>
      <td class="mono" style="text-align:center">${v.pos}</td>
      <td>${starBar(v.quality)}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <span style="font-family:'DM Mono',monospace;font-size:12px;font-weight:600;color:${v.ontime>=95?'var(--green)':v.ontime>=85?'var(--amber)':'var(--rose)'}">${v.ontime}%</span>
          <div style="flex:1;height:5px;background:var(--bg-3);border-radius:99px;min-width:48px">
            <div style="height:100%;width:${v.ontime}%;background:${v.ontime>=95?'var(--green)':v.ontime>=85?'var(--amber)':'var(--rose)'};border-radius:99px"></div>
          </div>
        </div>
      </td>
      <td>${starBar(v.pricing)}</td>
      <td>${starBar(v.comms)}</td>
      <td>${starBar(v.compliance)}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <span style="font-size:18px;color:var(--amber)">★</span>
          <span style="font-family:'DM Mono',monospace;font-size:15px;font-weight:700;color:${overall>=4.5?'var(--green)':overall>=3?'var(--amber)':'var(--rose)'}">${overall.toFixed(2)}</span>
        </div>
      </td>
      <td><span class="badge ${tier.cls}">${tier.label}</span></td>
      <td style="font-size:11px;color:var(--text-3);font-family:'DM Mono',monospace">Mar 2026</td>
      <td>
        <button onclick="openVendorModal(${i})" class="btn btn-ghost" style="padding:4px 10px;font-size:11px">View</button>
      </td>
    </tr>`;
  }).join('');
}

function filterVendors() {
  const search = (document.getElementById('vrSearch')?.value||'').toLowerCase();
  const tier   = document.getElementById('vrFilterTier')?.value||'';
  const cat    = document.getElementById('vrFilterCat')?.value||'';
  filteredVendors = vendorData.filter(v => {
    const overall = overallScore(v);
    const t = tierInfo(overall).label;
    const matchSearch = !search || v.name.toLowerCase().includes(search) || v.cat.toLowerCase().includes(search) || v.country.toLowerCase().includes(search);
    const matchTier   = !tier || t === tier;
    const matchCat    = !cat  || v.cat === cat;
    return matchSearch && matchTier && matchCat;
  });
  renderVendorTable(filteredVendors);
}

document.addEventListener('DOMContentLoaded', () => {
  const si = document.getElementById('vrSearch');
  if(si) si.addEventListener('input', filterVendors);
});

function openVendorModal(idx) {
  const v = filteredVendors[idx];
  if (!v) return;
  const overall = overallScore(v);
  const tier = tierInfo(overall);
  const modal = document.getElementById('vrModal');
  if (!modal) return;
  const titleEl = document.getElementById('vrModalTitle');
  const subEl   = document.getElementById('vrModalSub');
  const bodyEl  = document.getElementById('vrModalBody');
  if (titleEl) titleEl.textContent = v.name;
  if (subEl)   subEl.textContent   = `${v.id} · ${v.cat} · ${v.country}`;
  if (bodyEl) bodyEl.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:18px">
      <div style="text-align:center;padding:14px;background:var(--bg-3);border-radius:10px">
        <div style="font-size:28px;font-weight:700;font-family:'DM Mono',monospace;color:${overall>=4.5?'var(--green)':overall>=3?'var(--amber)':'var(--rose)'}">★ ${overall.toFixed(2)}</div>
        <div style="font-size:11px;color:var(--text-3);margin-top:4px">Overall Score</div>
      </div>
      <div style="text-align:center;padding:14px;background:var(--bg-3);border-radius:10px">
        <div style="font-size:28px;font-weight:700;font-family:'DM Mono',monospace;color:${v.ontime>=95?'var(--green)':v.ontime>=85?'var(--amber)':'var(--rose)'}">${v.ontime}%</div>
        <div style="font-size:11px;color:var(--text-3);margin-top:4px">On-Time Delivery</div>
      </div>
      <div style="text-align:center;padding:14px;background:var(--bg-3);border-radius:10px">
        <div style="font-size:28px;font-weight:700;font-family:'DM Mono',monospace;color:var(--accent-2)">${v.pos}</div>
        <div style="font-size:11px;color:var(--text-3);margin-top:4px">POs This Year</div>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:18px">
      ${[['Quality / Condition',v.quality],['On-Time Delivery',(v.ontime/20)],['Pricing / Value',v.pricing],['Communication',v.comms],['Compliance',v.compliance]].map(([label,val])=>`
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:140px;font-size:12px;color:var(--text-2);flex-shrink:0">${label}</div>
          <div style="flex:1;height:7px;background:var(--bg-3);border-radius:99px">
            <div style="height:100%;width:${(val/5)*100}%;background:${val>=4?'var(--green)':val>=3?'var(--amber)':'var(--rose)'};border-radius:99px;transition:width 0.6s ease"></div>
          </div>
          <span style="font-family:'DM Mono',monospace;font-size:13px;font-weight:700;width:32px;color:${val>=4?'var(--green)':val>=3?'var(--amber)':'var(--rose)'}">${val.toFixed(1)}</span>
        </div>`).join('')}
    </div>
    <div style="display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--bg-3);border-radius:10px">
      <span class="badge ${tier.cls}" style="font-size:12px;padding:5px 12px">${tier.label}</span>
      <span style="font-size:12px;color:var(--text-2)">Last reviewed: <strong style="color:var(--text)">March 2026</strong></span>
      <div class="spacer"></div>
      <button class="btn btn-ghost" style="font-size:12px;padding:6px 12px" onclick="closeVendorModal()">Close</button>
      <button class="btn btn-primary" style="font-size:12px;padding:6px 12px">Edit Score</button>
    </div>`;
  modal.style.display = 'flex';
}

function closeVendorModal() {
  const modal = document.getElementById('vrModal');
  if (modal) modal.style.display = 'none';
}
document.addEventListener('keydown', e => { if(e.key==='Escape') closeVendorModal(); });

function openAddVendor() { alert('Add Vendor form — connect to your backend API.'); }

function exportVendorCSV() {
  const rows = [['ID','Vendor','Category','Country','POs','Quality','OnTime%','Pricing','Comms','Compliance','Overall','Tier']];
  vendorData.forEach(v => {
    const s = overallScore(v);
    rows.push([v.id,v.name,v.cat,v.country,v.pos,v.quality,v.ontime,v.pricing,v.comms,v.compliance,s,tierInfo(s).label]);
  });
  const csv = rows.map(r=>r.join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
  a.download = 'vendor_ratings.csv';
  a.click();
}

// ── Charts for S21 ──
function initVRCharts() {
  chartDefaults();

  // Distribution histogram
  const ctxDist = document.getElementById('chartVRDist');
  if(ctxDist && !ctxDist._chart) {
    const bands = ['1.0–2.0','2.0–3.0','3.0–3.5','3.5–4.0','4.0–4.5','4.5–5.0'];
    const counts = [0,0,0,0,0,0];
    vendorData.forEach(v => {
      const s = overallScore(v);
      if(s<2) counts[0]++; else if(s<3) counts[1]++;
      else if(s<3.5) counts[2]++; else if(s<4) counts[3]++;
      else if(s<4.5) counts[4]++; else counts[5]++;
    });
    ctxDist._chart = new Chart(ctxDist, {
      type:'bar',
      data:{ labels:bands, datasets:[{ label:'Vendors',
        data:counts,
        backgroundColor:['rgba(244,63,94,0.8)','rgba(244,63,94,0.6)','rgba(245,158,11,0.75)','rgba(245,158,11,0.55)','rgba(34,211,165,0.6)','rgba(34,211,165,0.85)'],
        borderRadius:7, borderSkipped:false
      }]},
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{ x:{grid:{display:false},ticks:{color:cv('--text-3')}}, y:{grid:gridOpts(),ticks:{color:cv('--text-3'),stepSize:1}} }
      }
    });
  }

  // Top 8 vendors bar+line
  const top8 = [...vendorData].sort((a,b)=>overallScore(b)-overallScore(a)).slice(0,8);
  const ctxTop = document.getElementById('chartVRTop');
  if(ctxTop && !ctxTop._chart) {
    ctxTop._chart = new Chart(ctxTop, {
      type:'bar',
      data:{
        labels: top8.map(v=>v.name.split(' ')[0]),
        datasets:[{
          label:'Score', data: top8.map(v=>overallScore(v)),
          backgroundColor:'rgba(99,102,241,0.75)', borderRadius:6, borderSkipped:false, yAxisID:'y'
        },{
          label:'On-Time%', data: top8.map(v=>v.ontime),
          type:'line', borderColor:'#f59e0b', backgroundColor:'transparent',
          pointBackgroundColor:'#f59e0b', borderWidth:2, pointRadius:4, yAxisID:'y2', tension:0.3
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{ grid:{display:false}, ticks:{color:cv('--text-3'),font:{size:11}} },
          y:{ grid:gridOpts(), min:3, max:5, ticks:{color:cv('--text-3')} },
          y2:{ position:'right', grid:{display:false}, min:80, max:100, ticks:{color:cv('--text-3'),callback:v=>v+'%'} }
        }
      }
    });
  }

  // Radar – avg across all 5 criteria
  const ctxRadar = document.getElementById('chartVRRadar');
  if(ctxRadar && !ctxRadar._chart) {
    const avg = (key) => +(vendorData.reduce((s,v)=>s+v[key],0)/vendorData.length).toFixed(2);
    ctxRadar._chart = new Chart(ctxRadar, {
      type:'radar',
      data:{
        labels:['Quality','On-Time\n(÷20)','Pricing','Communication','Compliance'],
        datasets:[{
          label:'Avg Score',
          data:[ avg('quality'), +(vendorData.reduce((s,v)=>s+(v.ontime/20),0)/vendorData.length).toFixed(2), avg('pricing'), avg('comms'), avg('compliance') ],
          borderColor:'#6366f1', backgroundColor:'rgba(99,102,241,0.15)',
          pointBackgroundColor:'#6366f1', borderWidth:2, pointRadius:4
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{ r:{
          min:0, max:5, ticks:{stepSize:1,color:cv('--text-3'),backdropColor:'transparent'},
          grid:{color:cv('--chart-grid')}, pointLabels:{color:cv('--text-2'),font:{size:11}}
        }}
      }
    });
  }

  // Trend line
  const ctxTrend = document.getElementById('chartVRTrend');
  if(ctxTrend && !ctxTrend._chart) {
    ctxTrend._chart = new Chart(ctxTrend, {
      type:'line',
      data:{
        labels:['Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'],
        datasets:[{
          label:'Avg Rating', data:[4.48,4.51,4.55,4.58,4.62,4.65,4.69,4.72],
          borderColor:'#22d3a5', backgroundColor:'rgba(34,211,165,0.08)',
          fill:true, tension:0.4, pointRadius:4, pointBackgroundColor:'#22d3a5', borderWidth:2
        }]
      },
      options:{ responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip: tooltipStyle() },
        scales:{
          x:{grid:{display:false},ticks:{color:cv('--text-3')}},
          y:{grid:gridOpts(),min:4.0,max:5.0,ticks:{color:cv('--text-3')}}
        }
      }
    });
  }

  // Render table after charts
  renderVendorTable(vendorData);
}

// ═══════════════════════════════════════════════════════════════
// ══════════════════════════════════════
// SETTINGS MANAGEMENT
// ══════════════════════════════════════

// Font size management
let currentFontSize = parseInt(localStorage.getItem('procureflow-fontsize') || '14');

function updateFontSizeDisplay() {
  document.documentElement.style.fontSize = currentFontSize + 'px';
  const percentage = Math.round((currentFontSize / 14) * 100);
  const dispEl = document.getElementById('fontSizeDisplay');
  const valEl  = document.getElementById('fontSizeValue');
  if (dispEl) dispEl.textContent = percentage + '%';
  if (valEl)  valEl.textContent  = currentFontSize + 'px';
  localStorage.setItem('procureflow-fontsize', currentFontSize);
}

function increaseFontSize() {
  if(currentFontSize < 20) {
    currentFontSize++;
    updateFontSizeDisplay();
  }
}

function decreaseFontSize() {
  if(currentFontSize > 10) {
    currentFontSize--;
    updateFontSizeDisplay();
  }
}

function resetFontSize() {
  currentFontSize = 14;
  updateFontSizeDisplay();
}

// Theme management
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('procureflow-theme', theme);

  // Update topbar theme toggle icon (present on all pages)
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) themeToggle.textContent = theme === 'dark' ? '☾' : '☀';

  // Update settings-page theme buttons (only on settings.html)
  const darkBtn  = document.getElementById('theme-dark');
  const lightBtn = document.getElementById('theme-light');
  if (darkBtn) darkBtn.style.cssText = theme === 'dark'
    ? 'background:var(--accent-dim);color:var(--accent-2);border:1px solid var(--accent)'
    : 'background:var(--card);color:var(--text-2);border:1px solid var(--divider)';
  if (lightBtn) lightBtn.style.cssText = theme === 'light'
    ? 'background:var(--accent-dim);color:var(--accent-2);border:1px solid var(--accent)'
    : 'background:var(--card);color:var(--text-2);border:1px solid var(--divider)';
}

// Display preferences — these are only called from settings.html checkboxes,
// but guard anyway so a stray call on another page doesn't crash.
function toggleCompactMode() {
  const el = document.getElementById('compactMode');
  const isEnabled = el ? el.checked : false;
  document.body.classList.toggle('compact-mode', isEnabled);
  localStorage.setItem('procureflow-compact', isEnabled);
}

function toggleAnimations() {
  const el = document.getElementById('animationsEnabled');
  const isEnabled = el ? el.checked : true;
  document.body.classList.toggle('no-animations', !isEnabled);
  localStorage.setItem('procureflow-animations', isEnabled);
}

function toggleHighContrast() {
  const el = document.getElementById('highContrast');
  const isEnabled = el ? el.checked : false;
  document.body.classList.toggle('high-contrast', isEnabled);
  localStorage.setItem('procureflow-contrast', isEnabled);
}

// Dashboard preferences
function toggleKPILabels() {
  const el = document.getElementById('showKPILabels');
  const isEnabled = el ? el.checked : true;
  localStorage.setItem('procureflow-kpi-labels', isEnabled);
  document.querySelectorAll('.kpi-label').forEach(el => el.style.display = isEnabled ? 'block' : 'none');
}

function toggleAutoRefresh() {
  const el = document.getElementById('autoRefresh');
  const isEnabled = el ? el.checked : false;
  localStorage.setItem('procureflow-auto-refresh', isEnabled);
}

function toggleNotifications() {
  const el = document.getElementById('showNotifications');
  const isEnabled = el ? el.checked : true;
  localStorage.setItem('procureflow-notifications', isEnabled);
  if (isEnabled && Notification && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

// Data & Privacy
function clearAllSettings() {
  if (confirm('Are you sure you want to clear all settings? This will reset to defaults.')) {
    ['procureflow-fontsize','procureflow-theme','procureflow-compact',
     'procureflow-animations','procureflow-contrast','procureflow-kpi-labels',
     'procureflow-auto-refresh','procureflow-notifications']
      .forEach(k => localStorage.removeItem(k));

    currentFontSize = 14;
    _setCheck('compactMode',       false);
    _setCheck('animationsEnabled', true);
    _setCheck('highContrast',      false);
    _setCheck('showKPILabels',     true);
    _setCheck('autoRefresh',       false);
    _setCheck('showNotifications', true);

    updateFontSizeDisplay();
    document.body.classList.remove('compact-mode', 'no-animations', 'high-contrast');
    setTheme('dark');
    alert('All settings have been reset to defaults.');
  }
}

function exportSettings() {
  const settings = {
    fontsize: localStorage.getItem('procureflow-fontsize') || '14',
    theme: localStorage.getItem('procureflow-theme') || 'dark',
    compact: localStorage.getItem('procureflow-compact') === 'true',
    animations: localStorage.getItem('procureflow-animations') !== 'false',
    contrast: localStorage.getItem('procureflow-contrast') === 'true',
    kpi_labels: localStorage.getItem('procureflow-kpi-labels') !== 'false',
    auto_refresh: localStorage.getItem('procureflow-auto-refresh') === 'true',
    notifications: localStorage.getItem('procureflow-notifications') !== 'false',
    exported_at: new Date().toISOString()
  };
  
  const dataStr = JSON.stringify(settings, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'procureflow-settings.json';
  link.click();
  URL.revokeObjectURL(url);
}

// Helper: safely set a checkbox value only if the element exists
function _setCheck(id, val) {
  const el = document.getElementById(id);
  if (el) el.checked = val;
}

// Load settings on page load
function loadSettings() {
  // Font size — applies everywhere (just CSS on <html>)
  currentFontSize = parseInt(localStorage.getItem('procureflow-fontsize') || '14');
  updateFontSizeDisplay();

  // Theme — applies everywhere
  const savedTheme = localStorage.getItem('procureflow-theme') || 'dark';
  setTheme(savedTheme);

  // Body classes — apply everywhere
  const isCompact = localStorage.getItem('procureflow-compact') === 'true';
  if (isCompact) document.body.classList.add('compact-mode');
  _setCheck('compactMode', isCompact);

  const animationsOn = localStorage.getItem('procureflow-animations') !== 'false';
  if (!animationsOn) document.body.classList.add('no-animations');
  _setCheck('animationsEnabled', animationsOn);

  const isContrast = localStorage.getItem('procureflow-contrast') === 'true';
  if (isContrast) document.body.classList.add('high-contrast');
  _setCheck('highContrast', isContrast);

  // KPI labels — applies everywhere
  const showLabels = localStorage.getItem('procureflow-kpi-labels') !== 'false';
  _setCheck('showKPILabels', showLabels);
  if (!showLabels) {
    document.querySelectorAll('.kpi-label').forEach(el => el.style.display = 'none');
  }

  // Settings-page-only checkboxes
  _setCheck('autoRefresh',        localStorage.getItem('procureflow-auto-refresh') === 'true');
  _setCheck('showNotifications',  localStorage.getItem('procureflow-notifications') !== 'false');
}

// ══════════════════════════════════════
// BOOT
// ══════════════════════════════════════



// ═══════════════════════════════════════════════════════════════
// BOOT — runs on every page
// ═══════════════════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  chartDefaults();
  // Run chart inits for canvases present on this page
  reInitPageCharts();
  // Vendor table (S21) — render if present
  if (typeof renderVendorTable === 'function' && document.getElementById('vrTableBody')) {
    renderVendorTable(vendorData);
  }
  // Vendor search listener
  const si = document.getElementById('vrSearch');
  if (si) si.addEventListener('input', filterVendors);
  // Close vendor modal on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeVendorModal && closeVendorModal();
  });
});
	
	

// ── Active nav highlight on scroll ──
const sections = document.querySelectorAll('.kit-section, [id]');
const navLinks = document.querySelectorAll('.kit-nav a');
window.addEventListener('scroll', () => {
  let current = '';
  document.querySelectorAll('[id]').forEach(el => {
    if (window.scrollY >= el.offsetTop - 80) current = el.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}, { passive: true });
	
// ── Accordion ──
function toggleAccordion(header) {
  const isOpen = header.classList.contains('open');
  // Close all
  document.querySelectorAll('.accordion-header').forEach(h => {
    h.classList.remove('open');
    h.nextElementSibling.classList.remove('open');
  });
  if (!isOpen) {
    header.classList.add('open');
    header.nextElementSibling.classList.add('open');
  }
}

// ── Modals ──
function openModal(id) {
  const overlay = document.getElementById(id);
  overlay.style.display = 'flex';
  requestAnimationFrame(() => overlay.classList.add('open'));
}
function closeModal(id) {
  const overlay = document.getElementById(id);
  overlay.classList.remove('open');
  setTimeout(() => overlay.style.display = 'none', 200);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      m.classList.remove('open');
      setTimeout(() => m.style.display = 'none', 200);
    });
  }
});
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ── Tabs ──
function switchTab(tabEl, panelId) {
  tabEl.closest('.demo-body').querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tabEl.closest('.demo-body').querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  tabEl.classList.add('active');
  document.getElementById(panelId).classList.add('active');
}
	
// Tabs
function swTab(el,id){
  el.closest('.demo-body').querySelectorAll('.tab-btn').forEach(t=>t.classList.remove('on'));
  el.closest('.demo-body').querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('on'));
  el.classList.add('on');document.getElementById(id).classList.add('on');
}

// ── Toast ──
function showToast(type, icon, title, msg) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icon}</span>
    <div><div style="font-weight:700;font-size:13px">${title}</div>
    <div style="font-size:12px;color:var(--text-2);margin-top:2px">${msg}</div></div>
    <button class="toast-close" onclick="this.closest('.toast').remove()">×</button>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ── Star rating ──
function setRating(n) {
  const stars = document.querySelectorAll('#star-rating .star');
  stars.forEach((s, i) => {
    s.className = i < n ? 'star filled' : 'star empty';
  });
}
