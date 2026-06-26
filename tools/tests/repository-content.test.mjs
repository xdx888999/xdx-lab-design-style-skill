import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
const stylesDir = join(repoRoot, 'references', 'styles');
const mastersDir = join(repoRoot, 'references', 'masters');
const expectedStyleCount = 50;
const expectedMasterCount = 20;

test('轻量 Skill 仓库不包含展示站点和案例资产', async () => {
  const rootEntries = await readdir(repoRoot);

  assert.equal(rootEntries.includes('docs'), false, '轻量仓库不应包含 docs 展示站点');
  assert.equal(rootEntries.includes('example'), false, '轻量仓库不应包含 example 案例目录');
  assert.equal(rootEntries.includes('examples'), false, '轻量仓库不应包含 examples 案例目录');
});

test('轻量 Skill 仓库保留核心执行文件', async () => {
  const rootEntries = await readdir(repoRoot);

  assert.equal(rootEntries.includes('SKILL.md'), true);
  assert.equal(rootEntries.includes('README.md'), true);
  assert.equal(rootEntries.includes('LICENSE'), true);
  assert.equal(rootEntries.includes('references'), true);
  assert.equal(rootEntries.includes('tools'), true);
  assert.equal(rootEntries.includes('.skillignore'), true);
});

test('50 个精选风格和 20 位大师方法论都存在', async () => {
  const styleFiles = (await readdir(stylesDir))
    .filter(file => file.endsWith('-DESIGN.md'))
    .sort();
  const masterFiles = (await readdir(mastersDir))
    .filter(file => file.endsWith('-DESIGN.md'))
    .sort();

  assert.equal(styleFiles.length, expectedStyleCount);
  assert.equal(masterFiles.length, expectedMasterCount);
});

test('全量 DESIGN lint 保持 0 warning', () => {
  const result = spawnSync(process.execPath, ['tools/lint.mjs'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /Errors: 0 \| Warnings: 0/);
});

test('缺少用户素材时默认使用开放授权图库或等价视觉替代', async () => {
  const skill = await readFile(join(repoRoot, 'SKILL.md'), 'utf8');
  const readme = await readFile(join(repoRoot, 'README.md'), 'utf8');

  assert.match(skill, /资产交付合同/);
  assert.match(skill, /如果项目需要配图但用户没有提供素材/);
  assert.match(skill, /免版权 \/ 开放授权 \/ 可商用免费图库图片/);
  assert.match(skill, /不得宣称完成/);
  assert.match(readme, /默认要求 Agent 使用免版权 \/ 开放授权 \/ 可商用免费图库图片/);
});
