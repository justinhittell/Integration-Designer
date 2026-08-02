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
  {
    id: 'R-CSP-1',
    name: 'Standard 5-Phase Pipeline',
    description: 'The canonical ORC candidate selection process — New, Screening, Interview and Selection, Offer, HR',
    tags: ['recruiting', 'csp', 'starter'],
    whenToUse: 'The starting point for any hiring flow; the default Oracle process',
    gotchas: [
      'Offer & HR are mandatory phases and their states are fixed',
      'You can only move forward across phases — non-mandatory phases can be bypassed',
      'Scope a CSP by org/location/job family rather than building one giant process',
    ],
    design: {
      nodes: [
        // Phases (0-4)
        { kind: 'PhaseGroup', category: 'group', label: 'New', fields: {}, x: 0, y: 0, groupType: 'phase', width: 260, height: 220, recruiting: { phaseOrder: 0 } },
        { kind: 'PhaseGroup', category: 'group', label: 'Screening', fields: {}, x: 300, y: 0, groupType: 'phase', width: 260, height: 270, recruiting: { phaseOrder: 1 } },
        { kind: 'PhaseGroup', category: 'group', label: 'Interview and Selection', fields: {}, x: 600, y: 0, groupType: 'phase', width: 260, height: 270, recruiting: { phaseOrder: 2 } },
        { kind: 'PhaseGroup', category: 'group', label: 'Offer', fields: {}, x: 900, y: 0, groupType: 'phase', width: 260, height: 380, recruiting: { phaseOrder: 3, mandatory: true } },
        { kind: 'PhaseGroup', category: 'group', label: 'HR', fields: {}, x: 1200, y: 0, groupType: 'phase', width: 260, height: 270, recruiting: { phaseOrder: 4, mandatory: true } },
        // New states (5-6), parentIdx: 0
        { kind: 'To Be Reviewed', category: 'state', label: 'To Be Reviewed', fields: {}, x: 55, y: 40, parentIdx: 0, recruiting: { stateType: 'entry' } },
        { kind: 'Selected for Screening', category: 'state', label: 'Selected for Screening', fields: {}, x: 55, y: 95, parentIdx: 0, recruiting: { stateType: 'selected' } },
        // Screening states (7-9), parentIdx: 1
        { kind: 'To Be Reviewed', category: 'state', label: 'To Be Reviewed', fields: {}, x: 55, y: 40, parentIdx: 1, recruiting: { stateType: 'entry' } },
        { kind: 'Phone Screen Completed', category: 'state', label: 'Phone Screen Completed', fields: {}, x: 55, y: 95, parentIdx: 1, recruiting: { stateType: 'normal' } },
        { kind: 'Selected for Interview', category: 'state', label: 'Selected for Interview', fields: {}, x: 55, y: 150, parentIdx: 1, recruiting: { stateType: 'selected' } },
        // Interview and Selection states (10-12), parentIdx: 2
        { kind: 'Interview Scheduled', category: 'state', label: 'Interview Scheduled', fields: {}, x: 55, y: 40, parentIdx: 2, recruiting: { stateType: 'entry' } },
        { kind: 'Feedback Completed', category: 'state', label: 'Feedback Completed', fields: {}, x: 55, y: 95, parentIdx: 2, recruiting: { stateType: 'normal' } },
        { kind: 'Selected for Offer', category: 'state', label: 'Selected for Offer', fields: {}, x: 55, y: 150, parentIdx: 2, recruiting: { stateType: 'selected' } },
        // Offer states (13-17), parentIdx: 3
        { kind: 'Draft', category: 'state', label: 'Draft', fields: {}, x: 55, y: 40, parentIdx: 3, recruiting: { stateType: 'entry' } },
        { kind: 'Pending Approval', category: 'state', label: 'Pending Approval', fields: {}, x: 55, y: 95, parentIdx: 3, recruiting: { stateType: 'approval' } },
        { kind: 'Approved', category: 'state', label: 'Approved', fields: {}, x: 55, y: 150, parentIdx: 3, recruiting: { stateType: 'normal' } },
        { kind: 'Extended', category: 'state', label: 'Extended', fields: {}, x: 55, y: 205, parentIdx: 3, recruiting: { stateType: 'normal' } },
        { kind: 'Accepted', category: 'state', label: 'Accepted', fields: {}, x: 55, y: 260, parentIdx: 3, recruiting: { stateType: 'selected' } },
        // HR states (18-20), parentIdx: 4
        { kind: 'To Be Processed', category: 'state', label: 'To Be Processed', fields: {}, x: 55, y: 40, parentIdx: 4, recruiting: { stateType: 'entry' } },
        { kind: 'Processing', category: 'state', label: 'Processing', fields: {}, x: 55, y: 95, parentIdx: 4, recruiting: { stateType: 'normal' } },
        { kind: 'Processed', category: 'state', label: 'Processed', fields: {}, x: 55, y: 150, parentIdx: 4, recruiting: { stateType: 'selected' } },
      ],
      wires: [
        { fromIdx: 6, toIdx: 7, label: '', style: 'solid', intent: 'transition' },
        { fromIdx: 9, toIdx: 10, label: '', style: 'solid', intent: 'transition' },
        { fromIdx: 12, toIdx: 13, label: '', style: 'solid', intent: 'transition' },
        { fromIdx: 17, toIdx: 18, label: '', style: 'solid', intent: 'transition' },
      ],
    },
  },
  {
    id: 'R-CSP-2',
    name: 'Offer + Background Check Integration',
    description: 'The recruiting <-> integration bridge — an automated background check fired from the Offer phase, plus the onboarding handoff into HCM',
    tags: ['recruiting', 'csp', 'bridge', 'background-check'],
    whenToUse: 'Any hire that requires pre-hire screening; the canonical example of a state action firing an integration',
    gotchas: [
      'The vendor call is asynchronous — model the callback and the failure path (notify recruiter, hold the application) explicitly',
      'Candidate PII in the payload must be encrypted/authorized — the security overlay should light up on the OIC -> HireRight hop until it is',
      'Background-check result updates are events that can themselves fire actions',
      'Never wire the state point-to-point to the vendor — always go through OIC',
    ],
    design: {
      nodes: [
        // Reuses R-CSP-1's Offer/HR phases (0-1) and representative states (2-9)
        { kind: 'PhaseGroup', category: 'group', label: 'Offer', fields: {}, x: 0, y: 0, groupType: 'phase', width: 260, height: 380, recruiting: { phaseOrder: 3, mandatory: true } },
        { kind: 'PhaseGroup', category: 'group', label: 'HR', fields: {}, x: 300, y: 0, groupType: 'phase', width: 260, height: 270, recruiting: { phaseOrder: 4, mandatory: true } },
        { kind: 'Draft', category: 'state', label: 'Draft', fields: {}, x: 55, y: 40, parentIdx: 0, recruiting: { stateType: 'entry' } },
        { kind: 'Pending Approval', category: 'state', label: 'Pending Approval', fields: {}, x: 55, y: 95, parentIdx: 0, recruiting: { stateType: 'approval' } },
        { kind: 'Approved', category: 'state', label: 'Approved', fields: {}, x: 55, y: 150, parentIdx: 0, recruiting: { stateType: 'normal' } },
        {
          kind: 'Extended', category: 'state', label: 'Extended', fields: {}, x: 55, y: 205, parentIdx: 0,
          recruiting: {
            stateType: 'normal',
            actions: [{ id: 'r-csp-2-a1', type: 'initiateBackgroundCheck', event: 'onEnter', condition: 'US only', targetIdx: 11 }],
          },
        },
        {
          kind: 'Accepted', category: 'state', label: 'Accepted', fields: {}, x: 55, y: 260, parentIdx: 0,
          recruiting: {
            stateType: 'selected',
            actions: [
              { id: 'r-csp-2-a2', type: 'moveToHR', event: 'onEnter' },
              { id: 'r-csp-2-a3', type: 'addPendingWorker', event: 'onEnter', targetIdx: 12 },
            ],
          },
        },
        { kind: 'To Be Processed', category: 'state', label: 'To Be Processed', fields: {}, x: 55, y: 40, parentIdx: 1, recruiting: { stateType: 'entry' } },
        { kind: 'Processing', category: 'state', label: 'Processing', fields: {}, x: 55, y: 95, parentIdx: 1, recruiting: { stateType: 'normal' } },
        { kind: 'Processed', category: 'state', label: 'Processed', fields: {}, x: 55, y: 150, parentIdx: 1, recruiting: { stateType: 'selected' } },
        // New integration nodes (10-13)
        { kind: 'BackgroundCheckVendor', category: 'system', label: 'HireRight', fields: {}, x: 700, y: 40, security: { auth: 'APIKey' } },
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Integration', fields: {}, x: 700, y: 220, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 1000, y: 220 },
        { kind: 'PendingWorker', category: 'system', label: 'Pending Worker', fields: {}, x: 1000, y: 40 },
      ],
      wires: [
        { fromIdx: 6, toIdx: 7, label: '', style: 'solid', intent: 'transition' },
        // Trigger wires — the bridge itself (PRD groups all four under intent:'trigger')
        { fromIdx: 5, toIdx: 11, label: 'initiate check', style: 'dashed', intent: 'trigger' },
        { fromIdx: 11, toIdx: 10, label: 'candidate PII', style: 'dashed', intent: 'trigger', security: {} },
        { fromIdx: 10, toIdx: 11, label: 'async result', style: 'dashed', intent: 'trigger' },
        { fromIdx: 6, toIdx: 12, label: 'add pending worker', style: 'dashed', intent: 'trigger' },
      ],
    },
  },
  {
    id: 'R-CSP-3',
    name: 'Assessment-Gated Screening',
    description: 'Screening entry requests a partner assessment; the result gates advancement to interview',
    tags: ['recruiting', 'csp', 'bridge', 'assessment'],
    whenToUse: 'Roles that require a test/assessment before interview',
    gotchas: [
      'Assessment results arrive asynchronously as events',
      'The conditional move needs a fast-formula condition',
      "Don't gate the whole pipeline on a slow vendor — set a timeout/escalation",
    ],
    design: {
      nodes: [
        { kind: 'PhaseGroup', category: 'group', label: 'Screening', fields: {}, x: 0, y: 0, groupType: 'phase', width: 260, height: 250, recruiting: { phaseOrder: 1 } },
        {
          kind: 'To Be Reviewed', category: 'state', label: 'To Be Reviewed', fields: {}, x: 55, y: 40, parentIdx: 0,
          recruiting: {
            stateType: 'entry',
            actions: [{ id: 'r-csp-3-a1', type: 'requestAssessment', event: 'onEnter', targetIdx: 4 }],
          },
        },
        { kind: 'Selected for Interview', category: 'state', label: 'Selected for Interview', fields: {}, x: 55, y: 95, parentIdx: 0, recruiting: { stateType: 'selected' } },
        { kind: 'Rejected by Employer', category: 'state', label: 'Rejected by Employer', fields: {}, x: 55, y: 150, parentIdx: 0, recruiting: { stateType: 'terminalRejected' } },
        // REST/OIC capability the assessment request goes through (0-3 are Screening; 4-5 below are new)
        { kind: 'OICIntegration', category: 'capability', label: 'OIC Integration', fields: {}, x: 400, y: 40, security: { auth: 'OAuth2-ClientCreds' } },
        { kind: 'AssessmentVendor', category: 'system', label: 'Assessment Vendor', fields: {}, x: 700, y: 40 },
      ],
      wires: [
        // Trigger wire is the action-bearing hop only — the vendor call downstream of
        // OIC is a normal dataflow wire, per the PRD ("don't wire the state point-to-point").
        { fromIdx: 1, toIdx: 4, label: 'request assessment', style: 'dashed', intent: 'trigger' },
        { fromIdx: 4, toIdx: 5, label: 'assessment request', style: 'solid', intent: 'dataflow' },
        { fromIdx: 1, toIdx: 2, label: 'if assessment score >= threshold', style: 'solid', intent: 'transition' },
        { fromIdx: 1, toIdx: 3, label: 'if assessment score < threshold', style: 'solid', intent: 'transition' },
      ],
    },
  },
  {
    id: 'R-CSP-4',
    name: 'Onboarding Handoff',
    description: 'The recruiting-to-HR/onboarding boundary — HR phase entry creates a Pending Worker and kicks off an Onboarding Journey',
    tags: ['recruiting', 'csp', 'bridge', 'onboarding'],
    whenToUse: 'The recruiting-to-HR/onboarding boundary — where most implementations actually break',
    gotchas: [
      'External vs. internal candidate paths differ',
      'Pending-worker creation vs. full hire are different HCM operations',
      'Keep the person record keys consistent across ORC and HCM',
    ],
    design: {
      nodes: [
        { kind: 'PhaseGroup', category: 'group', label: 'HR', fields: {}, x: 0, y: 0, groupType: 'phase', width: 260, height: 220, recruiting: { phaseOrder: 4, mandatory: true } },
        {
          kind: 'To Be Processed', category: 'state', label: 'To Be Processed', fields: {}, x: 55, y: 40, parentIdx: 0,
          recruiting: {
            stateType: 'entry',
            actions: [{ id: 'r-csp-4-a1', type: 'addPendingWorker', event: 'onEnter', targetIdx: 4 }],
          },
        },
        { kind: 'Processing', category: 'state', label: 'Processing', fields: {}, x: 55, y: 95, parentIdx: 0, recruiting: { stateType: 'normal' } },
        { kind: 'Processed', category: 'state', label: 'Processed', fields: {}, x: 55, y: 150, parentIdx: 0, recruiting: { stateType: 'selected' } },
        { kind: 'OracleFusionHCM', category: 'system', label: 'Oracle Fusion / HCM', fields: {}, x: 500, y: 20 },
        { kind: 'PendingWorker', category: 'system', label: 'Pending Worker', fields: {}, x: 800, y: 20 },
        { kind: 'OnboardingJourneys', category: 'system', label: 'Onboarding Journeys', fields: {}, x: 500, y: 160 },
      ],
      wires: [
        { fromIdx: 1, toIdx: 4, label: 'add pending worker', style: 'dashed', intent: 'trigger' },
        { fromIdx: 4, toIdx: 5, label: 'creates', style: 'solid', intent: 'dataflow' },
        { fromIdx: 1, toIdx: 6, label: 'trigger onboarding journey', style: 'dashed', intent: 'trigger' },
      ],
    },
  },
];
