const { useState, useEffect, useRef } = React;

// --- DUMMY DATA --- //
const dummyConflicts = [
  { id: 1, entity: "Global Trade Corp (Tax ID: 902-12)", taxReport: "$0", customsImport: "$5,240,000", status: "High Risk" },
  { id: 2, entity: "Apex Shell Holdings", taxReport: "$12,000", customsImport: "$840,000", status: "Medium Risk" },
];

const dummyApprovals = [
  { id: 1, requestor: "Tax Authority", target: "Customs Dataset #429", reason: "Audit #8812 - Suspicion of smuggling", sigTax: true, sigCustoms: false, sigRegistry: true },
  { id: 2, requestor: "Business Registry", target: "Tax Authority Dataset #12", reason: "Verify UBOs for newly registered entity", sigTax: true, sigCustoms: true, sigRegistry: true },
];

// --- COMPONENTS --- //

const Sidebar = ({ activeTab, setActiveTab }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <i data-lucide="shield" className="logo-icon"></i>
        <h2 style={{ fontSize: '1.25rem' }}>Sentinel</h2>
      </div>
      <div className="nav-links">
        <div className={`nav-item ${activeTab === 'network' ? 'active' : ''}`} onClick={() => setActiveTab('network')}>
          <i data-lucide="network"></i> Network Explorer
        </div>
        <div className={`nav-item ${activeTab === 'ingestion' ? 'active' : ''}`} onClick={() => setActiveTab('ingestion')}>
          <i data-lucide="database"></i> Ingestion Portal
        </div>
        <div className={`nav-item ${activeTab === 'conflicts' ? 'active' : ''}`} onClick={() => setActiveTab('conflicts')}>
          <i data-lucide="alert-triangle"></i> Conflict Reports
        </div>
        <div className={`nav-item ${activeTab === 'approvals' ? 'active' : ''}`} onClick={() => setActiveTab('approvals')}>
          <i data-lucide="key"></i> Multi-Sig Access
        </div>
      </div>
    </div>
  );
};

const IngestionPortal = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [logs, setLogs] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const processFile = (file) => {
    setIsProcessing(true);
    setLogs([`[SYSTEM] Initiating PSI Middleware...`]);

    setTimeout(() => {
      setLogs(prev => [...prev, `[READ] Received ${file.name} (4,212 records)`]);

      let step = 0;
      const interval = setInterval(() => {
        step++;
        setLogs(prev => [...prev, `[HASHING] Applying AES-256 + Salt to Row #${step * 100} Identity Key`]);
        if (step > 4) {
          clearInterval(interval);
          setLogs(prev => [...prev, `[SUCCESS] Differential Privacy noise injected. Data pushed to Graph.`]);
          setIsProcessing(false);
        }
      }, 500);
    }, 800);
  };

  return (
    <div className="panel animate-fade">
      <h2 className="mb-2">Multi-Agency Ingestion Portal</h2>
      <p className="mb-6">Securely upload datasets. Sensitive PII is hashed client-side before entering the central graph.</p>

      <div
        className={`dropzone ${isDragging ? 'drag-active' : ''}`}
        onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
      >
        <i data-lucide="upload-cloud" className="drop-icon"></i>
        <h3>Drag & Drop Dataset Here</h3>
        <p>Supports .csv, .json (Max 5GB)</p>
        <button className="btn mt-4" style={{ marginTop: '1rem' }} disabled={isProcessing}>
          {isProcessing ? 'Processing...' : 'Select File'}
        </button>
      </div>

      {logs.length > 0 && (
        <div className="hashing-log">
          {logs.map((log, i) => (
            <div key={i} className="log-line">{log}</div>
          ))}
        </div>
      )}
    </div>
  );
};

