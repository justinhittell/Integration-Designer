import { useState, useCallback } from 'react';
import { useStore } from '../../store';
import { SEEDED_PATTERNS } from '../../data/seededPatterns';
import type { OrcNode, OrcWire } from '../../types';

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

  // Integration Hops
  lines.push('## Integration Hops');
  lines.push('');

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  for (const wire of wires) {
    const src = nodeMap[wire.from];
    const tgt = nodeMap[wire.to];
    if (!src || !tgt) continue;

    lines.push(`### ${src.label} → ${tgt.label}`);

    // Determine mechanism from capability node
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

    // Schedule/Trigger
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
          background: '#0f172a', border: '1px solid #334155', borderRadius: 10,
          width: 760, maxHeight: '85vh', display: 'flex', flexDirection: 'column',
          color: '#e2e8f0', fontFamily: 'system-ui, sans-serif',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid #1e293b', gap: 10 }}>
          <span style={{ fontWeight: 700, fontSize: 14, color: '#7dd3fc', flex: 1 }}>
            Generate Spec — {designName}
          </span>
          <button
            onClick={handleCopy}
            style={{
              background: '#0891b2', color: '#fff', border: 'none', borderRadius: 4,
              padding: '5px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 600,
            }}
          >
            {copied ? '✓ Copied!' : 'Copy to Clipboard'}
          </button>
          <button
            onClick={handleDownload}
            style={{
              background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 4,
              padding: '5px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 600,
            }}
          >
            Download .md
          </button>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#64748b', fontSize: 20, cursor: 'pointer', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <pre
          style={{
            flex: 1, overflowY: 'auto', margin: 0,
            padding: 20, fontSize: 12, lineHeight: 1.7,
            color: '#cbd5e1', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          {markdown}
        </pre>
      </div>
    </div>
  );
}
