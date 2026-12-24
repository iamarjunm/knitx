import {defineField, defineType} from 'sanity'
import {ActivityIcon} from '@sanity/icons'

export const analyticsEvent = defineType({
  name: 'analyticsEvent',
  title: 'Analytics Event',
  type: 'document',
  icon: ActivityIcon,
  fields: [
    defineField({
      name: 'eventType',
      title: 'Event Type',
      type: 'string',
      options: {
        list: [
          {title: 'Page View', value: 'page_view'},
          {title: 'Page Duration', value: 'page_duration'},
          {title: 'Member Login', value: 'login'},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'visitorId',
      title: 'Visitor ID',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'path',
      title: 'Route Path',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'durationSec',
      title: 'Duration (Seconds)',
      type: 'number',
      initialValue: 0,
    }),
    defineField({
      name: 'userId',
      title: 'User ID',
      type: 'string',
    }),
    defineField({
      name: 'userEmail',
      title: 'User Email',
      type: 'string',
    }),
    defineField({
      name: 'userName',
      title: 'User Name',
      type: 'string',
    }),
    defineField({
      name: 'referrer',
      title: 'Referrer',
      type: 'string',
    }),
    defineField({
      name: 'timestamp',
      title: 'Timestamp',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      eventType: 'eventType',
      path: 'path',
      userEmail: 'userEmail',
    },
    prepare({eventType, path, userEmail}) {
      return {
        title: `${eventType ?? 'event'} · ${path ?? '/'}`,
        subtitle: userEmail ?? 'Anonymous visitor',
      }
    },
  },
})
