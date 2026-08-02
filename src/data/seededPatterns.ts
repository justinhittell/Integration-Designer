import type { Pattern } from '../types';

export const SEEDED_PATTERNS: Pattern[] = [
  {
    id: 'P-OUT-1',
    name: 'Nightly Bulk Extract',
    description: 'Scheduled outbound file — push to SFTP downstream',
    tags: ['outbound', 'scheduled', 'bulk', 'SFTP'],
    whenToUse: 'Scheduled outbound file — push to SFTP downstream',
    gotchas: [
      'Full extracts get expensive at scale — filter to deltas',
      'Watch the SFTP handoff for silent failures',
      'Schedule around pod maintenance windows',
    ],
    design: {
      nodes: [
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 0, y: 0 },
        { kind: 'HCMExtract', category: 'capability', label: 'HCM Extract', fields: { direction: 'outbound' }, x: 220, y: 0 },
        { kind: 'BIPublisher', category: 'capability', label: 'BI Publisher', fields: {}, x: 440, y: 0 },
        { kind: 'SFTP', category: 'system', label: 'SFTP', fields: {}, x: 660, y: 0 },
        { kind: 'DataWarehouse', category: 'system', label: 'Downstream', fields: {}, x: 880, y: 0 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: '', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'filter+format', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: 'encrypted file', style: 'solid', security: { transport: 'SFTP-SSH', encryption: 'PGP', signed: true, keyDirection: 'outbound' } },
        { fromIdx: 3, toIdx: 4, label: '', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-IN-1',
    name: 'Direct HDL File Load',
    description: 'Bulk load into HCM from an HCM-format source file',
    tags: ['inbound', 'bulk', 'HDL'],
    whenToUse: 'Bulk load into HCM from an HCM-format source file',
    gotchas: [
      'Validate before load',
      'HDL errors surface per-record — build a reconciliation/exception report',
    ],
    design: {
      nodes: [
        { kind: 'SFTP', category: 'system', label: 'Source SFTP', fields: {}, x: 0, y: 0, security: {} },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Integration', fields: {}, x: 220, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'SFTP', category: 'system', label: 'UCM', fields: {}, x: 440, y: 0 },
        { kind: 'HDLLoad', category: 'capability', label: 'HDL Load', fields: {}, x: 660, y: 0 },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 880, y: 0 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: '', style: 'solid', security: { transport: 'SFTP-SSH' } },
        { fromIdx: 1, toIdx: 2, label: 'upload to UCM', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: '', style: 'solid' },
        { fromIdx: 3, toIdx: 4, label: 'import', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-IN-2',
    name: 'Non-HCM File → Transform → HDL',
    description: 'Source can\'t produce HCM format; low-to-medium volume',
    tags: ['inbound', 'bulk', 'HDL', 'transform'],
    whenToUse: 'Source can\'t produce HCM format; low-to-medium volume',
    gotchas: [
      'Fast-formula limits (file-type support, ~2000-char row reads) make this a poor fit for high volume',
      'Escalate to P-IN-3 for complex transforms',
    ],
    design: {
      nodes: [
        { kind: 'ThirdPartyVendor', category: 'system', label: 'Source', fields: {}, x: 0, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'Payroll FF Transform', fields: {}, x: 220, y: 0 },
        { kind: 'HDLLoad', category: 'capability', label: 'HDL Load', fields: {}, x: 440, y: 0 },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 660, y: 0 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: '', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: '', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: '', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-IN-3',
    name: 'Complex Transform via ATP → HDL',
    description: 'High-volume inbound with heavy transformation',
    tags: ['inbound', 'bulk', 'HDL', 'ATP', 'transform'],
    whenToUse: 'High-volume inbound with heavy transformation',
    gotchas: [
      'Push complex, volumetric logic into database packages',
      'OIC orchestrates; ATP does the heavy lifting',
    ],
    design: {
      nodes: [
        { kind: 'ThirdPartyVendor', category: 'system', label: 'Source', fields: {}, x: 0, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Integration', fields: {}, x: 220, y: 0 },
        { kind: 'DataWarehouse', category: 'system', label: 'ATP', fields: {}, x: 440, y: 0 },
        { kind: 'HDLLoad', category: 'capability', label: 'HDL Load', fields: {}, x: 660, y: 0 },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 880, y: 0 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: '', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'transform+stage', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: 'generated .dat file', style: 'solid' },
        { fromIdx: 3, toIdx: 4, label: '', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-IN-4',
    name: 'Parking Lot (sequential intake)',
    description: 'Absorb bursty inbound files; process one at a time',
    tags: ['inbound', 'bulk', 'ATP', 'sequential'],
    whenToUse: 'Absorb bursty inbound files; process one at a time',
    gotchas: [
      'The ATP status column gives sequential control, prevents double-pickup, and provides end-to-end tracking',
      'Processor checks: only pick up if no row is currently \'Running\'',
    ],
    design: {
      nodes: [
        { kind: 'SFTP', category: 'system', label: 'Source SFTP', fields: {}, x: 0, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'Poller OIC', fields: {}, x: 220, y: 0 },
        { kind: 'DataWarehouse', category: 'system', label: 'ATP Status Table', fields: {}, x: 440, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'Processor OIC', fields: {}, x: 660, y: 0 },
        { kind: 'HDLLoad', category: 'capability', label: 'HDL Load', fields: {}, x: 880, y: 0 },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 1100, y: 0 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'scan SFTP', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'write status=N', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: 'pick next N row', style: 'solid' },
        { fromIdx: 3, toIdx: 4, label: 'load file', style: 'solid' },
        { fromIdx: 4, toIdx: 5, label: '', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-IN-5',
    name: 'Real-Time Inbound with Enrichment',
    description: 'Synchronous write into HCM needing key lookup / validation first',
    tags: ['inbound', 'real-time', 'REST', 'OIC'],
    whenToUse: 'Synchronous write into HCM needing key lookup / validation first',
    gotchas: [
      'OIC becomes the wrapper hiding HCM complexity — key resolution, validation, error reporting',
      'Design the error response path explicitly',
    ],
    design: {
      nodes: [
        { kind: 'ThirdPartyVendor', category: 'system', label: 'External System', fields: {}, x: 0, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Wrapper', fields: {}, x: 300, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 600, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'REST request', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'enriched POST/PATCH', style: 'solid' },
        { fromIdx: 2, toIdx: 1, label: 'response', style: 'dashed' },
        { fromIdx: 1, toIdx: 0, label: 'response', style: 'dashed' },
      ],
    },
  },
  {
    id: 'P-IN-7',
    name: 'REST-to-HDL Bridge',
    description: 'External wants REST but target object requires HDL',
    tags: ['inbound', 'REST', 'HDL', 'recruiting'],
    whenToUse: 'External wants REST but target object requires HDL (e.g. job application create)',
    gotchas: [
      'It\'s asynchronous — design the ack + status-check loop',
      'Caller polls status via getDataSetStatus SOAP op',
      'Candidate Job Application creation isn\'t reliably available as public REST — verify on your pod',
    ],
    design: {
      nodes: [
        { kind: 'ThirdPartyVendor', category: 'system', label: 'External (REST caller)', fields: {}, x: 0, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC REST Facade', fields: {}, x: 300, y: 0 },
        { kind: 'HDLLoad', category: 'capability', label: 'HDL Load', fields: {}, x: 600, y: 0 },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 900, y: 0 },
        { kind: 'SOAPService', category: 'capability', label: 'getDataSetStatus', fields: {}, x: 300, y: 180 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'REST request', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'convert to .dat + submit', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: 'import', style: 'solid' },
        { fromIdx: 1, toIdx: 4, label: 'poll status', style: 'dashed' },
        { fromIdx: 1, toIdx: 0, label: 'correlation ID ack', style: 'dashed' },
      ],
    },
  },
  {
    id: 'P-OUT-2',
    name: 'ATOM Feed Change Sync',
    description: 'Near-real-time change data without full reloads',
    tags: ['outbound', 'near-real-time', 'ATOM', 'change-sync'],
    whenToUse: 'Near-real-time change data without full reloads',
    gotchas: [
      'Forgetting the watermark is the classic ATOM bug — don\'t advance it on error',
      'Handle paging',
      'Not all business objects are feed-enabled — mostly Core HR',
    ],
    design: {
      nodes: [
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 0, y: 0 },
        { kind: 'ATOMFeed', category: 'capability', label: 'ATOM Feed', fields: {}, x: 220, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Scheduled', fields: {}, x: 440, y: 0 },
        { kind: 'DataWarehouse', category: 'system', label: 'Downstream', fields: {}, x: 660, y: 0 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'publishes changes', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'poll (watermarked)', style: 'solid', security: { transport: 'HTTPS' } },
        { fromIdx: 2, toIdx: 3, label: 'transformed changes', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-OUT-3',
    name: 'Real-Time Outbound Read',
    description: 'Live consolidated view across multiple HCM objects',
    tags: ['outbound', 'real-time', 'REST', 'OIC'],
    whenToUse: 'Live consolidated view across multiple HCM objects',
    gotchas: [
      'Mind API rate limits and pod performance',
      'Cache thoughtfully at high volume',
      'REST API access isn\'t on by default in all pods',
    ],
    design: {
      nodes: [
        { kind: 'ThirdPartyVendor', category: 'system', label: 'Consumer App', fields: {}, x: 0, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Wrapper', fields: {}, x: 300, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 600, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'REST GET request', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'fan-out REST calls', style: 'solid' },
        { fromIdx: 2, toIdx: 1, label: 'merged response', style: 'dashed' },
        { fromIdx: 1, toIdx: 0, label: 'consolidated response', style: 'dashed' },
      ],
    },
  },
  {
    id: 'P-OUT-4',
    name: 'ATOM Multi-Subscriber via ATP',
    description: 'Many consumers on the same change feed without hammering HCM',
    tags: ['outbound', 'near-real-time', 'ATOM', 'ATP', 'multi-subscriber'],
    whenToUse: 'Many consumers on the same change feed without hammering HCM',
    gotchas: [
      'One shared, ready-to-consume view; per-subscriber throttling; end-to-end debugging',
      'ATP publish-status column gives full tracking',
    ],
    design: {
      nodes: [
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 0, y: 0 },
        { kind: 'ATOMFeed', category: 'capability', label: 'ATOM Feed', fields: {}, x: 220, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Subscriber', fields: {}, x: 440, y: 0 },
        { kind: 'DataWarehouse', category: 'system', label: 'ATP + ORDS', fields: {}, x: 660, y: 0 },
        { kind: 'ThirdPartyVendor', category: 'system', label: 'Subscriber 1', fields: {}, x: 880, y: -80 },
        { kind: 'Beamery', category: 'system', label: 'Subscriber 2', fields: {}, x: 880, y: 80 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'change events', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'subscribe (once)', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: 'land + transform', style: 'solid' },
        { fromIdx: 3, toIdx: 4, label: 'ORDS REST', style: 'solid' },
        { fromIdx: 3, toIdx: 5, label: 'ORDS REST', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-OUT-5',
    name: 'Extract + ATP Reconciliation',
    description: 'Outbound file needing cross-file A±B or multi-root logic',
    tags: ['outbound', 'scheduled', 'ATP', 'reconciliation'],
    whenToUse: 'Outbound file needing cross-file A±B or multi-root logic',
    gotchas: [
      'Cross-file union/minus, multi-root-UE joins, pivot-style layouts, or heavy external business logic',
      'OIC downloads extract outputs from UCM',
    ],
    design: {
      nodes: [
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 0, y: 0 },
        { kind: 'HCMExtract', category: 'capability', label: 'HCM Extract (multi)', fields: {}, x: 220, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Integration', fields: {}, x: 440, y: 0 },
        { kind: 'DataWarehouse', category: 'system', label: 'ATP', fields: {}, x: 660, y: 0 },
        { kind: 'SFTP', category: 'system', label: 'Output SFTP', fields: {}, x: 880, y: 0 },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'multiple extract files', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'download from UCM', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: 'reconcile + transform', style: 'solid' },
        { fromIdx: 3, toIdx: 4, label: 'final output file', style: 'solid', security: { transport: 'SFTP-SSH', encryption: 'PGP', signed: true, keyDirection: 'outbound' } },
      ],
    },
  },
  {
    id: 'P-EVT-1',
    name: 'Event-Driven Provisioning',
    description: 'Real-time trigger; offer accepted → background check → result back',
    tags: ['outbound', 'real-time', 'event-driven', 'ORC', 'recruiting'],
    whenToUse: 'Real-time trigger; offer accepted → background check → result back',
    gotchas: [
      'The vendor call is asynchronous — design the callback/poll and the failure path explicitly',
      'This is the difference between a senior and a mid-level design',
      'OIC holds auth (OAuth2) and all transform/retry logic; never wire ORC point-to-point to the vendor',
    ],
    design: {
      nodes: [
        { kind: 'ORC', category: 'system', label: 'ORC', fields: {}, x: 0, y: 0 },
        { kind: 'BusinessEvent', category: 'capability', label: 'OfferAccepted', fields: { eventName: 'OfferAccepted' }, x: 220, y: 0 },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Orchestration', fields: {}, x: 440, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'RESTAPICall', category: 'capability', label: 'GET enrich candidate', fields: { method: 'GET' }, x: 660, y: 0, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'ThirdPartyVendor', category: 'system', label: 'Vendor (e.g. Checkr)', fields: {}, x: 880, y: 0 },
        { kind: 'RESTAPICall', category: 'capability', label: 'PATCH writeback', fields: { method: 'PATCH' }, x: 660, y: 200, security: { auth: 'OAuth2-ClientCreds' } },
      ],
      wires: [
        { fromIdx: 0, toIdx: 1, label: 'state change', style: 'solid' },
        { fromIdx: 1, toIdx: 2, label: 'trigger', style: 'solid' },
        { fromIdx: 2, toIdx: 3, label: 'enrich candidate', style: 'solid' },
        { fromIdx: 3, toIdx: 4, label: 'initiate check', style: 'solid' },
        { fromIdx: 4, toIdx: 5, label: 'async callback', style: 'dashed' },
        { fromIdx: 5, toIdx: 0, label: 'write result', style: 'solid' },
      ],
    },
  },
  {
    id: 'P-LOC-1',
    name: 'Location Canvas',
    description: 'Four-region logical starter — Oracle Cloud, On-Premises, Internet, 3rd-Party Cloud',
    tags: ['groups', 'logical', 'starter'],
    whenToUse: 'Starting point for a logical architecture diagram that needs to show where each component lives',
    gotchas: [
      'Groups are containers — drag capability/system nodes inside one to assign it a location',
      'Select a group and drag its corner handles to resize it',
    ],
    design: {
      nodes: [
        { kind: 'LocationGroup', category: 'group', label: 'Oracle Cloud', fields: {}, x: 0, y: 0, groupType: 'location', width: 340, height: 260 },
        { kind: 'LocationGroup', category: 'group', label: 'On-Premises', fields: {}, x: 380, y: 0, groupType: 'location', width: 340, height: 260 },
        { kind: 'LocationGroup', category: 'group', label: 'Internet', fields: {}, x: 760, y: 0, groupType: 'location', width: 340, height: 260 },
        { kind: 'LocationGroup', category: 'group', label: '3rd-Party Cloud', fields: {}, x: 1140, y: 0, groupType: 'location', width: 340, height: 260 },
      ],
      wires: [],
    },
  },
];
