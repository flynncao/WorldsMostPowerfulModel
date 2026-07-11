import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const arrowConfigPath = path.resolve(__dirname, 'src/config/arrow-paths.json');
const modelLayoutPath = path.resolve(__dirname, 'src/config/model-layout.json');

type Point = {
  x: number;
  y: number;
};

type ArrowCurve = {
  id: string;
  start: Point;
  control1: Point;
  control2: Point;
  end: Point;
};

type ModelLayout = {
  x: number;
  y: number;
  width: number;
};

type ModelLayoutMap = Record<string, ModelLayout>;

function isPoint(value: unknown): value is Point {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.x === 'number' && typeof candidate.y === 'number';
}

function isArrowCurve(value: unknown): value is ArrowCurve {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    isPoint(candidate.start) &&
    isPoint(candidate.control1) &&
    isPoint(candidate.control2) &&
    isPoint(candidate.end)
  );
}

function isModelLayout(value: unknown): value is ModelLayout {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.x === 'number' &&
    typeof candidate.y === 'number' &&
    typeof candidate.width === 'number'
  );
}

function isModelLayoutMap(value: unknown): value is ModelLayoutMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return ['chatgpt', 'grok', 'deepseek', 'gemini', 'claude'].every((model) =>
    isModelLayout(candidate[model]),
  );
}

function arrowEditorSavePlugin(): Plugin {
  return {
    name: 'arrow-editor-save',
    configureServer(server) {
      server.middlewares.use(editorSaveHandler);
    },
  };
}

async function editorSaveHandler(
  req: NodeJS.ReadableStream & { method?: string; url?: string },
  res: {
    statusCode: number;
    setHeader(name: string, value: string): void;
    end(body: string): void;
  },
  next: () => void,
): Promise<void> {
  if (req.url !== '/__editor/save-layout-config' && req.url !== '/__editor/save-arrow-config') {
    next();
    return;
  }

  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
    return;
  }

  try {
    const body = await readRequestBody(req);
    const payload = JSON.parse(body) as { curves?: unknown; modelLayout?: unknown };
    if (!Array.isArray(payload.curves) || !payload.curves.every(isArrowCurve)) {
      throw new Error('Invalid arrow curve payload.');
    }

    if (req.url === '/__editor/save-layout-config' && !isModelLayoutMap(payload.modelLayout)) {
      throw new Error('Invalid model layout payload.');
    }

    await writeFile(`${arrowConfigPath}`, `${JSON.stringify(payload.curves, null, 2)}\n`, 'utf8');
    if (req.url === '/__editor/save-layout-config') {
      await writeFile(
        `${modelLayoutPath}`,
        `${JSON.stringify(payload.modelLayout, null, 2)}\n`,
        'utf8',
      );
    }
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true }));
  } catch (error) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to save arrow config.',
      }),
    );
  }
}

async function readRequestBody(stream: NodeJS.ReadableStream): Promise<string> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of stream) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default defineConfig({
  plugins: [arrowEditorSavePlugin()],
});
