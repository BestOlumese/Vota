import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  pgEnum,
  uuid,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── Enums ────────────────────────────────────────────────────────────────────

export const pollTypeEnum = pgEnum('poll_type', [
  'single',
  'multiple',
  'ranked',
  'yesno',
  'rating',
])

export const pollStatusEnum = pgEnum('poll_status', [
  'draft',
  'active',
  'ended',
  'revealed',
])

export const userRoleEnum = pgEnum('user_role', ['admin', 'voter'])

// ─── Better Auth Tables (DO NOT rename or restructure) ────────────────────────

export const user = pgTable('user', {
  id:            text('id').primaryKey(),
  name:          text('name').notNull(),
  email:         text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image:         text('image'),
  role:          userRoleEnum('role').notNull().default('voter'),
  isBlocked:     boolean('is_blocked').notNull().default(false),
  createdAt:     timestamp('created_at').notNull().defaultNow(),
  updatedAt:     timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export const session = pgTable('session', {
  id:        text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token:     text('token').notNull().unique(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId:    text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export const account = pgTable('account', {
  id:                    text('id').primaryKey(),
  accountId:             text('account_id').notNull(),
  providerId:            text('provider_id').notNull(),
  userId:                text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken:           text('access_token'),
  refreshToken:          text('refresh_token'),
  idToken:               text('id_token'),
  accessTokenExpiresAt:  timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope:                 text('scope'),
  password:              text('password'),
  createdAt:             timestamp('created_at').notNull().defaultNow(),
  updatedAt:             timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export const verification = pgTable('verification', {
  id:         text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value:      text('value').notNull(),
  expiresAt:  timestamp('expires_at').notNull(),
  createdAt:  timestamp('created_at').notNull().defaultNow(),
  updatedAt:  timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

// ─── Polls ────────────────────────────────────────────────────────────────────

export const polls = pgTable(
  'polls',
  {
    id:          uuid('id').primaryKey().defaultRandom(),
    title:       text('title').notNull(),
    description: text('description'),
    type:        pollTypeEnum('type').notNull(),
    status:      pollStatusEnum('status').notNull().default('draft'),
    slug:        text('slug').notNull().unique(),
    startAt:     timestamp('start_at').notNull(),
    endAt:       timestamp('end_at').notNull(),
    createdBy:   text('created_by').notNull().references(() => user.id),
    createdAt:   timestamp('created_at').notNull().defaultNow(),
    updatedAt:   timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index('polls_status_idx').on(table.status),
    index('polls_end_at_idx').on(table.endAt),
    index('polls_slug_idx').on(table.slug),
  ]
)

// ─── Poll Options ─────────────────────────────────────────────────────────────

export const pollOptions = pgTable(
  'poll_options',
  {
    id:        uuid('id').primaryKey().defaultRandom(),
    pollId:    uuid('poll_id').notNull().references(() => polls.id, { onDelete: 'cascade' }),
    text:      text('text').notNull(),
    position:  integer('position').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('options_poll_id_idx').on(table.pollId),
  ]
)

// ─── Votes ────────────────────────────────────────────────────────────────────

export const votes = pgTable(
  'votes',
  {
    id:        uuid('id').primaryKey().defaultRandom(),
    pollId:    uuid('poll_id').notNull().references(() => polls.id, { onDelete: 'cascade' }),
    userId:    text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('votes_user_poll_unique').on(table.userId, table.pollId),
    index('votes_poll_id_idx').on(table.pollId),
    index('votes_user_id_idx').on(table.userId),
  ]
)

// ─── Vote Items ───────────────────────────────────────────────────────────────

export const voteItems = pgTable(
  'vote_items',
  {
    id:        uuid('id').primaryKey().defaultRandom(),
    voteId:    uuid('vote_id').notNull().references(() => votes.id, { onDelete: 'cascade' }),
    optionId:  uuid('option_id').notNull().references(() => pollOptions.id, { onDelete: 'cascade' }),
    rank:      integer('rank'),
    rating:    integer('rating'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('vote_items_vote_id_idx').on(table.voteId),
  ]
)

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(user, ({ many }) => ({
  votes:    many(votes),
  polls:    many(polls),
  sessions: many(session),
  accounts: many(account),
}))

export const pollsRelations = relations(polls, ({ one, many }) => ({
  createdBy: one(user, { fields: [polls.createdBy], references: [user.id] }),
  options:   many(pollOptions),
  votes:     many(votes),
}))

export const pollOptionsRelations = relations(pollOptions, ({ one, many }) => ({
  poll:      one(polls, { fields: [pollOptions.pollId], references: [polls.id] }),
  voteItems: many(voteItems),
}))

export const votesRelations = relations(votes, ({ one, many }) => ({
  poll:  one(polls, { fields: [votes.pollId], references: [polls.id] }),
  user:  one(user, { fields: [votes.userId], references: [user.id] }),
  items: many(voteItems),
}))

export const voteItemsRelations = relations(voteItems, ({ one }) => ({
  vote:   one(votes, { fields: [voteItems.voteId], references: [votes.id] }),
  option: one(pollOptions, { fields: [voteItems.optionId], references: [pollOptions.id] }),
}))
