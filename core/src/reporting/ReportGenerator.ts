import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/Logger';
import * as fs from 'fs/promises';
import * as path from 'path';

export class ReportGenerator {
  private prisma: PrismaClient;
  private hfToken: string | undefined;
  private model = 'meta-llama/Meta-Llama-3-8B-Instruct';

  constructor() {
    this.prisma = new PrismaClient();
    this.hfToken = process.env.HF_TOKEN;
  }

  public async generateWorkspaceReport(workspaceId: string, format: 'JSON' | 'HTML' = 'JSON'): Promise<string> {
    logger.info(`[ReportGenerator] Generating ${format} report for workspace ${workspaceId}`);
    
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        assets: true,
        findings: true
      }
    });

    if (!workspace) {
      throw new Error(`Workspace ${workspaceId} not found.`);
    }

    if (format === 'JSON') {
      return this.generateJson(workspace);
    } else {
      return this.generateHtml(workspace);
    }
  }

  private async generateJson(workspace: any): Promise<string> {
    const reportData = {
      workspaceName: workspace.name,
      generatedAt: new Date().toISOString(),
      summary: {
        totalAssets: workspace.assets.length,
        totalFindings: workspace.findings.length
      },
      assets: workspace.assets,
      findings: workspace.findings
    };

    const filePath = path.join(process.cwd(), `report_${workspace.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(reportData, null, 2));
    logger.info(`[ReportGenerator] Report saved to ${filePath}`);
    return filePath;
  }

  private async generateHtml(workspace: any): Promise<string> {
    const html = `
      <html>
        <head><title>O.R.I.O.N. Report - ${workspace.name}</title></head>
        <body>
          <h1>Workspace: ${workspace.name}</h1>
          <h2>Total Assets: ${workspace.assets.length}</h2>
          <h2>Total Findings: ${workspace.findings.length}</h2>
        </body>
      </html>
    `;
    const filePath = path.join(process.cwd(), `report_${workspace.id}.html`);
    await fs.writeFile(filePath, html);
    logger.info(`[ReportGenerator] Report saved to ${filePath}`);
    return filePath;
  }

  public async generateExecutiveSummary(workspaceId: string): Promise<string> {
    logger.info(`[ReportGenerator] Generating AI Executive Summary for workspace ${workspaceId}`);
    if (!this.hfToken) {
      throw new Error('HF_TOKEN is not set. Cannot generate AI report.');
    }

    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { findings: true }
    });

    if (!workspace) throw new Error(`Workspace ${workspaceId} not found.`);

    const findingSummaries = workspace.findings.map(f => `- ${f.title} (${f.severity})`).join('\n');
    const prompt = `
You are a top-tier CISO. Write a brief Executive Summary report (in markdown) based on the following security findings. Highlight the critical risks and provide high-level remediation advice. Do not output anything other than the markdown report.

Findings:
${findingSummaries || 'No findings reported.'}
`;

    try {
        const response = await fetch(`https://api-inference.huggingface.co/models/${this.model}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.hfToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: prompt,
                parameters: { max_new_tokens: 500, return_full_text: false }
            })
        });

        if (!response.ok) throw new Error(`HF API Error: ${response.statusText}`);

        const data = await response.json();
        const reportMd = data[0]?.generated_text || 'Error generating report.';

        const filePath = path.join(process.cwd(), `exec_summary_${workspace.id}.md`);
        await fs.writeFile(filePath, reportMd.trim());
        logger.info(`[ReportGenerator] Executive Summary saved to ${filePath}`);
        return filePath;
    } catch (err: any) {
        logger.error(`[ReportGenerator] Error: ${err.message}`);
        throw err;
    }
  }

  public async generateTacticalReport(workspaceId: string): Promise<string> {
    logger.info(`[ReportGenerator] Generating AI Tactical Report for workspace ${workspaceId}`);
    if (!this.hfToken) {
      throw new Error('HF_TOKEN is not set. Cannot generate AI report.');
    }

    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { findings: true }
    });

    if (!workspace) throw new Error(`Workspace ${workspaceId} not found.`);

    const findingSummaries = workspace.findings.map(f => `- ${f.title} (${f.severity})\n  Desc: ${f.description}`).join('\n');
    const prompt = `
You are an elite Red Team Operator. Write a low-level Tactical Exploit Report (in markdown) based on the following security findings. Provide step-by-step exploit paths, payload suggestions, and required tools for each vulnerability to validate them. Do not output anything other than the markdown report.

Findings:
${findingSummaries || 'No findings reported.'}
`;

    try {
        const response = await fetch(`https://api-inference.huggingface.co/models/${this.model}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.hfToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: prompt,
                parameters: { max_new_tokens: 1000, return_full_text: false }
            })
        });

        if (!response.ok) throw new Error(`HF API Error: ${response.statusText}`);

        const data = await response.json();
        const reportMd = data[0]?.generated_text || 'Error generating report.';

        const filePath = path.join(process.cwd(), `tactical_report_${workspace.id}.md`);
        await fs.writeFile(filePath, reportMd.trim());
        logger.info(`[ReportGenerator] Tactical Report saved to ${filePath}`);
        return filePath;
    } catch (err: any) {
        logger.error(`[ReportGenerator] Error: ${err.message}`);
        throw err;
    }
  }
}
