import { useStore } from '../../store';
import type { AuthMethod, Transport, Encryption, KeyDirection, WireIntent, RecruitingMeta, RecruitingAction, RecruitingActionType, OrcNode } from '../../types';

const AUTH_OPTIONS: AuthMethod[] = ['OAuth2-ClientCreds', 'OAuth2-3legged', 'JWT-UserAssertion', 'SAML', 'Basic', 'APIKey', 'None'];
const TRANSPORT_OPTIONS: Transport[] = ['SFTP-SSH', 'HTTPS', 'internal'];
const ENCRYPTION_OPTIONS: Encryption[] = ['PGP', 'none'];
const STATE_TYPE_OPTIONS: NonNullable<RecruitingMeta['stateType']>[] = [
  'entry', 'normal', 'selected', 'terminalRejected', 'terminalWithdrawn', 'approval',
];
const RECRUITING_ACTION_TYPES: RecruitingActionType[] = [
  'move', 'sendNotification', 'sendInterviewInvite', 'requestAssessment',
  'requestInformation', 'initiateBackgroundCheck', 'requestTaxCredit',
  'moveToHR', 'addPendingWorker',
];
const INTEGRATION_ACTION_TYPES = new Set<RecruitingActionType>([
  'initiateBackgroundCheck', 'requestAssessment', 'requestTaxCredit', 'addPendingWorker',
]);
const EVENT_OPTIONS: RecruitingAction['event'][] = ['onEnter', 'onLeave', 'onEvent'];

