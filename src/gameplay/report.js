export function createReport(questions) {
  const answers = new Map()
  const byId = new Map(questions.map((q) => [q.id, q]))
  if (byId.size !== questions.length) throw new Error('Duplicate question')
  for (const q of questions) {
    const ids = new Set(q.choices.map((c) => c.id))
    if (ids.size !== q.choices.length || !ids.has(q.correct)) throw new Error('Invalid choices for ' + q.id)
  }
  return {
    select(id, choice) {
      const q = byId.get(id)
      if (!q?.choices.some((c) => c.id === choice)) return false
      answers.set(id, choice)
      return true
    },
    selected(q) {
      return q.choices.find((c) => c.id === answers.get(q.id))
    },
    snapshot() {
      return Object.fromEntries(answers)
    },
    verdict() {
      return evaluate(questions, Object.fromEntries(answers))
    },
  }
}

export function evaluate(questions, answers) {
  const index = questions.findIndex((q) => answers[q.id] !== q.correct)
  if (index < 0) return null
  const { id, feedback } = questions[index]
  return { index, id, feedback }
}
