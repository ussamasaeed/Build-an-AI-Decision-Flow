import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap, addEdge, applyEdgeChanges,
  applyNodeChanges, type Connection, type Edge, type EdgeChange,
  type NodeChange, type NodeTypes, MarkerType, BackgroundVariant,
} from '@xyflow/react';
import { DecisionNode, type DecisionFlowNode, type DecisionNodeData } from './nodes/DecisionNode';

type FlowNode = DecisionFlowNode;
const nodeTypes: NodeTypes = { decision: DecisionNode };
const STORAGE_KEY = 'decision-flow:graph:v1';
const starter: { nodes: FlowNode[]; edges: Edge[] } = {
  nodes: [
    { id: 'decision-1', type: 'decision', position: { x: 260, y: 130 }, data: { label: 'Qualify lead', prompt: 'Does this lead match our ideal customer profile? Consider company size, industry, and stated need. Return YES or NO only.' } },
    { id: 'decision-2', type: 'decision', position: { x: 40, y: 430 }, data: { label: 'High priority', prompt: 'Is the lead showing clear buying intent? Return YES or NO only.' } },
    { id: 'decision-3', type: 'decision', position: { x: 480, y: 430 }, data: { label: 'Needs nurturing', prompt: 'Would educational follow-up be useful for this lead? Return YES or NO only.' } },
  ],
  edges: [
    { id: 'e1', source: 'decision-1', sourceHandle: 'yes', target: 'decision-2', targetHandle: 'input', type: 'smoothstep', label: 'YES', labelStyle: { fill: '#50d6a0', fontWeight: 700 }, style: { stroke: '#50d6a0', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#50d6a0' } },
    { id: 'e2', source: 'decision-1', sourceHandle: 'no', target: 'decision-3', targetHandle: 'input', type: 'smoothstep', label: 'NO', labelStyle: { fill: '#f08c8c', fontWeight: 700 }, style: { stroke: '#f08c8c', strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#f08c8c' } },
  ],
};
function readGraph() {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw) as { nodes: FlowNode[]; edges: Edge[] }; } catch { /* use starter graph */ }
  return starter;
}
export default function App() {
  const [graph, setGraph] = useState(readGraph);
  const [selectedId, setSelectedId] = useState<string | null>('decision-1');
  const [saved, setSaved] = useState(true);
  const [flowName, setFlowName] = useState('Lead qualification');
  const [showHelp, setShowHelp] = useState(false);
  const nodes = graph.nodes;
  const edges = graph.edges;
  const selectedNode = nodes.find(n => n.id === selectedId) ?? null;
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(graph)); setSaved(true); }, [graph]);
  const onNodesChange = useCallback((changes: NodeChange[]) => { setSaved(false); setGraph(g => ({ ...g, nodes: applyNodeChanges(changes, g.nodes) as FlowNode[] })); }, []);
  const onEdgesChange = useCallback((changes: EdgeChange[]) => { setSaved(false); setGraph(g => ({ ...g, edges: applyEdgeChanges(changes, g.edges) })); }, []);
  const onConnect = useCallback((connection: Connection) => {
    const isYes = connection.sourceHandle === 'yes';
    const color = isYes ? '#50d6a0' : '#f08c8c';
    setGraph(g => ({ ...g, edges: addEdge({ ...connection, id: `edge-${crypto.randomUUID()}`, type: 'smoothstep', label: isYes ? 'YES' : 'NO', labelStyle: { fill: color, fontWeight: 700 }, style: { stroke: color, strokeWidth: 2 }, markerEnd: { type: MarkerType.ArrowClosed, color } }, g.edges) }));
  }, []);
  const addNode = () => {
    const id = `decision-${crypto.randomUUID()}`;
    const node: FlowNode = { id, type: 'decision', position: { x: 260 + Math.random() * 100, y: 180 + Math.random() * 80 }, data: { label: `Decision ${nodes.length + 1}`, prompt: 'Evaluate the provided context and return YES or NO only.' } };
    setGraph(g => ({ ...g, nodes: [...g.nodes, node] })); setSelectedId(id);
  };
  const updateSelected = (patch: Partial<DecisionNodeData>) => {
    if (!selectedId) return;
    setGraph(g => ({ ...g, nodes: g.nodes.map(n => n.id === selectedId ? { ...n, data: { ...n.data, ...patch } } : n) }));
  };
  const deleteSelected = () => {
    if (!selectedId) return;
    setGraph(g => ({ nodes: g.nodes.filter(n => n.id !== selectedId), edges: g.edges.filter(e => e.source !== selectedId && e.target !== selectedId) })); setSelectedId(null);
  };
  const clearGraph = () => { if (confirm('Start a new empty workflow? This replaces the current local graph.')) { setGraph({ nodes: [], edges: [] }); setSelectedId(null); } };
  const exportGraph = () => {
    const blob = new Blob([JSON.stringify({ name: flowName, ...graph }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'decision-flow.json'; a.click(); URL.revokeObjectURL(url);
  };
  const nodeCount = useMemo(() => nodes.length.toString().padStart(2, '0'), [nodes.length]);
  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">✳</div><div><strong>decision<span>flow</span></strong><small>AI WORKFLOW STUDIO</small></div></div>
      <div className="crumb"><span>WORKSPACES</span><b>/</b><input aria-label="Workflow name" value={flowName} onChange={e => setFlowName(e.target.value)} /></div>
      <div className="top-actions"><span className="save-state"><i className="live-dot" />{saved ? 'All changes saved' : 'Saving…'}</span><button className="quiet-button" onClick={() => setShowHelp(v => !v)}>Guide</button><button className="export-button" onClick={exportGraph}>Export JSON <span>↗</span></button></div>
    </header>
    <div className="workspace">
      <aside className="left-rail">
        <div className="rail-label">BUILD</div>
        <button className="rail-tool active" title="Flow editor"><span>⌘</span></button>
        <button className="rail-tool" title="Add decision" onClick={addNode}><span>＋</span></button>
        <div className="rail-spacer" />
        <button className="rail-tool" title="New workflow" onClick={clearGraph}><span>▤</span></button>
        <div className="avatar">DF</div>
      </aside>
      <section className="editor-area">
        <div className="editor-toolbar"><div><span className="eyebrow">VISUAL EDITOR</span><h1>Workflow canvas</h1></div><div className="canvas-actions"><span className="metric"><b>{nodeCount}</b> NODES</span><span className="metric"><b>{edges.length.toString().padStart(2, '0')}</b> CONNECTIONS</span><button className="add-button" onClick={addNode}><span>＋</span> Add decision</button></div></div>
        <div className="canvas-wrap"><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={(_, n) => setSelectedId(n.id)} onPaneClick={() => setSelectedId(null)} fitView fitViewOptions={{ padding: 0.25 }} deleteKeyCode={['Backspace', 'Delete']} proOptions={{ hideAttribution: true }} defaultEdgeOptions={{ type: 'smoothstep' }}>
          <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#26304a" /><MiniMap nodeColor="#333e5b" maskColor="rgba(7, 11, 23, .7)" /><Controls />
        </ReactFlow>
        {nodes.length === 0 && <div className="empty-canvas"><div className="empty-icon">＋</div><h3>Your canvas is clear</h3><p>Add a decision node to start building your AI workflow.</p><button className="add-button" onClick={addNode}>＋ Add first decision</button></div>}
        </div>
        <footer className="canvas-footer"><div><span className="footer-key">⌘</span> Drag to move <span className="footer-sep">·</span> Scroll to zoom <span className="footer-sep">·</span> Select a node to edit</div><div className="legend"><span><i className="yes-dot"/> YES PATH</span><span><i className="no-dot"/> NO PATH</span></div></footer>
      </section>
      <aside className="inspector">
        <div className="inspector-head"><div><span className="eyebrow">CONFIGURATION</span><h2>Inspector</h2></div><span className="inspector-icon">☷</span></div>
        {showHelp && <div className="help-card"><b>Quick guide</b><p>Add a decision, select it to edit its prompt, then drag from its bottom YES or NO handle to another node’s top handle.</p></div>}
        {selectedNode ? <>
          <div className="section-heading"><span className="tiny-icon">✳</span> DECISION NODE <span className="node-id">{selectedNode.id.slice(0, 13)}</span></div>
          <label className="field-label" htmlFor="node-title">Node name</label><input id="node-title" className="text-field" value={selectedNode.data.label} onChange={e => updateSelected({ label: e.target.value })} placeholder="e.g. Check eligibility" />
          <label className="field-label prompt-label" htmlFor="node-prompt">AI prompt <span>REQUIRED</span></label><textarea id="node-prompt" className="prompt-field" value={selectedNode.data.prompt} onChange={e => updateSelected({ prompt: e.target.value })} placeholder="Describe the decision this node should make…" rows={8}/>
          <p className="field-hint">Write a clear question. The AI will evaluate the input and return a YES or NO decision.</p>
          <div className="output-heading">OUTPUT BRANCHES</div>
          <div className="branch-row"><div className="branch-symbol yes">✓</div><div><b>YES</b><small>Positive condition met</small></div><span className="branch-line yes-line"/></div>
          <div className="branch-row"><div className="branch-symbol no">×</div><div><b>NO</b><small>Condition not met</small></div><span className="branch-line no-line"/></div>
          <div className="inspector-bottom"><button className="delete-button" onClick={deleteSelected}>Delete node</button><span>Changes save automatically</span></div>
        </> : <div className="no-selection"><div className="select-illustration">⌖</div><h3>Select a node</h3><p>Choose a decision node on the canvas to edit its name and AI prompt.</p><button className="add-button full" onClick={addNode}>＋ Add decision node</button></div>}
        <div className="inspector-note"><span>✧</span><p><b>Coming next</b><br/>Run workflows with Inngest and evaluate decisions with OpenAI.</p></div>
      </aside>
    </div>
  </main>;
}
