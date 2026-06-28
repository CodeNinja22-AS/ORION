import fastify, { FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import cors from '@fastify/cors';
import fjwt from '@fastify/jwt';
import * as bcrypt from 'bcryptjs';
import { EventBus } from '../bus/EventBus';
import { ServiceRegistry } from '../registry/ServiceRegistry';
import { ExecutionEngine } from '../execution/ExecutionEngine';

export class ApiServer {
  private server = fastify({ logger: true });
  private prisma = new PrismaClient();
  private eventBus = EventBus.getInstance();

  constructor() {
    this.setupRoutes();
  }

  private setupRoutes() {
    this.server.register(cors, {
      origin: ['http://localhost:3001'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    });

    this.server.register(fjwt, {
      secret: process.env.JWT_SECRET || 'super-secret-fallback-key'
    });

    this.server.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        await request.jwtVerify();
      } catch (err) {
        reply.send(err);
      }
    });

    this.server.get('/api/v1/health', async (request, reply) => {
      return { status: 'ok', timestamp: new Date() };
    });

    // --- Auth Routes ---
    this.server.post('/api/v1/auth/login', {
      schema: {
        body: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string' },
            password: { type: 'string' }
          }
        }
      }
    }, async (request: any, reply) => {
      const { username, password } = request.body;
      const user = await this.prisma.user.findUnique({ where: { username } });
      if (!user) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }
      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }
      const token = this.server.jwt.sign({ id: user.id, username: user.username });
      return { token };
    });

    // --- Protected Routes ---
    this.server.register(async (protectedRoutes) => {
      protectedRoutes.addHook('onRequest', (this.server as any).authenticate);

      protectedRoutes.get('/api/v1/workspaces', async (request: any, reply) => {
        const { take = 50, skip = 0 } = request.query;
        const workspaces = await this.prisma.workspace.findMany({
          take: Number(take),
          skip: Number(skip)
        });
        return workspaces;
      });

      protectedRoutes.post('/api/v1/workspaces', {
        schema: {
          body: {
            type: 'object',
            required: ['name'],
            properties: {
              name: { type: 'string', minLength: 1 },
              description: { type: 'string' }
            }
          }
        }
      }, async (request: any, reply) => {
        const { name, description } = request.body;
        const newWorkspace = await this.prisma.workspace.create({
          data: {
            name,
            description: description || '',
            status: 'ACTIVE'
          }
        });
        return reply.code(201).send(newWorkspace);
      });

      protectedRoutes.get('/api/v1/assets', async (request: any, reply) => {
        const { take = 50, skip = 0, workspaceId } = request.query;
        const where = workspaceId ? { workspaceId } : {};
        const assets = await this.prisma.asset.findMany({
          where,
          take: Number(take),
          skip: Number(skip)
        });
        return assets;
      });

      protectedRoutes.get('/api/v1/providers', async (request, reply) => {
        const registry = ServiceRegistry.getInstance();
        const providers = registry.getAllPlugins().map((p: any) => ({
          id: p.id,
          name: p.name,
          type: p.type,
          version: p.version
        }));
        return providers;
      });

      protectedRoutes.post('/api/v1/execute', {
        schema: {
          body: {
            type: 'object',
            required: ['providerId', 'workspaceId', 'config'],
            properties: {
              providerId: { type: 'string' },
              workspaceId: { type: 'string' },
              config: { type: 'object' }
            }
          }
        }
      }, async (request: any, reply) => {
        const { providerId, workspaceId, config } = request.body;
        
        // Push job to execution engine
        const engine = ServiceRegistry.getInstance().get('ExecutionEngine') as ExecutionEngine;
        if (engine) {
          await engine.queueJob({
            id: `job-${Date.now()}`,
            providerId,
            context: { workspaceId, config },
            status: 'PENDING'
          });
          return { status: 'Job queued' };
        } else {
          return reply.code(500).send({ error: 'Execution engine not available' });
        }
      });
      
      // Server-Sent Events (SSE) for real-time updates
      protectedRoutes.get('/api/v1/stream', async (request, reply) => {
        reply.raw.setHeader('Content-Type', 'text/event-stream');
        reply.raw.setHeader('Cache-Control', 'no-cache');
        reply.raw.setHeader('Connection', 'keep-alive');
        reply.raw.flushHeaders();

        const listener = (event: any) => {
          reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
        };

        this.eventBus.subscribe('FINDING_REPORTED', listener);
        this.eventBus.subscribe('ASSET_DISCOVERED', listener);
        this.eventBus.subscribe('MITRE_MAPPING_COMPLETE', listener);
        this.eventBus.subscribe('SYSTEM_READY', listener);

        request.raw.on('close', () => {
          this.eventBus.unsubscribe('FINDING_REPORTED', listener);
          this.eventBus.unsubscribe('ASSET_DISCOVERED', listener);
          this.eventBus.unsubscribe('MITRE_MAPPING_COMPLETE', listener);
          this.eventBus.unsubscribe('SYSTEM_READY', listener);
        });
      });
    });
  }

  public async start(port: number = 3000) {
    try {
      await this.prisma.$connect();
      await this.server.listen({ port, host: '0.0.0.0' });
      this.server.log.info(`API server listening on port ${port}`);
    } catch (err) {
      this.server.log.error(err);
      process.exit(1);
    }
  }

  public async stop() {
    await this.server.close();
    await this.prisma.$disconnect();
  }
}
