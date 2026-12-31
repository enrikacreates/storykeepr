/** What moves: this app's tables, with what makes a row unique. */
export const APP = {
  name: 'StoryKeepr',
  schema: 'storykeepr',
  sql: ['database/schema.sql'],
  /** If the old database answers with none of these, something is wrong, so stop. */
  must: 'stories',
  tables: { stories: ['id'] },
}
