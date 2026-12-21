 
import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  date,
  integer,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// ==========================================
// ENUMS
// ==========================================

export const companyRoleEnum = pgEnum("company_role", [
  "admin",
  "manager",
  "team_lead",
  "employee",
]);

export const membershipStatusEnum = pgEnum("membership_status", [
  "active",
  "inactive",
]);

export const gstVerificationStatusEnum = pgEnum(
  "gst_verification_status",
  ["pending", "success", "failed", "expired"]
);

export const invitationStatusEnum = pgEnum("invitation_status", [
  "pending",
  "accepted",
  "expired",
  "cancelled",
]);

export const taskStatusEnum = pgEnum("task_status", [
  "pending",
  "in_progress",
  "completed",
  "on_hold",
  "blocked",
  "cancelled",
]);

export const taskPriorityEnum = pgEnum("task_priority", [
  "low",
  "medium",
  "high",
]);

// ==========================================
// 1. USERS
// ==========================================

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    name: varchar("name", { length: 255 }).notNull(),

    email: varchar("email", { length: 255 }).notNull().unique(),

    passwordHash: varchar("password_hash", {
      length: 255,
    }).notNull(),

    isVerified: boolean("is_verified").default(false).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  }
);

// ==========================================
// 2. SESSIONS
// ==========================================

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),

    tokenHash: varchar("token_hash", {
      length: 255,
    }).notNull().unique(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("sessions_user_id_idx").on(table.userId),
    index("sessions_expires_at_idx").on(table.expiresAt),
  ]
);

// ==========================================
// 3. COMPANIES
// ==========================================

export const companies = pgTable(
  "companies",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    gstin: varchar("gstin", { length: 15 })
      .notNull()
      .unique(),

    legalName: varchar("legal_name", {
      length: 255,
    }).notNull(),

    tradeName: varchar("trade_name", {
      length: 255,
    }),

    registrationDate: date("registration_date"),

    gstRegistrationStatus: varchar("gst_registration_status", {
      length: 50,
    }),

    constitution: varchar("constitution", {
      length: 100,
    }),

    principalPlace: jsonb("principal_place"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("companies_gstin_idx").on(table.gstin),
  ]
);

// ==========================================
// 4. GST VERIFICATIONS
// ==========================================

export const gstVerifications = pgTable(
  "gst_verifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    gstin: varchar("gstin", { length: 15 }).notNull(),

    verifiedBy: uuid("verified_by")
      .references(() => users.id, { onDelete: "restrict" })
      .notNull(),

    companyId: uuid("company_id")
      .references(() => companies.id, { onDelete: "set null" }),

    source: varchar("source", { length: 100 }),

    status: gstVerificationStatusEnum("status")
      .default("pending")
      .notNull(),

    verifiedAt: timestamp("verified_at", {
      withTimezone: true,
    }),

    taxpayerDetails: jsonb("taxpayer_details").notNull(),

    confirmedAt: timestamp("confirmed_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("gst_verifications_gstin_idx").on(table.gstin),
    index("gst_verifications_user_idx").on(table.verifiedBy),
  ]
);

// ==========================================
// 5. DEPARTMENTS
// ==========================================

export const departments = pgTable(
  "departments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    companyId: uuid("company_id")
      .references(() => companies.id, { onDelete: "cascade" })
      .notNull(),

    name: varchar("name", { length: 150 }).notNull(),

    description: text("description"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("department_company_name_unique").on(
      table.companyId,
      table.name
    ),
  ]
);

// ==========================================
// 6. COMPANY MEMBERSHIPS
// ==========================================

