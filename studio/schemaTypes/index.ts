import type {SchemaTypeDefinition} from 'sanity'

import {drop} from './drop'
import {product} from './product'
import {coreGarment} from './coreGarment'
import {waitlistEntry} from './waitlistEntry'
import {designVoteCandidate} from './designVoteCandidate'
import {creatorSubmission} from './creatorSubmission'
import {order} from './order'
import {siteSettings} from './siteSettings'
import {leadCapture} from './leadCapture'
import {analyticsEvent} from './analyticsEvent'

export const schemaTypes: SchemaTypeDefinition[] = [
  siteSettings,
  drop,
  product,
  coreGarment,
  waitlistEntry,
  designVoteCandidate,
  creatorSubmission,
  order,
  leadCapture,
  analyticsEvent,
]
