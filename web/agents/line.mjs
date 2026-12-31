import {inspect} from './inspector.mjs'
import {librarian} from './librarian.mjs'
import {dispatch} from './dispatcher.mjs'

export function reconsider(observation, context) {
  const guidance = librarian(observation,context)
  const decision = dispatch(observation,guidance)
  const trace = [observation,guidance,decision].map(stage=>stage.trace)
  return {observation,guidance,decision,trace}
}

export async function assess(input, context) {
  const observation = await inspect(input)
  return reconsider(observation,context)
}
