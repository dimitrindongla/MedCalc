import { expect, it } from 'vitest'
import { calculatorPath, searchCalculators, tools } from './tools'
it('registers six distinct routes', () => {
  expect(new Set(tools.map((tool) => calculatorPath(tool.id))).size).toBe(6)
  expect(searchCalculators('   ')).toHaveLength(6)
  expect(searchCalculators('zzz')).toHaveLength(0)
})
it.each([
  [' BMI ', 'imc'],
  ['MOSTELLER', 'surface-corporelle'],
  ['GLYCEMIE', 'glycemie'],
  ['FaHrenheit', 'temperature'],
  ['longueur', 'unites'],
  ['pression   ARTERIELLE', 'pression-moyenne'],
  ['mean arterial pressure', 'pression-moyenne'],
])('matches %s', (query, id) => {
  expect(searchCalculators(query).map((tool) => tool.id)).toEqual([id])
})
