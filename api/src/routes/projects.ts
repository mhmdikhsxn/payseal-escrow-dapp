import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { asc, desc, eq, and } from 'drizzle-orm';
import {
  buildDeliverableMessage,
  buildDisputeMessage,
  buildProjectMetadataMessage,
  buildResolutionMessage,
  createProjectMetadataSchema,
  raiseDisputeMetadataSchema,
  resolveDisputeMetadataSchema,
  submitDeliverableSchema,
} from '@pactflow/shared';
import type { DatabaseClient } from '../db/client.js';
import { activities, milestones, projects } from '../db/schema.js';
import { verifyPartyEip191 } from '../lib/verifyAuth.js';

function formatZodIssues(result: unknown) {
  if (result && typeof result === 'object' && 'error' in result) {
    const err = (result as { error?: { flatten?: () => unknown } }).error;
    return typeof err?.flatten === 'function' ? err.flatten() : err;
  }
  return undefined;
}

export function createProjectsRouter(db: DatabaseClient) {
  const router = new Hono();

  router.get('/', async (c) => {
    const allProjects = await db.select().from(projects).orderBy(desc(projects.id));
    const allMilestones = await db
      .select()
      .from(milestones)
      .orderBy(asc(milestones.milestoneIndex));
    const allActivities = await db
      .select()
      .from(activities)
      .orderBy(desc(activities.createdAt));

    const payload = allProjects.map((p) => ({
      ...p,
      milestones: allMilestones.filter((m) => m.projectId === p.id),
      activities: allActivities.filter((a) => a.projectId === p.id),
    }));

    return c.json({ projects: payload });
  });

  router.get('/by-hash/:hash', async (c) => {
    const hash = c.req.param('hash').toLowerCase();
    if (!/^0x[a-f0-9]{64}$/.test(hash)) {
      return c.json({ error: 'Escrow project not found' }, 404);
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.metadataHash, hash));
    if (!project) {
      return c.json({ error: 'Escrow project not found' }, 404);
    }

    const ms = await db
      .select()
      .from(milestones)
      .where(eq(milestones.projectId, project.id))
      .orderBy(asc(milestones.milestoneIndex));

    const acts = await db
      .select()
      .from(activities)
      .where(eq(activities.projectId, project.id))
      .orderBy(desc(activities.createdAt));

    return c.json({
      project: {
        ...project,
        milestones: ms,
        activities: acts,
      },
    });
  });

  router.get('/:id', async (c) => {
    const id = Number(c.req.param('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return c.json({ error: 'Invalid project ID' }, 400);
    }

    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    if (!project) {
      return c.json({ error: 'Project metadata not found' }, 404);
    }

    const ms = await db
      .select()
      .from(milestones)
      .where(eq(milestones.projectId, id))
      .orderBy(asc(milestones.milestoneIndex));

    const acts = await db
      .select()
      .from(activities)
      .where(eq(activities.projectId, id))
      .orderBy(desc(activities.createdAt));

    return c.json({
      project: {
        ...project,
        milestones: ms,
        activities: acts,
      },
    });
  });

  router.post(
    '/',
    zValidator('json', createProjectMetadataSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          { error: 'Payload validation failed', issues: formatZodIssues(result) },
          400
        );
      }
    }),
    async (c) => {
      const body = c.req.valid('json');

      const message = buildProjectMetadataMessage({
        projectId: body.projectId,
        client: body.client,
        metadataHash: body.metadataHash,
        issuedAt: body.auth.issuedAt,
      });

      const authCheck = await verifyPartyEip191({
        signer: body.auth.signer,
        signature: body.auth.signature,
        issuedAt: body.auth.issuedAt,
        message,
        allowedAddresses: [body.client],
      });

      if (!authCheck.ok) {
        return c.json({ error: authCheck.error }, authCheck.status ?? 401);
      }

      const now = Date.now();
      const normalizedHash = body.metadataHash.toLowerCase();
      await db
        .insert(projects)
        .values({
          id: body.projectId,
          title: body.title,
          category: body.category,
          description: body.description,
          clientAddress: body.client,
          freelancerAddress: body.freelancer,
          arbiterAddress: body.arbiter,
          arbiterFeeBps: body.arbiterFeeBps,
          metadataHash: normalizedHash,
          txHash: body.txHash ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: projects.id,
          set: {
            title: body.title,
            category: body.category,
            description: body.description,
            metadataHash: normalizedHash,
            txHash: body.txHash ?? null,
            updatedAt: now,
          },
        });

      await db.delete(milestones).where(eq(milestones.projectId, body.projectId));
      await db.insert(milestones).values(
        body.milestones.map((m) => ({
          projectId: body.projectId,
          milestoneIndex: m.index,
          title: m.title,
          scope: m.scope,
          amount: m.amount,
          deadline: m.deadline,
        }))
      );

      await db.insert(activities).values({
        projectId: body.projectId,
        event: 'ProjectCreated',
        actor: 'Client',
        detail: `Contract initialized (${body.milestones.length} milestones). Metadata saved with EIP-191 signature.`,
        txHash: body.txHash ?? body.metadataHash,
        createdAt: now,
      });

      return c.json({ ok: true, projectId: body.projectId }, 201);
    }
  );

  router.post(
    '/:id/milestones/:index/deliverable',
    zValidator('json', submitDeliverableSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          { error: 'Deliverable payload validation failed', issues: formatZodIssues(result) },
          400
        );
      }
    }),
    async (c) => {
      const projectId = Number(c.req.param('id'));
      const milestoneIndex = Number(c.req.param('index'));
      if (!Number.isInteger(projectId) || !Number.isInteger(milestoneIndex) || milestoneIndex < 0) {
        return c.json({ error: 'Invalid project or milestone parameter' }, 400);
      }

      const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
      if (!project) {
        return c.json({ error: 'Project not found' }, 404);
      }

      const body = c.req.valid('json');
      const message = buildDeliverableMessage({
        projectId,
        milestoneIndex,
        deliverableHash: body.deliverableHash,
        issuedAt: body.auth.issuedAt,
      });

      const authCheck = await verifyPartyEip191({
        signer: body.auth.signer,
        signature: body.auth.signature,
        issuedAt: body.auth.issuedAt,
        message,
        allowedAddresses: [project.freelancerAddress],
      });

      if (!authCheck.ok) {
        return c.json({ error: authCheck.error }, authCheck.status ?? 403);
      }

      const now = Date.now();
      await db
        .update(milestones)
        .set({
          deliverableUrl: body.deliverableUrl,
          deliverableNotes: body.deliverableNotes,
          deliverableHash: body.deliverableHash,
          submittedAt: now,
        })
        .where(
          and(
            eq(milestones.projectId, projectId),
            eq(milestones.milestoneIndex, milestoneIndex)
          )
        );

      await db.insert(activities).values({
        projectId,
        event: 'MilestoneSubmitted',
        actor: 'Freelancer',
        detail: `Submitted proof of work for Milestone #${milestoneIndex + 1}`,
        txHash: body.txHash ?? body.deliverableHash,
        createdAt: now,
      });

      return c.json({ ok: true });
    }
  );

  router.post(
    '/:id/milestones/:index/dispute',
    zValidator('json', raiseDisputeMetadataSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          { error: 'Dispute payload validation failed', issues: formatZodIssues(result) },
          400
        );
      }
    }),
    async (c) => {
      const projectId = Number(c.req.param('id'));
      const milestoneIndex = Number(c.req.param('index'));
      if (!Number.isInteger(projectId) || !Number.isInteger(milestoneIndex) || milestoneIndex < 0) {
        return c.json({ error: 'Invalid project or milestone parameter' }, 400);
      }

      const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
      if (!project) {
        return c.json({ error: 'Project not found' }, 404);
      }

      const body = c.req.valid('json');
      const message = buildDisputeMessage({
        projectId,
        milestoneIndex,
        reasonHash: body.reasonHash,
        issuedAt: body.auth.issuedAt,
      });

      const authCheck = await verifyPartyEip191({
        signer: body.auth.signer,
        signature: body.auth.signature,
        issuedAt: body.auth.issuedAt,
        message,
        allowedAddresses: [project.clientAddress, project.freelancerAddress],
      });

      if (!authCheck.ok) {
        return c.json({ error: authCheck.error }, authCheck.status ?? 403);
      }

      const actorLabel =
        body.auth.signer.toLowerCase() === project.clientAddress.toLowerCase()
          ? 'Client'
          : 'Freelancer';

      const now = Date.now();
      await db
        .update(milestones)
        .set({
          disputeReason: body.reason,
          disputeRaisedBy: actorLabel,
        })
        .where(
          and(
            eq(milestones.projectId, projectId),
            eq(milestones.milestoneIndex, milestoneIndex)
          )
        );

      await db.insert(activities).values({
        projectId,
        event: 'DisputeRaised',
        actor: actorLabel,
        detail: `Milestone #${milestoneIndex + 1} frozen. Reason: "${body.reason.slice(0, 60)}"`,
        txHash: body.txHash ?? body.reasonHash,
        createdAt: now,
      });

      return c.json({ ok: true });
    }
  );

  router.post(
    '/:id/milestones/:index/resolution',
    zValidator('json', resolveDisputeMetadataSchema, (result, c) => {
      if (!result.success) {
        return c.json(
          { error: 'Resolution payload validation failed', issues: formatZodIssues(result) },
          400
        );
      }
    }),
    async (c) => {
      const projectId = Number(c.req.param('id'));
      const milestoneIndex = Number(c.req.param('index'));
      if (!Number.isInteger(projectId) || !Number.isInteger(milestoneIndex) || milestoneIndex < 0) {
        return c.json({ error: 'Invalid project or milestone parameter' }, 400);
      }

      const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
      if (!project) {
        return c.json({ error: 'Project not found' }, 404);
      }

      const body = c.req.valid('json');
      const message = buildResolutionMessage({
        projectId,
        milestoneIndex,
        clientBps: body.clientBps,
        resolutionHash: body.resolutionHash,
        issuedAt: body.auth.issuedAt,
      });

      const authCheck = await verifyPartyEip191({
        signer: body.auth.signer,
        signature: body.auth.signature,
        issuedAt: body.auth.issuedAt,
        message,
        allowedAddresses: [project.arbiterAddress],
      });

      if (!authCheck.ok) {
        return c.json({ error: authCheck.error }, authCheck.status ?? 403);
      }

      const [ms] = await db
        .select()
        .from(milestones)
        .where(
          and(
            eq(milestones.projectId, projectId),
            eq(milestones.milestoneIndex, milestoneIndex)
          )
        );

      const amount = ms?.amount ?? 0;
      const arbiterFee = Number(((amount * project.arbiterFeeBps) / 10000).toFixed(2));
      const distributable = amount - arbiterFee;
      const clientPct = Math.round(body.clientBps / 100);
      const clientShare = Number(((distributable * body.clientBps) / 10000).toFixed(2));
      const freelancerShare = Number((distributable - clientShare).toFixed(2));
      const summary = `Client ${clientPct}% (${clientShare} mUSDC) • Freelancer ${100 - clientPct}% (${freelancerShare} mUSDC) • Arbiter Fee ${arbiterFee} mUSDC — "${body.note || 'Proportional resolution based on submitted deliverables.'}"`;

      const now = Date.now();
      await db
        .update(milestones)
        .set({ resolutionSummary: summary })
        .where(
          and(
            eq(milestones.projectId, projectId),
            eq(milestones.milestoneIndex, milestoneIndex)
          )
        );

      await db.insert(activities).values({
        projectId,
        event: 'DisputeResolved',
        actor: 'Arbiter',
        detail: `Resolved Milestone #${milestoneIndex + 1}: Client ${clientShare}, Freelancer ${freelancerShare}, Fee ${arbiterFee} mUSDC`,
        txHash: body.txHash ?? body.resolutionHash,
        createdAt: now,
      });

      return c.json({ ok: true, resolutionSummary: summary });
    }
  );

  return router;
}
