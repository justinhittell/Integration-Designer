import { useState, useCallback } from 'react';
import { useStore } from '../../store';
import { getTheme } from '../../theme';
import { SEEDED_PATTERNS } from '../../data/seededPatterns';
import type { OrcNode, OrcWire, RecruitingActionType } from '../../types';

const ACTION_LABELS: Record<RecruitingActionType, string> = {
  move: 'Move',
  sendNotification: 'Send Notification',
  sendInterviewInvite: 'Send Interview Invite',
  requestAssessment: 'Request Assessment',
  requestInformation: 'Request Information',
  initiateBackgroundCheck: 'Initiate Background Check',
  requestTaxCredit: 'Request Tax Credit Screening',
  moveToHR: 'Move to HR',
  addPendingWorker: 'Add Pending Worker',
};

const EVENT_LABELS: Record<string, string> = {
  onEnter: 'on enter',
  onLeave: 'on leave',
  onEvent: 'on event',
};

const STATE_TYPE_NOTES: Record<string, string> = {
  entry: 'entry',
  approval: 'approval',
  terminalRejected: 'terminal: rejected',
  terminalWithdrawn: 'terminal: withdrawn',
};

function renderHopLines(wire: OrcWire, nodeMap: Record<string, OrcNode>): string[] {
  const lines: string[] = [];
  const src = nodeMap[wire.from];
  const tgt = nodeMap[wire.to];
  if (!src || !tgt) return lines;

  lines.push(`### ${src.label} → ${tgt.label}`);

  const mechNode = src.category === 'capability' ? src : tgt.category === 'capability' ? tgt : null;
  if (mechNode) {
    let mech = `${mechNode.kind}`;
    if (mechNode.kind === 'OICIntegration' && mechNode.fields['integrationName']) {
      mech += ` — ${mechNode.fields['integrationName']}`;
    }
    if (mechNode.kind === 'RESTAPICall' && mechNode.fields['method']) {
      mech += ` (${mechNode.fields['method']})`;
    }
    lines.push(`- **Mechanism:** ${mech}`);
  }

  const schedNode = [src, tgt].find(
    (n) => (n.kind === 'HCMExtract' && n.fields['schedule']) ||
      (n.kind === 'OICIntegration' && n.fields['triggerType']) ||
      (n.kind === 'BusinessEvent' && n.fields['eventName']) ||
      (n.kind === 'ATOMFeed' && n.fields['pollFrequency'])
  );
  if (schedNode) {
    if (schedNode.kind === 'HCMExtract') lines.push(`- **Schedule:** ${schedNode.fields['schedule']}`);
    if (schedNode.kind === 'OICIntegration') lines.push(`- **Trigger:** ${schedNode.fields['triggerType']}`);
    if (schedNode.kind === 'BusinessEvent') lines.push(`- **Event:** ${schedNode.fields['eventName']}`);
    if (schedNode.kind === 'ATOMFeed') lines.push(`- **Poll Frequency:** ${schedNode.fields['pollFrequency']}`);
  }

  const intent = wire.intent ?? (wire.style === 'dashed' ? 'userInteraction' : 'dataflow');
  const intentLabel =
    intent === 'userInteraction' ? 'User Interaction (dashed)' :
    intent === 'trigger' ? 'Trigger (dashed)' :
    intent === 'transition' ? 'Transition (solid)' :
    'Dataflow (solid)';
  lines.push(`- **Intent:** ${intentLabel}`);
  if (wire.label) lines.push(`- **Data:** ${wire.label}`);

  const mechIsOIC = src.kind === 'OICIntegration' || tgt.kind === 'OICIntegration';
  if (mechIsOIC) lines.push('- **Error/Retry:** OIC handles retries and error routing');

  lines.push('');
  return lines;
}

