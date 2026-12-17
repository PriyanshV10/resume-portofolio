import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildPortfolioHtml } from './buildPortfolioHtml.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sampleProfile = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../mock/sample.json'), 'utf8')
);

test('builds complete self-contained HTML for sample profile', () => {
  const html = buildPortfolioHtml(sampleProfile);

  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<style>[\s\S]*<\/style>/);
  assert.match(html, /<script>[\s\S]*<\/script>/);
  // No external script dependencies
  assert.doesNotMatch(html, /<script[^>]+src=/i);

  for (const id of ['about', 'experience', 'projects', 'skills', 'education', 'credentials', 'contact']) {
    assert.ok(html.includes(`id="${id}"`), `Expected section #${id} to be rendered`);
  }
  assert.ok(html.includes('Alex Sharma'));
  assert.ok(html.includes('Analytics Dashboard'));
});

test('omits empty sections and nav links when data is missing', () => {
  const sparse = {
    name: 'Minimal User',
    headline: 'Developer',
    about: null,
    email: null,
    phone: null,
    location: null,
    links: { linkedin: null, github: null, website: null, other: [] },
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
  };

  const html = buildPortfolioHtml(sparse);

  assert.ok(html.includes('Minimal User'));
  for (const id of ['about', 'experience', 'projects', 'skills', 'education', 'credentials', 'contact']) {
    assert.ok(!html.includes(`id="${id}"`), `Expected empty section #${id} to be omitted`);
    assert.ok(!html.includes(`href="#${id}"`), `Expected nav link #${id} to be omitted`);
  }
});

test('escapes user strings and blocks unsafe URLs', () => {
  const hostile = {
    name: '<script>alert("xss")</script>',
    headline: 'Dev & "Tester"',
    about: 'Loves <b>HTML</b> </script><script>evil()</script>',
    email: 'test@example.com',
    phone: null,
    location: null,
    links: {
      linkedin: 'javascript:alert(1)',
      github: 'https://github.com/safe-user',
      website: 'data:text/html,<script>alert(1)</script>',
      other: [],
    },
    education: [],
    experience: [
      {
        company: 'Acme <Corp>',
        role: 'Engineer',
        startDate: '2024',
        endDate: 'Present',
        location: null,
        bullets: ['Built <img src=x onerror=alert(1)> parser'],
      },
    ],
    skills: [],
    projects: [
      {
        name: 'Proj',
        description: 'Desc',
        techStack: ['<svg onload=alert(1)>'],
        link: 'javascript:alert(2)',
      },
    ],
    certifications: [],
    achievements: ['Won "1st" & <best>'],
  };

  const html = buildPortfolioHtml(hostile);

  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /<script>evil/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.doesNotMatch(html, /<svg onload=/);
  assert.doesNotMatch(html, /href="javascript:/i);
  assert.doesNotMatch(html, /href="data:/i);
  assert.ok(html.includes('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'));
  assert.ok(html.includes('href="https://github.com/safe-user"'));
});
