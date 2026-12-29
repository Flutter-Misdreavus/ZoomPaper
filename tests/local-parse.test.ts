import { afterEach, beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ getDocument: vi.fn(), build: vi.fn() }));
vi.mock('pdfjs-dist', () => ({ GlobalWorkerOptions: {}, getDocument: mocks.getDocument }));
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({ default: 'test-worker' }));
vi.mock('@tauri-apps/api/core', () => ({ convertFileSrc: (p: string) => p }));
vi.mock('@/lib/pdfTextLayout', () => ({ buildDocument: mocks.build }));
import { extractPdfText, MAX_LOCAL_PAGES } from '@/lib/localParse';
beforeEach(() => { vi.resetAllMocks(); vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) }))); });
afterEach(() => vi.unstubAllGlobals());
function document(pages: number) {
  const page = { getViewport: () => ({ width: 600, height: 800 }), getTextContent: async () => ({ items: [] }), cleanup: vi.fn() };
  const doc = { numPages: pages, getPage: vi.fn(async () => page) };
  const task = { promise: Promise.resolve(doc), destroy: vi.fn(async () => {}) };
  mocks.getDocument.mockReturnValue(task);
  return { doc, task, page };
}
it('rejects over 400 pages with a clear message before reading or saving truncated text', async () => {
  const {doc,task} = document(MAX_LOCAL_PAGES + 1);
  await expect(extractPdfText('/large.pdf')).rejects.toThrow('401 页');
  expect(doc.getPage).not.toHaveBeenCalled(); expect(mocks.build).not.toHaveBeenCalled(); expect(task.destroy).toHaveBeenCalledOnce();
});
it('extracts exactly 400 pages without truncation', async () => {
  const {doc,task} = document(MAX_LOCAL_PAGES); const progress=vi.fn();
  mocks.build.mockReturnValue({markdown:'complete'});
  await expect(extractPdfText('/limit.pdf',{onPage:progress})).resolves.toEqual({markdown:'complete'});
  expect(doc.getPage).toHaveBeenCalledTimes(400); expect(progress).toHaveBeenLastCalledWith(400,400); expect(task.destroy).toHaveBeenCalledOnce();
});
it('cancellation stops before the next page and never builds partial text', async () => {
  const {doc,task}=document(5);
  await expect(extractPdfText('/cancel.pdf',{onPage:()=>{throw new Error('解析已取消');}})).rejects.toThrow('解析已取消');
  expect(doc.getPage).toHaveBeenCalledTimes(1); expect(mocks.build).not.toHaveBeenCalled(); expect(task.destroy).toHaveBeenCalledOnce();
});
it('cleans up the loading task even when PDF loading fails', async () => {
  const task={promise:Promise.reject(new Error('invalid PDF')),destroy:vi.fn(async()=>{})}; mocks.getDocument.mockReturnValue(task);
  await expect(extractPdfText('/bad.pdf')).rejects.toThrow('invalid PDF'); expect(task.destroy).toHaveBeenCalledOnce();
});