function buildRecruitingWorkflowLines(
  designName: string,
  nodes: OrcNode[],
  nodeMap: Record<string, OrcNode>
): string[] {
  const lines: string[] = [];
  const phases = nodes
    .filter((n) => n.category === 'group' && n.groupType === 'phase')
    .map((n, idx) => ({ node: n, idx }))
    .sort((a, b) => {
      const oa = a.node.recruiting?.phaseOrder ?? Number.MAX_SAFE_INTEGER;
      const ob = b.node.recruiting?.phaseOrder ?? Number.MAX_SAFE_INTEGER;
      return oa !== ob ? oa - ob : a.idx - b.idx;
    })
    .map((e) => e.node);

  if (phases.length === 0) return lines;

  lines.push(`## Recruiting Workflow (Candidate Selection Process: ${designName})`);
  lines.push('');

  for (const phase of phases) {
    const mandatory = phase.recruiting?.mandatory;
    lines.push(`### ${phase.label}${mandatory ? ' [mandatory]' : ''}`);

    const states = nodes.filter((n) => n.category === 'state' && n.parentId === phase.id);
    const stateLabels = states.map((s) => {
      const note = s.recruiting?.stateType ? STATE_TYPE_NOTES[s.recruiting.stateType] : undefined;
      return note ? `${s.label} (${note})` : s.label;
    });
    lines.push(`- States: ${stateLabels.length > 0 ? stateLabels.join(', ') : '(none)'}`);

    const actionEntries: string[] = [];
    for (const state of states) {
      for (const action of state.recruiting?.actions ?? []) {
        const target = action.targetNodeId ? nodeMap[action.targetNodeId] : undefined;
        let entry = `${state.label} — ${ACTION_LABELS[action.type]} (${EVENT_LABELS[action.event] ?? action.event}`;
        if (action.condition) entry += `, condition: ${action.condition}`;
        entry += ')';
        if (target) entry += ` → fires ${target.label}`;
        actionEntries.push(entry);
      }
    }
    if (actionEntries.length > 0) {
      lines.push('- Automated actions:');
      for (const entry of actionEntries) lines.push(`    - ${entry}`);
    }
    lines.push('');
  }

  return lines;
}

