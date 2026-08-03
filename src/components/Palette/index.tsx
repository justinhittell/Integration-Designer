import { useState } from 'react';
import type { NodeCategory, GroupType } from '../../types';
import { useStore } from '../../store';
import { getTheme, type Theme } from '../../theme';

export interface PaletteItem {
  kind: string;
  label: string;
  category: NodeCategory;
  groupType?: GroupType;
}

const CAPABILITY_NODES: PaletteItem[] = [
  { kind: 'RESTAPICall', label: 'REST API Call', category: 'capability' },
  { kind: 'HCMExtract', label: 'HCM Extract', category: 'capability' },
  { kind: 'BIPublisher', label: 'BI Publisher', category: 'capability' },
  { kind: 'OICIntegration', label: 'OIC Integration', category: 'capability' },
  { kind: 'ATOMFeed', label: 'ATOM Feed', category: 'capability' },
  { kind: 'HDLLoad', label: 'HDL Load', category: 'capability' },
  { kind: 'BusinessEvent', label: 'Business Event', category: 'capability' },
  { kind: 'SOAPService', label: 'SOAP Service', category: 'capability' },
];

const SYSTEM_NODES: PaletteItem[] = [
  { kind: 'OracleFusionHCM', label: 'Oracle Fusion / HCM', category: 'system' },
  { kind: 'DataWarehouse', label: 'Data Warehouse', category: 'system' },
  { kind: 'ThirdPartyVendor', label: '3rd-Party Vendor', category: 'system' },
  { kind: 'Beamery', label: 'Beamery', category: 'system' },
  { kind: 'Workday', label: 'Workday', category: 'system' },
  { kind: 'SFTP', label: 'SFTP', category: 'system' },
  { kind: 'UCM', label: 'UCM', category: 'system' },
  { kind: 'OnboardingSystem', label: 'Onboarding System', category: 'system' },
  { kind: 'OICPlatform', label: 'OIC (Platform)', category: 'system' },
  { kind: 'MuleSoft', label: 'MuleSoft', category: 'system' },
];

const LOGICAL_GROUP_NODES: PaletteItem[] = [
  { kind: 'LocationGroup', label: 'Oracle Cloud', category: 'group', groupType: 'location' },
  { kind: 'LocationGroup', label: 'On-Premises', category: 'group', groupType: 'location' },
  { kind: 'LocationGroup', label: 'Internet', category: 'group', groupType: 'location' },
  { kind: 'LocationGroup', label: '3rd-Party Cloud', category: 'group', groupType: 'location' },
  { kind: 'OtherGroup', label: 'Other Group', category: 'group', groupType: 'other' },
];

const PHYSICAL_GROUP_NODES: PaletteItem[] = [
  { kind: 'OCIRegion', label: 'OCI Region', category: 'group', groupType: 'ociRegion' },
  { kind: 'AvailabilityDomain', label: 'Availability Domain', category: 'group', groupType: 'availabilityDomain' },
  { kind: 'FaultDomain', label: 'Fault Domain', category: 'group', groupType: 'faultDomain' },
  { kind: 'Compartment', label: 'Compartment', category: 'group', groupType: 'compartment' },
  { kind: 'Tenancy', label: 'Tenancy', category: 'group', groupType: 'tenancy' },
  { kind: 'Tier', label: 'Tier', category: 'group', groupType: 'tier' },
  { kind: 'VCN', label: 'VCN', category: 'group', groupType: 'vcn' },
  { kind: 'Subnet', label: 'Subnet', category: 'group', groupType: 'subnet' },
  { kind: 'UserGroup', label: 'User Group', category: 'group', groupType: 'userGroup' },
];

// Recruiting vocabulary (ORC-Recruiting-Workflows-PRD R1/R2). Rendered as its own
// always-visible, collapsed-by-default section further down, with subsection
// labels — kept as separate arrays so later slices (L3+) can append without
// restructuring.
const RECRUITING_CSP_NODES: PaletteItem[] = [
  { kind: 'PhaseGroup', label: 'Phase', category: 'group', groupType: 'phase' },
  { kind: 'State', label: 'State', category: 'state' },
];

// New system kinds (PRD §R1 kind table) — reuse the existing SystemNode component,
// just new `kind` strings/icons.
const RECRUITING_SYSTEM_NODES: PaletteItem[] = [
  { kind: 'BackgroundCheckVendor', label: 'Background Check Vendor', category: 'system' },
  { kind: 'AssessmentVendor', label: 'Assessment Vendor', category: 'system' },
  { kind: 'TaxCreditVendor', label: 'Tax Credit Vendor', category: 'system' },
  { kind: 'JobBoard', label: 'Job Board', category: 'system' },
  { kind: 'OnboardingJourneys', label: 'Onboarding Journeys', category: 'system' },
  { kind: 'PendingWorker', label: 'Pending Worker', category: 'system' },
];

// Context kinds (PRD §R1) — reuse SystemNode; these represent recruiting-domain
// objects rather than systems, but ride the same rendering/FieldPanel path.
const RECRUITING_CONTEXT_NODES: PaletteItem[] = [
  { kind: 'JobRequisition', label: 'Job Requisition', category: 'system' },
  { kind: 'JobApplication', label: 'Job Application', category: 'system' },
  { kind: 'JobOffer', label: 'Job Offer', category: 'system' },
  { kind: 'CandidatePool', label: 'Candidate Pool', category: 'system' },
];

