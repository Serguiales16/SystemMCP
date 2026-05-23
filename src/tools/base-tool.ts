export interface BaseTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
  run(args: any): Promise<{ content: { type: string; text: string }[]; isError?: boolean }>;
}