function buildSpec(
  designName: string,
  nodes: OrcNode[],
  wires: OrcWire[]
): string {
  const now = new Date().toLocaleString();
  const systemNodes = nodes.filter((n) => n.category === 'system');
  const capNodes = nodes.filter((n) => n.category === 'capability');

  // Determine direction heuristic
  const hasHCM = nodes.some((n) => n.kind === 'OracleFusionHCM' || n.kind === 'ORC');
  const hasExternal = nodes.some((n) => ['ThirdPartyVendor', 'Beamery', 'Workday'].includes(n.kind));
  let direction = 'integration';
  if (hasHCM && hasExternal) direction = 'bidirectional';
  else if (capNodes.some((n) => ['HCMExtract', 'BIPublisher', 'ATOMFeed', 'BusinessEvent'].includes(n.kind))) direction = 'outbound';
  else if (capNodes.some((n) => ['HDLLoad', 'RESTAPICall'].includes(n.kind))) direction = 'inbound';

  const lines: string[] = [];

  lines.push(`# ${designName} — Integration Design`);
  lines.push('');
  lines.push(`Generated: ${now}`);
  lines.push('');

  // Overview
  lines.push('## Overview');
  lines.push('');
  if (systemNodes.length > 0) {
    lines.push('**Systems involved:**');
    for (const n of systemNodes) {
      const env = n.fields['environment'] as string | undefined;
      lines.push(`- ${n.label} (${n.kind})${env ? ` — ${env}` : ''}`);
    }
    lines.push('');
  }
  lines.push(`**Integration direction:** ${direction}`);
  lines.push('');
  if (capNodes.length > 0) {
    lines.push(`**Mechanisms used:** ${capNodes.map((n) => `${n.kind} (${n.label})`).join(', ')}`);
  }
  lines.push('');

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  // Recruiting Workflow + Integrations Fired (above Integration Hops, recruiting designs only)
  lines.push(...buildRecruitingWorkflowLines(designName, nodes, nodeMap));

  const triggerWires = wires.filter((w) => w.intent === 'trigger');
  if (triggerWires.length > 0) {
    lines.push('## Integrations Fired by the Process');
    lines.push('');
    for (const wire of triggerWires) {
      lines.push(...renderHopLines(wire, nodeMap));
    }
  }

  // Integration Hops
  lines.push('## Integration Hops');
  lines.push('');

  for (const wire of wires) {
    lines.push(...renderHopLines(wire, nodeMap));
  }

  // Security
  lines.push('## Security');
  lines.push('');

  const securedNodes = nodes.filter((n) => n.security && Object.keys(n.security).length > 0);
  if (securedNodes.length > 0) {
    lines.push('### Per System / Capability Node');
    lines.push('');
    for (const n of securedNodes) {
      const s = n.security!;
      lines.push(`- **${n.label}**`);
      if (s.auth) lines.push(`  - Auth: ${s.auth}${s.identityDomain ? ` (${s.identityDomain})` : ''}`);
      if (s.serviceAccount) lines.push(`  - Service Account: ${s.serviceAccount}`);
      const roles = s.roles ?? [];
      lines.push(`  - Roles: ${roles.length > 0 ? roles.join(', ') : '⚠ None declared'}`);
    }
    lines.push('');
  }

  const securedWires = wires.filter((w) => w.security && Object.keys(w.security).length > 0);
  if (securedWires.length > 0) {
    lines.push('### Per Wire (File / Transport Security)');
    lines.push('');
    for (const w of securedWires) {
      const src = nodeMap[w.from];
      const tgt = nodeMap[w.to];
      const s = w.security!;
      lines.push(
        `- **${src?.label ?? w.from} → ${tgt?.label ?? w.to}:** Transport: ${s.transport ?? 'not set'} | Encryption: ${s.encryption ?? 'not set'} | Signed: ${s.signed ? 'yes' : 'no'} | Key direction: ${s.keyDirection ?? 'not set'}`
      );
      if (s.keyDirection === 'inbound') {
        lines.push("  - Encrypt with Oracle's public key (fusion-key_pub); sign with your private key (customer-key_priv)");
      } else if (s.keyDirection === 'outbound') {
        lines.push("  - Encrypt with your public key (customer-key_pub); HCM signs with fusion-key_priv");
      }
    }
    lines.push('');
  }

  lines.push('### Secrets Checklist');
  lines.push('');
  lines.push('- [ ] Unique OAuth client per integration and per environment');
  lines.push('- [ ] No secrets in code, tickets, or source control — store in OCI Vault / IDCS');
  lines.push('- [ ] Rotate keys/secrets on a schedule');
  lines.push('- [ ] Least-privilege roles assigned per principal; verified against endpoint "Required Roles"');
  lines.push('- [ ] Network paths constrained where supported');
  lines.push('- [ ] Monitoring in place for anomalous bulk pulls');
  lines.push('');

  // Pattern Gotchas
  const presentKinds = new Set(nodes.map((n) => n.kind as string));
  const matchedPatterns = SEEDED_PATTERNS.filter((p) => {
    const patternKinds = new Set(p.design.nodes.map((n) => n.kind as string));
    let matches = 0;
    for (const k of patternKinds) {
      if (presentKinds.has(k)) matches++;
    }
    return matches >= Math.min(2, patternKinds.size);
  });

  if (matchedPatterns.length > 0) {
    lines.push('## Pattern Gotchas');
    lines.push('');
    for (const p of matchedPatterns) {
      lines.push(`**${p.name} (${p.id}):**`);
      for (const g of p.gotchas) {
        lines.push(`- ${g}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

export function SpecGeneratorModal({ onClose }: { onClose: () => void }) {
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const designs = useStore((s) => s.designs);
  const activeDesignId = useStore((s) => s.activeDesignId);
  const themeName = useStore((s) => s.settings.theme);
  const theme = getTheme(themeName);
  const p = theme.panel;

  const design = designs.find((d) => d.id === activeDesignId);
  const designName = design?.name ?? 'Untitled Design';

  const orcNodes = nodes.map((n) => ({ ...n.data, x: n.position.x, y: n.position.y }));
  const orcWires = edges.map((e) => e.data!).filter(Boolean);

  const markdown = buildSpec(designName, orcNodes, orcWires);

  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(markdown).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [markdown]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${designName.replace(/\s+/g, '-')}-spec.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [markdown, designName]);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: '#000c', zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: theme.canvas.controlsBg, border: `1px solid ${p.inputBorder}`, borderRadius: 10,
          width: 760, maxHeight: '85vh', display: 'flex', flexDirection: 'column',
          color: p.text, fontFamily: 'system-ui, sans-serif',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '12px 20px', borderBottom: `1px solid ${theme.canvas.controlsBorder}`, gap: 10 }}>
          <span style={{ fontWeight: 700, fontSize: 14, color: p.accent, flex: 1 }}>
            Generate Spec — {designName}
          </span>
          <button
            onClick={handleCopy}
            style={{
              background: p.accent, color: p.accentSolidText, border: 'none', borderRadius: 4,
              padding: '5px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 600,
            }}
          >
            {copied ? '✓ Copied!' : 'Copy to Clipboard'}
          </button>
          <button
            onClick={handleDownload}
            style={{
              background: p.secondary, color: p.accentSolidText, border: 'none', borderRadius: 4,
              padding: '5px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 600,
            }}
          >
            Download .md
          </button>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: p.textMuted, fontSize: 20, cursor: 'pointer', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <pre
          style={{
            flex: 1, overflowY: 'auto', margin: 0,
            padding: 20, fontSize: 12, lineHeight: 1.7,
            color: p.textMuted, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          {markdown}
        </pre>
      </div>
    </div>
  );
}