const NetworkExplorer = () => {
  const cyRef = useRef(null);

  useEffect(() => {
    // Initialize Cytoscape
    if (document.getElementById('cy')) {
      const cy = cytoscape({
        container: document.getElementById('cy'),
        elements: [
          // Nodes
          { data: { id: 'a', name: 'Global Trade Corp', type: 'Entity', risk: 'High' }, classes: 'high-risk' },
          { data: { id: 'b', name: 'Apex Holdings', type: 'Entity', risk: 'High' }, classes: 'high-risk' },
          { data: { id: 'c', name: 'Omega Logistics', type: 'Entity', risk: 'High' }, classes: 'high-risk' },
          { data: { id: 'd', name: 'John Doe', type: 'Individual' } },
          { data: { id: 'e', name: 'Acme Supplies', type: 'Entity' } },
          // Edges (Circular Ownership)
          { data: { id: 'ab', source: 'a', target: 'b', label: 'OWNED_BY' } },
          { data: { id: 'bc', source: 'b', target: 'c', label: 'OWNED_BY' } },
          { data: { id: 'ca', source: 'c', target: 'a', label: 'OWNED_BY' } }, // Circular!
          { data: { id: 'ea', source: 'e', target: 'a', label: 'TRANSACTED_WITH' } },
          { data: { id: 'db', source: 'd', target: 'b', label: 'REGISTERED_AT' } }
        ],
        style: [
          {
            selector: 'node',
            style: {
              'label': 'data(name)',
              'background-color': '#3b82f6',
              'color': '#fff',
              'text-valign': 'bottom',
              'text-halign': 'center',
              'text-margin-y': 5,
              'font-size': '10px',
              'width': 30,
              'height': 30
            }
          },
          {
            selector: 'node.high-risk',
            style: {
              'background-color': '#ef4444',
              'border-width': 4,
              'border-color': 'rgba(239, 68, 68, 0.4)',
              'width': 40,
              'height': 40
            }
          },
          {
            selector: 'edge',
            style: {
              'width': 2,
              'line-color': 'rgba(255,255,255,0.2)',
              'target-arrow-color': 'rgba(255,255,255,0.2)',
              'target-arrow-shape': 'triangle',
              'curve-style': 'bezier',
              'label': 'data(label)',
              'font-size': '8px',
              'color': '#94a3b8',
              'text-rotation': 'autorotate'
            }
          }
        ],
        layout: {
          name: 'cose',
          padding: 50,
          animate: true,
          animationDuration: 1000
        }
      });
      cyRef.current = cy;
    }
  }, []);

  return (
    <div className="panel animate-fade" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <h2 className="mb-2">Network Explorer</h2>
          <p>Graph analytics detecting hidden fraudulent networks. <span className="text-red">Red nodes</span> indicate high-degree centrality and <strong className="text-red">Circular Ownership</strong>.</p>
        </div>
        <div className="risk-badge" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <i data-lucide="alert-circle" style={{ width: 14, height: 14 }}></i> Risk: High (Louvain Modularity)
        </div>
      </div>

      <div className="graph-container" style={{ flex: 1, minHeight: 0 }}>
        <div className="graph-overlay">
          <div style={{ background: 'rgba(0,0,0,0.7)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.75rem', border: '1px solid rgba(255,255,255,0.1)' }}>
            <strong>Algorithms Active:</strong><br />
            - PageRank Centrality<br />
            - Louvain Community Detection
          </div>
        </div>
        <div id="cy"></div>
      </div>
    </div>
  );
};

const ConflictReport = () => {
  return (
    <div className="panel animate-fade">
      <h2 className="mb-2">Cross-Agency Match Conflicts</h2>
      <p className="mb-6">Automatically highlights discrepancies between datasets (e.g., Tax vs. Customs reporting) via Private Set Intersection matches.</p>

      <table className="data-table">
        <thead>
          <tr>
            <th>Entity / Individual</th>
            <th>Tax Revenue Reported</th>
            <th>Customs Imports</th>
            <th>System Flag</th>
          </tr>
        </thead>
        <tbody>
          {dummyConflicts.map(c => (
            <tr key={c.id}>
              <td style={{ fontWeight: 500 }}>{c.entity}</td>
              <td className={c.taxReport === "$0" ? "text-red" : ""}>{c.taxReport}</td>
              <td className="text-red">{c.customsImport}</td>
              <td>
                <span className="risk-badge">{c.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const MultiSigApproval = () => {
  return (
    <div className="panel animate-fade">
      <h2 className="mb-2">Multi-Agency Access Requests</h2>
      <p className="mb-6">Cryptographic multi-sig approvals required to unmask PII or access combined datasets across agency silos.</p>

      <div className="approval-list">
        {dummyApprovals.map(req => (
          <div key={req.id} className="approval-item">
            <div>
              <h4 style={{ marginBottom: '0.25rem' }}>{req.requestor} → {req.target}</h4>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Reason: {req.reason}</p>
            </div>

            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Tax Auth</div>
                <div className={`sig-dot ${req.sigTax ? 'approved' : ''}`} style={{ margin: '0 auto' }}></div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Customs</div>
                <div className={`sig-dot ${req.sigCustoms ? 'approved' : ''}`} style={{ margin: '0 auto' }}></div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Registry</div>
                <div className={`sig-dot ${req.sigRegistry ? 'approved' : ''}`} style={{ margin: '0 auto' }}></div>
              </div>

              <button className="btn" style={{ marginLeft: '1rem', padding: '0.4rem 0.8rem', fontSize: '0.75rem' }} disabled={req.sigTax && req.sigCustoms && req.sigRegistry}>
                {req.sigTax && req.sigCustoms && req.sigRegistry ? 'Authorized' : 'Approve'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT --- //
const App = () => {
  const [activeTab, setActiveTab] = useState('network');

  useEffect(() => {
    // Re-initialize Lucide icons when component or tab changes
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }, [activeTab]);

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="main-content">
        <div className="topbar">
          <div>
            <h1 style={{ marginBottom: '0.25rem' }}>Dashboard Overview</h1>
            <p>System status: <span className="text-green">Online</span> &bull; 14,204,912 Nodes Indexed</p>
          </div>
          <div className="agency-badge">
            <i data-lucide="user-check" style={{ width: 16, height: 16 }}></i>
            Tax Authority Admin
          </div>
        </div>

        {activeTab === 'network' && <NetworkExplorer />}
        {activeTab === 'ingestion' && <IngestionPortal />}
        {activeTab === 'conflicts' && <ConflictReport />}
        {activeTab === 'approvals' && <MultiSigApproval />}

        {/* Technical Architecture Overlay (Optional/Footer) */}
        <div style={{ marginTop: '3rem', fontSize: '0.75rem', color: '#475569', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
          Security: AES-256 | Processing: Spark/GraphX | Analysis: Louvain Modularity | Privacy: Differential Privacy
        </div>
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
