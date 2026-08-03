export type AuthMethod =
  | 'OAuth2-ClientCreds'
  | 'OAuth2-3legged'
  | 'JWT-UserAssertion'
  | 'SAML'
  | 'Basic'
  | 'APIKey'
  | 'None';

export type Transport = 'SFTP-SSH' | 'HTTPS' | 'internal';
export type Encryption = 'PGP' | 'none';
export type KeyDirection = 'inbound' | 'outbound';
export type WireStyle = 'solid' | 'dashed';
export type NodeCategory = 'capability' | 'system' | 'group' | 'state';
export type NodeSide = 'top' | 'right' | 'bottom' | 'left';

export type GroupType =
  | 'location'
  | 'other'
  | 'ociRegion'
  | 'availabilityDomain'
  | 'faultDomain'
  | 'compartment'
  | 'tenancy'
  | 'tier'
  | 'vcn'
  | 'subnet'
  | 'userGroup'
  | 'phase';

export interface NodeSecurity extends Record<string, unknown> {
  auth?: AuthMethod;
  identityDomain?: string;
  serviceAccount?: string;
  roles?: string[];
}

export interface WireSecurity extends Record<string, unknown> {
  transport?: Transport;
  encryption?: Encryption;
  signed?: boolean;
  keyDirection?: KeyDirection;
}

export interface OrcNode extends Record<string, unknown> {
  id: string;
  kind: string;
  category: NodeCategory;
  label: string;
  fields: Record<string, unknown>;
  x: number;
  y: number;
  security?: NodeSecurity;
  parentId?: string;
  width?: number;
  height?: number;
  groupType?: GroupType;
  recruiting?: RecruitingMeta;
}

export type WireIntent = 'dataflow' | 'userInteraction' | 'transition' | 'trigger';
//   'transition' = candidate application moving between states
//   'trigger'    = a state's action firing an integration (state -> capability/system)

export type RecruitingActionType =
  | 'move' | 'sendNotification' | 'sendInterviewInvite' | 'requestAssessment'
  | 'requestInformation' | 'initiateBackgroundCheck' | 'requestTaxCredit'
  | 'moveToHR' | 'addPendingWorker';

export interface RecruitingAction {
  id: string;
  type: RecruitingActionType;
  event: 'onEnter' | 'onLeave' | 'onEvent';
  condition?: string;
  targetNodeId?: string;
  // Pattern-authoring only: index into the owning Pattern's design.nodes[], resolved
  // to a minted targetNodeId by instantiatePattern (mirrors PatternNodeSpec.parentIdx).
  // Never set on a live design's action — always stripped at instantiation time.
  targetIdx?: number;
}

export interface RecruitingMeta extends Record<string, unknown> {
  phaseOrder?: number;
  mandatory?: boolean;
  stateType?:
    | 'entry' | 'normal' | 'selected'
    | 'terminalRejected' | 'terminalWithdrawn' | 'approval';
  actions?: RecruitingAction[];
}

export interface OrcWire extends Record<string, unknown> {
  id: string;
  from: string;
  fromSide: NodeSide;
  to: string;
  toSide: NodeSide;
  label: string;
  style: WireStyle;
  intent?: WireIntent;
  security?: WireSecurity;
}

export interface Design {
  id: string;
  name: string;
  nodes: OrcNode[];
  wires: OrcWire[];
  createdAt: string;
  updatedAt: string;
  mode?: 'integration' | 'recruiting';
}

export interface PatternWireSpec {
  fromIdx: number;
  toIdx: number;
  label?: string;
  style?: WireStyle;
  intent?: WireIntent;
  security?: WireSecurity;
  // Which handle each end attaches to. Defaults to right -> left, which suits the
  // left-to-right integration patterns; vertically stacked states inside a phase
  // lane want bottom -> top, otherwise the wire loops out around the lane edge.
  fromSide?: NodeSide;
  toSide?: NodeSide;
}

export interface PatternNodeSpec extends Omit<OrcNode, 'id'> {
  parentIdx?: number;
}

export interface Pattern {
  id: string;
  name: string;
  description: string;
  tags: string[];
  whenToUse: string;
  gotchas: string[];
  design: {
    nodes: PatternNodeSpec[];
    wires: PatternWireSpec[];
  };
}


export interface Settings {
  theme: 'light' | 'industrial' | 'slate' | 'mono';
  arrowMode: 'snap' | 'free';
  securityOverlayOn: boolean;
}
