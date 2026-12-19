import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  createBinLocationWithToken,
  createSuggestion,
  deleteBinLocationWithToken,
  deleteSuggestionWithToken,
  fetchAllWasteItems,
  fetchBins,
  fetchCategories,
  fetchSuggestions,
  getHealthStatus,
  searchWasteItems,
  seedCatalogIfNeeded,
} from './server/firestoreService.ts';
import { askWasteAssistant } from './server/geminiService.ts';
import type { AssistantChatMessage, WasteCategoryId } from './src/types/waste.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const status = await getHealthStatus();
      res.json(status);
    } catch (error) {
      console.error('Health check failed:', error);
      res.status(503).json({
        ok: false,
        firestoreConnected: false,
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
        error:
          error instanceof Error
            ? error.message
            : 'Database health check failed.',
      });
    }
  });

  app.get('/api/categories', async (_req: Request, res: Response) => {
    try {
      const categories = await fetchCategories();
      res.json({ categories });
    } catch (error) {
      console.error('GET /api/categories failed:', error);
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to load waste categories.',
      });
    }
  });

  app.get('/api/waste-items', async (req: Request, res: Response) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const category =
        typeof req.query.category === 'string' ? req.query.category : 'all';
      const verification =
        typeof req.query.verification === 'string'
          ? req.query.verification
          : '';

      const result = await searchWasteItems({ q, category, verification });
      res.json(result);
    } catch (error) {
      console.error('GET /api/waste-items failed:', error);
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to search waste items.',
      });
    }
  });

  app.get('/api/bins', async (req: Request, res: Response) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const category =
        typeof req.query.category === 'string' ? req.query.category : 'all';

      const result = await fetchBins({ q, category });
      res.json(result);
    } catch (error) {
      console.error('GET /api/bins failed:', error);
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to load bin locations.',
      });
    }
  });

  app.post('/api/bins', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization ?? '';
      const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';

      if (!token) {
        res.status(401).json({
          error:
            'Sign in with the campus admin Google account to add bin locations.',
        });
        return;
      }

      const body = req.body as Record<string, unknown> | undefined;
      if (
        !body ||
        typeof body.bin_name !== 'string' ||
        typeof body.bin_type !== 'string' ||
        typeof body.building_name !== 'string' ||
        typeof body.floor !== 'string' ||
        typeof body.exact_location !== 'string'
      ) {
        res.status(400).json({
          error:
            'bin_name, bin_type, building_name, floor, and exact_location are required.',
        });
        return;
      }

      const created = await createBinLocationWithToken(
        {
          bin_name: body.bin_name,
          bin_type: body.bin_type,
          building_name: body.building_name,
          floor: body.floor,
          exact_location: body.exact_location,
          description:
            typeof body.description === 'string' ? body.description : '',
          accepted_categories: Array.isArray(body.accepted_categories)
            ? (body.accepted_categories as WasteCategoryId[])
            : [],
        },
        token
      );

      res.status(201).json({ bin: created });
    } catch (error) {
      console.error('POST /api/bins failed:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to add bin location.';
      const statusCode = message.includes('authorized campus admin') ? 403 : 400;
      res.status(statusCode).json({ error: message });
    }
  });

  app.delete('/api/bins/:id', async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const authHeader = req.headers.authorization ?? '';
      const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';

      if (!token) {
        res.status(401).json({
          error:
            'Sign in with the campus admin Google account to remove bin locations.',
        });
        return;
      }

      await deleteBinLocationWithToken(id, token);
      res.json({ deleted: true, id });
    } catch (error) {
      console.error('DELETE /api/bins/:id failed:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to delete bin location.';
      const statusCode = message.includes('authorized campus admin') ? 403 : 400;
      res.status(statusCode).json({ error: message });
    }
  });

  app.get('/api/suggestions', async (_req: Request, res: Response) => {
    try {
      const suggestions = await fetchSuggestions();
      res.json({ suggestions });
    } catch (error) {
      console.error('GET /api/suggestions failed:', error);
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to load saved suggestions.',
      });
    }
  });

  app.post('/api/suggestions', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body.itemName !== 'string') {
        res.status(400).json({
          error: 'Item name is required and must be plain text.',
        });
        return;
      }
      if (body.notes !== undefined && typeof body.notes !== 'string') {
        res.status(400).json({
          error: 'Optional notes must be plain text.',
        });
        return;
      }

      const trimmedName = body.itemName.trim();
      const trimmedNotes = (body.notes ?? '').trim();

      if (trimmedName.length < 2 || trimmedName.length > 120) {
        res.status(400).json({
          error: 'Item name must be between 2 and 120 characters.',
        });
        return;
      }
      if (trimmedNotes.length > 600) {
        res.status(400).json({
          error: 'Notes must be 600 characters or fewer.',
        });
        return;
      }

      const created = await createSuggestion({
        itemName: trimmedName,
        notes: trimmedNotes,
        clientToken:
          typeof body.clientToken === 'string' ? body.clientToken : undefined,
      });

      res.status(201).json({ suggestion: created });
    } catch (error) {
      console.error('POST /api/suggestions failed:', error);
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to save suggestion.',
      });
    }
  });

  app.delete('/api/suggestions/:id', async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const authHeader = req.headers.authorization ?? '';
      const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';

      if (!token) {
        res.status(401).json({
          error:
            'Sign in with the authorized reviewer Google account to remove saved suggestions.',
        });
        return;
      }

      await deleteSuggestionWithToken(id, token);
      res.json({ deleted: true, id });
    } catch (error) {
      console.error('DELETE /api/suggestions/:id failed:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to delete suggestion.';
      const statusCode = message.includes('authorized reviewer') ? 403 : 400;
      res.status(statusCode).json({ error: message });
    }
  });

  app.post('/api/assistant', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body.question !== 'string') {
        res.status(400).json({
          error: 'Please enter a question about how to dispose of an item.',
        });
        return;
      }

      const question = body.question.trim();
      if (question.length < 2 || question.length > 500) {
        res.status(400).json({
          error: 'Question must be between 2 and 500 characters.',
        });
        return;
      }

      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const history: AssistantChatMessage[] = rawHistory
        .filter(
          (entry): entry is AssistantChatMessage =>
            Boolean(entry) &&
            typeof entry === 'object' &&
            (entry.role === 'user' || entry.role === 'assistant') &&
            typeof entry.content === 'string'
        )
        .slice(-6)
        .map((entry) => ({
          role: entry.role,
          content: entry.content.slice(0, 500),
        }));

      const [items, binResult] = await Promise.all([
        fetchAllWasteItems(),
        fetchBins(),
      ]);

      const assistantReply = await askWasteAssistant({
        question,
        history,
        items,
        bins: binResult.bins,
      });

      res.json(assistantReply);
    } catch (error) {
      console.error('POST /api/assistant failed:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'AI Assistant could not answer right now.';
      const status =
        message.includes('not configured') ||
        message.includes('GEMINI_API_KEY') ||
        message.includes('high demand') ||
        message.includes('503')
          ? 503
          : 500;
      res.status(status).json({ error: message });
    }
  });

  app.use('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      console.error('Unhandled server error:', err);
      res.status(500).json({ error: 'Internal server error.' });
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  seedCatalogIfNeeded().catch((err) => {
    console.error('Initial catalog seeding error:', err);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EcoCampus server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
