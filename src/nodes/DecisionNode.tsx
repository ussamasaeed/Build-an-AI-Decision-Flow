import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
export type DecisionNodeData = { label: string; prompt: string };
export type DecisionFlowNode = Node<DecisionNodeData, 'decision'>;
export function DecisionNode({ data, selected }: NodeProps<DecisionFlowNode>) {
  return <div className={`decision-node ${selected ? 'selected' : ''}`}>
    <div className="node-top"><span className="node-icon">✳</span><span>AI DECISION</span><span className="node-status">READY</span></div>
    <div className="node-title">{data.label || 'Untitled decision'}</div>
    <div className="node-prompt">{data.prompt || 'Add a prompt in the inspector…'}</div>
    <div className="node-outputs"><span>YES <i className="yes-dot" /></span><span>NO <i className="no-dot" /></span></div>
    <Handle type="target" position={Position.Top} id="input" />
    <Handle type="source" position={Position.Bottom} id="yes" style={{ left: '30%' }} />
    <Handle type="source" position={Position.Bottom} id="no" style={{ left: '70%' }} />
  </div>;
}