export const companyMemberships = pgTable(
  "company_memberships",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    companyId: uuid("company_id")
      .references(() => companies.id, { onDelete: "cascade" })
      .notNull(),

    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "restrict" })
      .notNull(),

    role: companyRoleEnum("role")
      .default("employee")
      .notNull(),

    departmentId: uuid("department_id")
      .references(() => departments.id, { onDelete: "set null" }),

    managerId: uuid("manager_id")
      .references(() => companyMemberships.id, {
        onDelete: "set null",
      }),

    designation: varchar("designation", { length: 150 }),

    status: membershipStatusEnum("status")
      .default("active")
      .notNull(),

    joinedAt: timestamp("joined_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("company_user_unique").on(
      table.companyId,
      table.userId
    ),
    index("memberships_company_idx").on(table.companyId),
    index("memberships_manager_idx").on(table.managerId),
    index("memberships_department_idx").on(table.departmentId),
  ]
);

// ==========================================
// 7. INVITATIONS
// ==========================================

export const invitations = pgTable(
  "invitations",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    companyId: uuid("company_id")
      .references(() => companies.id, { onDelete: "cascade" })
      .notNull(),

    email: varchar("email", { length: 255 }).notNull(),

    designation: varchar("designation", { length: 150 }),

    role: companyRoleEnum("role")
      .default("employee")
      .notNull(),

    departmentId: uuid("department_id")
      .references(() => departments.id, { onDelete: "set null" }),

    managerId: uuid("manager_id")
      .references(() => companyMemberships.id, {
        onDelete: "set null",
      }),

    invitedBy: uuid("invited_by")
      .references(() => companyMemberships.id, {
        onDelete: "restrict",
      })
      .notNull(),

    tokenHash: varchar("token_hash", {
      length: 255,
    }).notNull().unique(),

    status: invitationStatusEnum("status")
      .default("pending")
      .notNull(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    acceptedAt: timestamp("accepted_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("invitations_company_idx").on(table.companyId),
    index("invitations_email_idx").on(table.email),
  ]
);

// ==========================================
// 8. TASKS
// ==========================================

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    companyId: uuid("company_id")
      .references(() => companies.id, { onDelete: "cascade" })
      .notNull(),

    title: varchar("title", { length: 255 }).notNull(),

    description: text("description"),

    createdBy: uuid("created_by")
      .references(() => companyMemberships.id, {
        onDelete: "restrict",
      })
      .notNull(),

    assignedTo: uuid("assigned_to")
      .references(() => companyMemberships.id, {
        onDelete: "set null",
      }),

    parentTaskId: uuid("parent_task_id")
      .references(() => tasks.id, {
        onDelete: "cascade",
      }),

    priority: taskPriorityEnum("priority")
      .default("medium")
      .notNull(),

    status: taskStatusEnum("status")
      .default("pending")
      .notNull(),

    dueDate: date("due_date"),

    completedAt: timestamp("completed_at", {
      withTimezone: true,
    }),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("tasks_company_idx").on(table.companyId),
    index("tasks_assigned_to_idx").on(table.assignedTo),
    index("tasks_created_by_idx").on(table.createdBy),
    index("tasks_parent_idx").on(table.parentTaskId),
    index("tasks_status_idx").on(table.status),
    index("tasks_due_date_idx").on(table.dueDate),
  ]
);

// ==========================================
// 9. TASK COMMENTS
// ==========================================

export const taskComments = pgTable(
  "task_comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    taskId: uuid("task_id")
      .references(() => tasks.id, { onDelete: "cascade" })
      .notNull(),

    authorId: uuid("author_id")
      .references(() => companyMemberships.id, {
        onDelete: "restrict",
      })
      .notNull(),

    content: text("content").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("task_comments_task_idx").on(table.taskId),
  ]
);

// ==========================================
// 10. TASK ACTIVITIES
// ==========================================

export const taskActivities = pgTable(
  "task_activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    taskId: uuid("task_id")
      .references(() => tasks.id, { onDelete: "cascade" })
      .notNull(),

    performedBy: uuid("performed_by")
      .references(() => companyMemberships.id, {
        onDelete: "restrict",
      })
      .notNull(),

    action: varchar("action", { length: 100 }).notNull(),

    oldValue: jsonb("old_value"),

    newValue: jsonb("new_value"),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    index("task_activities_task_idx").on(table.taskId),
  ]
);
