import { redactContacts } from '@hyrkode/shared';

export async function readResume(file: File) {
  if (file.size > 3 * 1024 * 1024) throw new Error('Choose a file under 3 MB.');
  let text = '';
  if (/\.txt$/i.test(file.name)) {
    text = await file.text();
  } else if (/\.pdf$/i.test(file.name)) {
    const pdf = await import('pdfjs-dist');
    pdf.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
    const task = pdf.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false, stopAtErrors: true });
    try {
      const doc = await task.promise;
      for (let n = 1; n <= Math.min(6, doc.numPages) && text.length < 6000; n++) {
        const page = await doc.getPage(n);
        const content = await page.getTextContent();
        text += content.items.map(i => 'str' in i ? i.str + (i.hasEOL ? '\n' : ' ') : '').join('') + '\n';
      }
    } catch {
      throw new Error('Unable to read this PDF. Paste your résumé text instead.');
    } finally {
      await task.destroy();
    }
  } else throw new Error('Choose a TXT or PDF file.');
  if (!text.trim()) throw new Error('No readable text found. Paste your skills or project details.');
  return redactContacts(text.trim()).slice(0, 6000);
}
