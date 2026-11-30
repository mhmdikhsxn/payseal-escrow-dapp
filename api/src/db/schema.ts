import {
  pgTable,
  integer,
  text,
  bigint,
  serial,
  doublePrecision,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: integer('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull().default(''),
  clientAddress: text('client_address').notNull(),
  freelancerAddress: text('freelancer_address').notNull(),
  arbiterAddress: text('arbiter_address').notNull(),
  arbiterFeeBps: integer('arbiter_fee_bps').notNull(),
  metadataHash: text('metadata_hash').notNull(),
  txHash: text('tx_hash'),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
  updatedAt: bigint('updated_at', { mode: 'number' }).notNull(),
});

export const milestones = pgTable(
  'milestones',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    milestoneIndex: integer('milestone_index').notNull(),
    title: text('title').notNull(),
    scope: text('scope').notNull(),
    amount: doublePrecision('amount').notNull(),
    deadline: text('deadline').notNull(),
    deliverableUrl: text('deliverable_url').notNull().default(''),
    deliverableNotes: text('deliverable_notes').notNull().default(''),
    deliverableHash: text('deliverable_hash').notNull().default(''),
    submittedAt: bigint('submitted_at', { mode: 'number' }),
    disputeReason: text('dispute_reason'),
    disputeRaisedBy: text('dispute_raised_by'),
    resolutionSummary: text('resolution_summary'),
  },
  (table) => [
    uniqueIndex('milestones_project_idx_unique').on(table.projectId, table.milestoneIndex),
  ]
);

export const activities = pgTable('activities', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  event: text('event').notNull(),
  actor: text('actor').notNull(),
  detail: text('detail').notNull(),
  txHash: text('tx_hash').notNull(),
  createdAt: bigint('created_at', { mode: 'number' }).notNull(),
});

export type ProjectRow = typeof projects.$inferSelect;
export type MilestoneRow = typeof milestones.$inferSelect;
export type ActivityRow = typeof activities.$inferSelect;
