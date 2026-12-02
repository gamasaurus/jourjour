import fs from 'node:fs';
import path from 'node:path';
import Script from 'next/script';

// Markup surat (peta, HUD, reader, template tiap bab) disimpan apa adanya di markup.html.
const markup = fs.readFileSync(path.join(process.cwd(), 'app', 'markup.html'), 'utf8');

export const dynamic = 'force-static';

export default function Page() {
  return (
    <>
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/mercusuar.js" strategy="afterInteractive" />
    </>
  );
}