function Label({ text }: { text: string }) {
  return (
    <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
      {text}
    </label>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#1e293b',
  border: '1px solid #334155',
  borderRadius: 4,
  color: '#e2e8f0',
  padding: '5px 8px',
  fontSize: 12,
  boxSizing: 'border-box',
  marginBottom: 10,
};

const sectionStyle: React.CSSProperties = {
  borderTop: '1px solid #1e293b',
  marginTop: 12,
  paddingTop: 10,
};

function FieldRow({ children }: { children: React.ReactNode }) {
  return <div style={{ marginBottom: 10 }}>{children}</div>;
}

const smallSelectStyle: React.CSSProperties = { ...inputStyle, marginBottom: 6, fontSize: 11 };

// Pure CRUD over RecruitingAction[] — no canvas rendering here (badges/trigger
// wires are a later slice); persists via the same updateNodeData path as any
// other node field, one level deeper into `recruiting.actions`.
function ActionsEditor({ actions, targetOptions, onChange }: {
  actions: RecruitingAction[];
  targetOptions: OrcNode[];
  onChange: (actions: RecruitingAction[]) => void;
}) {
  const updateAction = (idx: number, patch: Partial<RecruitingAction>) => {
    onChange(actions.map((a, i) => (i === idx ? { ...a, ...patch } : a)));
  };
  const removeAction = (idx: number) => {
    onChange(actions.filter((_, i) => i !== idx));
  };
  const addAction = () => {
    onChange([...actions, { id: crypto.randomUUID(), type: 'move', event: 'onEnter' }]);
  };

  return (
    <div>
      {actions.length === 0 && (
        <div style={{ color: '#475569', fontSize: 11, marginBottom: 8 }}>No actions yet.</div>
      )}
      {actions.map((a, idx) => {
        const needsTarget = INTEGRATION_ACTION_TYPES.has(a.type);
        return (
          <div key={a.id} style={{ border: '1px solid #334155', borderRadius: 4, padding: 8, marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginBottom: 6 }}>
              <select
                style={{ ...smallSelectStyle, marginBottom: 0, flex: 1 }}
                value={a.type}
                onChange={(e) => updateAction(idx, { type: e.target.value as RecruitingActionType })}
              >
                {RECRUITING_ACTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <button
                onClick={() => removeAction(idx)}
                title="Remove action"
                style={{ background: 'none', border: '1px solid #334155', borderRadius: 4, color: '#f87171', cursor: 'pointer', padding: '4px 8px', fontSize: 11 }}
              >
                ✕
              </button>
            </div>

            <select
              style={smallSelectStyle}
              value={a.event}
              onChange={(e) => updateAction(idx, { event: e.target.value as RecruitingAction['event'] })}
            >
              {EVENT_OPTIONS.map((ev) => <option key={ev} value={ev}>{ev}</option>)}
            </select>

            <input
              style={smallSelectStyle}
              placeholder="Condition (optional, e.g. if country = US)"
              value={a.condition ?? ''}
              onChange={(e) => updateAction(idx, { condition: e.target.value || undefined })}
            />

            {needsTarget && (
              <select
                style={{ ...smallSelectStyle, marginBottom: 0 }}
                value={a.targetNodeId ?? ''}
                onChange={(e) => updateAction(idx, { targetNodeId: e.target.value || undefined })}
              >
                <option value="">Select target...</option>
                {targetOptions.map((t) => <option key={t.id} value={t.id}>{t.label} ({t.kind})</option>)}
              </select>
            )}
          </div>
        );
      })}
      <button
        onClick={addAction}
        style={{ background: 'none', border: '1px dashed #334155', borderRadius: 4, color: '#94a3b8', cursor: 'pointer', padding: '6px 10px', fontSize: 11, width: '100%' }}
      >
        + Add Action
      </button>
    </div>
  );
}

function NodeFields({ kind, fields, onField }: { kind: string; fields: Record<string, unknown>; onField: (key: string, val: unknown) => void }) {
  const f = (key: string) => (fields[key] as string) ?? '';
  const fb = (key: string) => (fields[key] as boolean) ?? false;

  switch (kind) {
    case 'ATOMFeed':
      return (
        <>
          <FieldRow><Label text="Poll Frequency" /><input style={inputStyle} value={f('pollFrequency')} onChange={e => onField('pollFrequency', e.target.value)} /></FieldRow>
          <FieldRow><Label text="Watermark Field" /><input style={inputStyle} value={f('watermarkField')} onChange={e => onField('watermarkField', e.target.value)} /></FieldRow>
          <FieldRow><Label text="Feed URL (optional)" /><input style={inputStyle} value={f('feedURL')} onChange={e => onField('feedURL', e.target.value)} /></FieldRow>
          <FieldRow>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#e2e8f0', fontSize: 12, cursor: 'pointer' }}>
              <input type="checkbox" checked={fb('pagingHandled')} onChange={e => onField('pagingHandled', e.target.checked)} />
              Paging Handled
            </label>
          </FieldRow>
        </>
      );
    case 'HCMExtract':
      return (
        <>
          <FieldRow><Label text="Schedule (cron/time)" /><input style={inputStyle} value={f('schedule')} onChange={e => onField('schedule', e.target.value)} /></FieldRow>
          <FieldRow>
            <Label text="Direction" />
            <select style={inputStyle} value={f('direction') || 'outbound'} onChange={e => onField('direction', e.target.value)}>
              <option value="outbound">Outbound</option>
            </select>
          </FieldRow>
          <FieldRow><Label text="Delta Filter (changed-since)" /><input style={inputStyle} value={f('deltaFilter')} onChange={e => onField('deltaFilter', e.target.value)} /></FieldRow>
          <FieldRow>
            <Label text="Delivery" />
            <select style={inputStyle} value={f('delivery')} onChange={e => onField('delivery', e.target.value)}>
              <option value="">Select...</option>
              <option value="SFTP">SFTP</option>
              <option value="UCM">UCM</option>
            </select>
          </FieldRow>
        </>
      );
    case 'BIPublisher':
      return (
        <>
          <FieldRow>
            <Label text="Output Format" />
            <select style={inputStyle} value={f('outputFormat')} onChange={e => onField('outputFormat', e.target.value)}>
              <option value="">Select...</option>
              <option value="CSV">CSV</option>
              <option value="XML">XML</option>
              <option value="Excel">Excel</option>
            </select>
          </FieldRow>
          <FieldRow><Label text="Report Path" /><input style={inputStyle} value={f('reportPath')} onChange={e => onField('reportPath', e.target.value)} /></FieldRow>
        </>
      );
    case 'OICIntegration':
      return (
        <>
          <FieldRow><Label text="Integration Name" /><input style={inputStyle} value={f('integrationName')} onChange={e => onField('integrationName', e.target.value)} /></FieldRow>
          <FieldRow>
            <Label text="Trigger Type" />
            <select style={inputStyle} value={f('triggerType')} onChange={e => onField('triggerType', e.target.value)}>
              <option value="">Select...</option>
              <option value="scheduled">Scheduled</option>
              <option value="event">Event</option>
              <option value="REST">REST</option>
            </select>
          </FieldRow>
          <FieldRow><Label text="Version" /><input style={inputStyle} value={f('version')} onChange={e => onField('version', e.target.value)} /></FieldRow>
        </>
      );
    case 'HDLLoad':
      return (
        <>
          <FieldRow><Label text="File Format (.dat)" /><input style={inputStyle} value={f('fileFormat')} onChange={e => onField('fileFormat', e.target.value)} /></FieldRow>
          <FieldRow>
            <Label text="Load Mode" />
            <select style={inputStyle} value={f('loadMode')} onChange={e => onField('loadMode', e.target.value)}>
              <option value="">Select...</option>
              <option value="Full">Full</option>
              <option value="Incremental">Incremental</option>
            </select>
          </FieldRow>
          <FieldRow><Label text="Source Key" /><input style={inputStyle} value={f('sourceKey')} onChange={e => onField('sourceKey', e.target.value)} /></FieldRow>
        </>
      );
    case 'BusinessEvent':
      return (
        <>
          <FieldRow><Label text="Event Name (e.g. OfferAccepted)" /><input style={inputStyle} value={f('eventName')} onChange={e => onField('eventName', e.target.value)} /></FieldRow>
          <FieldRow><Label text="Object Type" /><input style={inputStyle} value={f('objectType')} onChange={e => onField('objectType', e.target.value)} /></FieldRow>
        </>
      );
    case 'RESTAPICall': {
      const hasLatest = f('restVersion').includes('/latest');
      return (
        <>
          <FieldRow>
            <Label text="Method" />
            <select style={inputStyle} value={f('method')} onChange={e => onField('method', e.target.value)}>
              <option value="">Select...</option>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PATCH">PATCH</option>
            </select>
          </FieldRow>
          <FieldRow><Label text="Endpoint Path" /><input style={inputStyle} value={f('endpointPath')} onChange={e => onField('endpointPath', e.target.value)} /></FieldRow>
          <FieldRow>
            <Label text="REST Version" />
            <input style={inputStyle} value={f('restVersion')} onChange={e => onField('restVersion', e.target.value)} />
            {hasLatest && (
              <div style={{ color: '#fbbf24', fontSize: 11, marginTop: -6, marginBottom: 8 }}>
                ⚠️ /latest is unpinned — pin a specific version for prod.
              </div>
            )}
          </FieldRow>
        </>
      );
    }
    case 'SOAPService':
      return (
        <FieldRow><Label text="WSDL Operation" /><input style={inputStyle} value={f('wsdlOperation')} onChange={e => onField('wsdlOperation', e.target.value)} /></FieldRow>
      );
    default:
      // System nodes
      return (
        <>
          <FieldRow><Label text="Display Name" /><input style={inputStyle} value={f('displayName')} onChange={e => onField('displayName', e.target.value)} /></FieldRow>
          <FieldRow>
            <Label text="Environment" />
            <select style={inputStyle} value={f('environment')} onChange={e => onField('environment', e.target.value)}>
              <option value="">Select...</option>
              <option value="PROD">PROD</option>
              <option value="UAT">UAT</option>
              <option value="DEV">DEV</option>
            </select>
          </FieldRow>
          <FieldRow>
            <Label text="Notes" />
            <textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} value={f('notes')} onChange={e => onField('notes', e.target.value)} />
          </FieldRow>
        </>
      );
  }
}

export function FieldPanel() {
  const selectedNodeId = useStore((s) => s.selectedNodeId);
  const selectedEdgeId = useStore((s) => s.selectedEdgeId);
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const updateNodeData = useStore((s) => s.updateNodeData);
  const updateNodeSecurity = useStore((s) => s.updateNodeSecurity);
  const updateStateActions = useStore((s) => s.updateStateActions);
  const updateEdgeData = useStore((s) => s.updateEdgeData);
  const updateEdgeSecurity = useStore((s) => s.updateEdgeSecurity);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId);

  if (!selectedNode && !selectedEdge) {
    return (
      <div
        style={{
          width: 240,
          minWidth: 240,
          background: '#0f172a',
          borderLeft: '1px solid #1e293b',
          padding: 16,
          color: '#475569',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        Select a node or wire to edit
      </div>
    );
  }

  if (selectedNode) {
    const d = selectedNode.data;
    const sec = d.security ?? {};

    return (
      <div
        style={{
          width: 240,
          minWidth: 240,
          background: '#0f172a',
          borderLeft: '1px solid #1e293b',
          padding: 16,
          overflowY: 'auto',
          fontSize: 12,
          color: '#e2e8f0',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ marginBottom: 12 }}>
          <div style={{ color: '#64748b', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
            {d.category} / {d.kind}
          </div>
          <Label text="Label" />
          <input
            style={inputStyle}
            value={d.label}
            onChange={(e) => updateNodeData(d.id, { label: e.target.value })}
          />
        </div>

        <NodeFields
          kind={d.kind}
          fields={d.fields}
          onField={(key, val) => updateNodeData(d.id, { fields: { ...d.fields, [key]: val } })}
        />

        {d.category === 'state' && (
          <div style={sectionStyle}>
            <div style={{ color: '#f59e0b', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
              Recruiting
            </div>

            <FieldRow>
              <Label text="State Type" />
              <select
                style={inputStyle}
                value={d.recruiting?.stateType ?? ''}
                onChange={(e) =>
                  updateNodeData(d.id, {
                    recruiting: { ...d.recruiting, stateType: (e.target.value || undefined) as RecruitingMeta['stateType'] },
                  })
                }
              >
                <option value="">Not set</option>
                {STATE_TYPE_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </FieldRow>

            <Label text="Actions" />
            <ActionsEditor
              actions={d.recruiting?.actions ?? []}
              targetOptions={nodes
                .filter((n) => n.id !== d.id && (n.data.category === 'capability' || n.data.category === 'system'))
                .map((n) => n.data)}
              onChange={(actions) => updateStateActions(d.id, actions)}
            />
          </div>
        )}

        {d.category === 'group' && d.groupType === 'phase' && (
          <div style={sectionStyle}>
            <div style={{ color: '#f59e0b', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
              Recruiting
            </div>

            <FieldRow>
              <Label text="Phase Order" />
              <input
                type="number"
                style={inputStyle}
                value={d.recruiting?.phaseOrder ?? ''}
                onChange={(e) =>
                  updateNodeData(d.id, {
                    recruiting: { ...d.recruiting, phaseOrder: e.target.value === '' ? undefined : Number(e.target.value) },
                  })
                }
              />
            </FieldRow>

            <FieldRow>
              <label style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#e2e8f0', fontSize: 12, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={d.recruiting?.mandatory ?? false}
                  onChange={(e) => updateNodeData(d.id, { recruiting: { ...d.recruiting, mandatory: e.target.checked } })}
                />
                Mandatory (can't remove)
              </label>
            </FieldRow>
          </div>
        )}

        <div style={sectionStyle}>
          <div style={{ color: '#7c3aed', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
            Security
          </div>

          <FieldRow>
            <Label text="Auth Method" />
            <select
              style={inputStyle}
              value={sec.auth ?? ''}
              onChange={(e) => updateNodeSecurity(d.id, { auth: e.target.value as AuthMethod || undefined })}
            >
              <option value="">Not set</option>
              {AUTH_OPTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </FieldRow>

          <FieldRow>
            <Label text="Identity Domain (name only, not a secret)" />
            <input
              style={inputStyle}
              placeholder="e.g. IDCS-PROD"
              value={sec.identityDomain ?? ''}
              onChange={(e) => updateNodeSecurity(d.id, { identityDomain: e.target.value || undefined })}
            />
          </FieldRow>

          <FieldRow>
            <Label text="Roles (comma-separated)" />
            <input
              style={inputStyle}
              placeholder="e.g. ORC_ADMIN, HCM_READ"
              value={(sec.roles ?? []).join(', ')}
              onChange={(e) => updateNodeSecurity(d.id, { roles: e.target.value ? e.target.value.split(',').map((r) => r.trim()).filter(Boolean) : [] })}
            />
          </FieldRow>
        </div>
      </div>
    );
  }

  // Edge selected
  if (selectedEdge) {
    const d = selectedEdge.data!;
    const sec = d.security ?? {};
    const showKeyDirection = sec.encryption === 'PGP';
    const keyDirHint =
      sec.keyDirection === 'inbound'
        ? 'Encrypt with Oracle\'s public key (fusion-key_pub). Sign with your private key (customer-key_priv).'
        : sec.keyDirection === 'outbound'
        ? 'Encrypt with your public key (customer-key_pub). HCM signs with fusion-key_priv.'
        : '';

    return (
      <div
        style={{
          width: 240,
          minWidth: 240,
          background: '#0f172a',
          borderLeft: '1px solid #1e293b',
          padding: 16,
          overflowY: 'auto',
          fontSize: 12,
          color: '#e2e8f0',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ color: '#64748b', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
          Wire
        </div>

        <FieldRow>
          <Label text="Label" />
          <input
            style={inputStyle}
            value={d.label}
            onChange={(e) => updateEdgeData(d.id, { label: e.target.value })}
          />
        </FieldRow>

        <FieldRow>
          <Label text="Intent" />
          <select
            style={inputStyle}
            value={d.intent ?? (d.style === 'dashed' ? 'userInteraction' : 'dataflow')}
            onChange={(e) => {
              const intent = e.target.value as WireIntent;
              updateEdgeData(d.id, { intent, style: intent === 'dataflow' ? 'solid' : 'dashed' });
            }}
          >
            <option value="dataflow">Dataflow (solid)</option>
            <option value="userInteraction">User Interaction (dashed)</option>
            <option value="trigger">Trigger (dashed, Ocean) — auto-managed by the state's actions</option>
            <option value="transition">Transition (candidate moving between states)</option>
          </select>
        </FieldRow>

        <div style={sectionStyle}>
          <div style={{ color: '#7c3aed', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
            Wire Security
          </div>

          <FieldRow>
            <Label text="Transport" />
            <select
              style={inputStyle}
              value={sec.transport ?? ''}
              onChange={(e) => updateEdgeSecurity(d.id, { transport: e.target.value as Transport || undefined })}
            >
              <option value="">Not set</option>
              {TRANSPORT_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </FieldRow>

          <FieldRow>
            <Label text="Encryption" />
            <select
              style={inputStyle}
              value={sec.encryption ?? ''}
              onChange={(e) => updateEdgeSecurity(d.id, { encryption: e.target.value as Encryption || undefined })}
            >
              <option value="">Not set</option>
              {ENCRYPTION_OPTIONS.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </FieldRow>

          <FieldRow>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#e2e8f0', fontSize: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={sec.signed ?? false}
                onChange={(e) => updateEdgeSecurity(d.id, { signed: e.target.checked })}
              />
              Signed
            </label>
          </FieldRow>

          {showKeyDirection && (
            <FieldRow>
              <Label text="Key Direction" />
              <select
                style={inputStyle}
                value={sec.keyDirection ?? ''}
                onChange={(e) => updateEdgeSecurity(d.id, { keyDirection: e.target.value as KeyDirection || undefined })}
              >
                <option value="">Not set</option>
                <option value="inbound">Inbound</option>
                <option value="outbound">Outbound</option>
              </select>
              {keyDirHint && (
                <div style={{ color: '#94a3b8', fontSize: 10, marginTop: -6, lineHeight: 1.4 }}>
                  {keyDirHint}
                </div>
              )}
            </FieldRow>
          )}
        </div>
      </div>
    );
  }

  return null;
}
