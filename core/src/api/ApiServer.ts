import fastify from 'fastify';
import { PrismaClient } from '@prisma/client';
import cors from '@fastify/cors';

export class ApiServer {
  private server = fastify({ logger: true });
  private prisma = new PrismaClient();

  constructor() {
    this.setupRoutes();
  }

  private setupRoutes() {
    this.server.register(cors, {
      origin: '*', // Allow all for local dev
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    });

    this.server.get('/api/v1/health', async (request, reply) => {
      return { status: 'ok', timestamp: new Date() };
    });

    this.server.get('/api/v1/workspaces', async (request, reply) => {
      const workspaces = await this.prisma.workspace.findMany();
      return workspaces;
    });

    this.server.post('/api/v1/workspaces', async (request: any, reply) => {
      const { name, description } = request.body;
      const newWorkspace = await this.prisma.workspace.create({
        data: {
          name: name || 'Unnamed Target',
          description: description || '',
          status: 'ACTIVE'
        }
      });
      return reply.code(201).send(newWorkspace);
    });

    this.server.get('/api/v1/assets', async (request, reply) => {
      const assets = await this.prisma.asset.findMany();
      return assets;
    });

    this.server.get('/api/v1/providers', async (request, reply) => {
      // Stub: in reality, fetch from ServiceRegistry
      return [{ id: 'nmap-discovery', status: 'ACTIVE' }];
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
