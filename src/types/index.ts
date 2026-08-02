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
export type NodeCategory = 'capability' | 'system' | 'group';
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
  | 'userGroup';

export interface NodeSecurity extends Record<string, unknown> {
  auth?: AuthMethod;
  identityDomain?: string;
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
}

export type WireIntent = 'dataflow' | 'userInteraction';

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
}

export interface PatternWireSpec {
  fromIdx: number;
  toIdx: number;
  label?: string;
  style?: WireStyle;
  security?: WireSecurity;
}

export interface Pattern {
  id: string;
  name: string;
  description: string;
  tags: string[];
  whenToUse: string;
  gotchas: string[];
  design: {
    nodes: Omit<OrcNode, 'id'>[];
    wires: PatternWireSpec[];
  };
}


export interface Settings {
  theme: 'dark' | 'light' | 'redwood';
  arrowMode: 'snap' | 'free';
  securityOverlayOn: boolean;
}
