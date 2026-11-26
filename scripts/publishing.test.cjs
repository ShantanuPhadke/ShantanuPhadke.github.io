const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');

test('Markdown publishing: drafts, ordering, article pages, and assets', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'writing-check-'));
  try {
    for (const name of ['index.html', 'eleventy.config.cjs', '_includes', '_data', 'assets', 'posts', 'writing', 'CNAME', 'profile-photo.jpeg', 'Shantanu_Phadke_Resume_2026.pdf']) {
      fs.cpSync(path.join(root, name), path.join(temp, name), { recursive: true });
    }
    // Only fixture posts belong in this test, regardless of future authored content.
    for (const name of fs.readdirSync(path.join(temp, 'posts'))) {
      if (name.endsWith('.md')) fs.unlinkSync(path.join(temp, 'posts', name));
    }
    const build = () => execFileSync(process.execPath, [path.join(root, 'node_modules/@11ty/eleventy/cmd.cjs')], { cwd: temp, stdio: 'pipe' });
    build();
    assert.match(fs.readFileSync(path.join(temp, '_site/writing/index.html'), 'utf8'), /First essays coming soon/);
    for (let i = 1; i <= 4; i++) {
      fs.writeFileSync(path.join(temp, `posts/check-${i}.md`), `---\ntitle: "Fixture ${i} & meaning"\ndate: 2026-09-0${i}\ndescription: "A useful summary"\ntopic: "AgentVM"\ndraft: false\n---\n## Finding\n\nSome **evidence** and [a link](/writing/).\n\n\`\`\`js\nconst literal = "{{ untouched }}";\n\`\`\`\n\n![Profile](/profile-photo.jpeg)\n`);
    }
    fs.writeFileSync(path.join(temp, 'posts/secret-draft.md'), '---\ntitle: Secret draft\ndate: 2026-09-20\ndraft: true\n---\nHidden draft body.');
    fs.writeFileSync(path.join(temp, 'posts/default-draft.md'), '---\ntitle: Default draft\n---\nHidden by default.');
    build();
    const output = path.join(temp, '_site');
    const homepage = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
    const archive = fs.readFileSync(path.join(output, 'writing/index.html'), 'utf8');
    const article = fs.readFileSync(path.join(output, 'writing/check-4/index.html'), 'utf8');
    assert.match(homepage, /Fixture 4 &amp; meaning/);
    assert.doesNotMatch(homepage, /Fixture 1 &amp; meaning/);
    assert.match(archive, /Fixture 1 &amp; meaning/);
    assert.ok(archive.indexOf('Fixture 4') < archive.indexOf('Fixture 3'));
    for (const text of [homepage, archive]) assert.doesNotMatch(text, /Secret draft|Default draft|Hidden draft body/);
    assert.ok(!fs.existsSync(path.join(output, 'writing/secret-draft')));
    assert.ok(!fs.existsSync(path.join(output, 'writing/default-draft')));
    assert.match(article, /<h2>Finding<\/h2>/);
    assert.match(article, /<strong>evidence<\/strong>/);
    assert.match(article, /\{\{ untouched \}\}/);
    assert.match(article, /<title>Fixture 4 &amp; meaning — Shantanu Phadke<\/title>/);
    assert.match(article, /https:\/\/www.shantanuphadke.com\/writing\/check-4\//);
    assert.match(article, /datetime="2026-09-04"/);
    assert.match(article, /og:type" content="article"/);
    for (const asset of ['CNAME', 'profile-photo.jpeg', 'Shantanu_Phadke_Resume_2026.pdf', 'assets/css/site.css']) {
      assert.ok(fs.existsSync(path.join(output, asset)), `${asset} is copied`);
    }
    assert.ok(!fs.existsSync(path.join(output, 'README')));
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
