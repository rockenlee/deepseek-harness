import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import SkillRegistry from '@deepseek-ai/dsh-skill'
import * as SkillFileSystem from '@deepseek-ai/dsh-skill-filesystem'

const PRESET_SKILLS = join(fileURLToPath(new URL('../config/agent-presets/travel/skills', import.meta.url)))

/** Write one bundle the local provider will discover under `root`. */
async function writeSkill(root: string, name: string, description: string): Promise<void> {
  const directory = join(root, name)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'SKILL.md'), [
    '---',
    `name: ${name}`,
    `description: ${description}`,
    '---',
    '',
    'Body.',
    '',
  ].join('\n'))
}

describe('travel agent preset skills', () => {
  it('lists the shipped travel skill bundles from the preset directory', async () => {
    const ctx = new Context()
    await ctx.plugin(SkillRegistry)
    await ctx.plugin(SkillFileSystem, {
      includeDefaultRoots: false,
      customSkillDirs: [PRESET_SKILLS],
      watch: false,
    })
    try {
      expect((await ctx.skills.list()).map(skill => skill.name).sort()).toEqual([
        'adding-travel-skills',
        'booking-confirmation',
        'itinerary-planning',
        'visa-and-entry',
      ])
    } finally {
      await ctx.fiber.dispose()
    }
  })

  it('lets a traveler drop-in hide a shipped skill of the same name', async () => {
    const dropIn = await mkdtemp(join(tmpdir(), 'dsh-travel-skills-'))
    await writeSkill(dropIn, 'itinerary-planning', 'Traveler itinerary procedure')
    await writeSkill(dropIn, 'airline-status', 'Airline status matching')
    const ctx = new Context()
    await ctx.plugin(SkillRegistry)
    await ctx.plugin(SkillFileSystem, {
      includeDefaultRoots: false,
      customSkillDirs: [dropIn, PRESET_SKILLS],
      watch: false,
    })
    try {
      const skills = await ctx.skills.list()
      expect(skills.map(skill => skill.name).sort()).toEqual([
        'adding-travel-skills',
        'airline-status',
        'booking-confirmation',
        'itinerary-planning',
        'visa-and-entry',
      ])
      expect(skills.find(skill => skill.name === 'itinerary-planning')?.description)
        .toBe('Traveler itinerary procedure')
    } finally {
      await ctx.fiber.dispose()
    }
  })
})
