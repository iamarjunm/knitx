import {defineField, defineType} from 'sanity'
import {EnvelopeIcon} from '@sanity/icons'

export const leadCapture = defineType({
  name: 'leadCapture',
  title: 'Lead Capture',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: (Rule) => Rule.required().email(),
    }),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      description: 'Capture origin such as site_gate, page_drops, or offer_game.',
    }),
    defineField({
      name: 'pageKey',
      title: 'Page Key',
      type: 'string',
    }),
    defineField({
      name: 'rewardCode',
      title: 'Reward Code',
      type: 'string',
    }),
    defineField({
      name: 'createdAt',
      title: 'Created At',
      type: 'datetime',
    }),
  ],
  orderings: [
    {
      title: 'Created At (Newest)',
      name: 'createdAtDesc',
      by: [{field: 'createdAt', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      email: 'email',
      source: 'source',
      rewardCode: 'rewardCode',
    },
    prepare({email, source, rewardCode}) {
      return {
        title: email ?? 'Lead',
        subtitle: [source, rewardCode].filter(Boolean).join(' • ') || 'Storefront lead',
      }
    },
  },
})