function onPaletteItemDragStart(e: React.DragEvent, item: PaletteItem) {
  e.dataTransfer.setData('application/orc-node', JSON.stringify(item));
  e.dataTransfer.effectAllowed = 'move';
}

type ChipColors = { bg: string; border: string; text: string; dot?: string };

// Palette chips fully follow theme tokens (no hardcoded palette references) so
// they work identically across all four themes. Leaf categories (capability/
// system/state) get a small status dot matching their canvas node's accent;
// group chips keep a plain dashed rounded-rect (container metaphor).
function chipColors(item: PaletteItem, theme: Theme): ChipColors {
  switch (item.category) {
    case 'capability':
      return { bg: theme.capability.bg, border: theme.capability.border, text: theme.capability.text, dot: theme.capability.kindText };
    case 'system':
      return { bg: theme.system.bg, border: theme.system.border, text: theme.system.text, dot: theme.system.kindText };
    case 'state':
      return { bg: theme.canvas.controlsBg, border: theme.state.selected, text: theme.state.selected, dot: theme.state.selected };
    case 'group':
    default:
      return { bg: theme.canvas.controlsBg, border: theme.canvas.controlsBorder, text: theme.panel.textMuted };
  }
}

function PaletteItemChip({ item, theme }: { item: PaletteItem; theme: Theme }) {
  const c = chipColors(item, theme);
  const isLeaf = item.category !== 'group';
  return (
    <div
      draggable
      onDragStart={(e) => onPaletteItemDragStart(e, item)}
      title={`Drag to add: ${item.label}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        background: c.bg,
        border: `1px ${item.category === 'group' ? 'dashed' : 'solid'} ${c.border}`,
        borderRadius: item.category === 'capability' ? 8 : item.category === 'system' ? 4 : item.category === 'state' ? 999 : 6,
        padding: '6px 10px',
        fontSize: 12,
        fontFamily: theme.fontFamily,
        color: c.text,
        cursor: 'grab',
        userSelect: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      {isLeaf && c.dot && (
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
      )}
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
    </div>
  );
}

function PaletteSection({ title, items, theme, defaultCollapsed }: { title: string; items: PaletteItem[]; theme: Theme; defaultCollapsed?: boolean }) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed ?? false);
  const headerColor = theme.panel.textMuted;

  return (
    <div style={{ marginBottom: 12 }}>
      <button
        onClick={() => setCollapsed((c) => !c)}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          color: headerColor,
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: 1,
          cursor: 'pointer',
          textAlign: 'left',
          padding: '4px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {title}
        <span>{collapsed ? '▶' : '▼'}</span>
      </button>
      {!collapsed && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
          {items.map((item) => (
            <PaletteItemChip key={`${item.kind}-${item.label}`} item={item} theme={theme} />
          ))}
        </div>
      )}
    </div>
  );
}

// Recruiting section groups its items into labeled subsections ("CSP", and
// later "Recruiting systems") under a single collapse toggle, per the PRD's
// locked-in decision that this section is always visible but collapsed by
// default — independent of `design.mode`.
function RecruitingPaletteSection({ subsections, theme }: { subsections: { label: string; items: PaletteItem[] }[]; theme: Theme }) {
  const [collapsed, setCollapsed] = useState(true);
  const headerColor = theme.panel.textMuted;
  const subLabelColor = theme.panel.textMuted;

  return (
    <div style={{ marginBottom: 12 }}>
      <button
        onClick={() => setCollapsed((c) => !c)}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          color: headerColor,
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: 1,
          cursor: 'pointer',
          textAlign: 'left',
          padding: '4px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        Recruiting
        <span>{collapsed ? '▶' : '▼'}</span>
      </button>
      {!collapsed && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          {subsections.map((sub) => (
            <div key={sub.label}>
              <div style={{ color: subLabelColor, fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>
                {sub.label}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {sub.items.map((item) => (
                  <PaletteItemChip key={`${item.kind}-${item.label}`} item={item} theme={theme} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Palette() {
  const themeName = useStore((s) => s.settings.theme);
  const theme = getTheme(themeName);
  const mutedText = theme.panel.textMuted;

  return (
    <div
      style={{
        width: 180,
        minWidth: 180,
        background: theme.canvas.controlsBg,
        borderRight: `1px solid ${theme.canvas.controlsBorder}`,
        padding: 12,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ color: mutedText, fontSize: 11, marginBottom: 10, fontWeight: 600 }}>
        Drag nodes onto canvas
      </div>
      <PaletteSection title="Capabilities" items={CAPABILITY_NODES} theme={theme} />
      <PaletteSection title="Systems" items={SYSTEM_NODES} theme={theme} />
      <PaletteSection title="Groups — Logical" items={LOGICAL_GROUP_NODES} theme={theme} />
      <PaletteSection title="Groups — Physical" items={PHYSICAL_GROUP_NODES} theme={theme} />
      <RecruitingPaletteSection
        theme={theme}
        subsections={[
          { label: 'CSP', items: RECRUITING_CSP_NODES },
          { label: 'Recruiting Systems', items: RECRUITING_SYSTEM_NODES },
          { label: 'Context', items: RECRUITING_CONTEXT_NODES },
        ]}
      />
    </div>
  );
}
