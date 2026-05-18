import { useState, Dispatch, SetStateAction } from 'react'

export const useSemiControlledState = <T>(
  initialState: T,
  controlledValue: T | undefined,
  controlledSetter: Dispatch<SetStateAction<T>> | undefined
) => {
  const [innerState, setInnerState] = useState(initialState)
  const isControlled = controlledValue !== undefined && controlledSetter !== undefined
  const state = isControlled ? controlledValue : innerState
  const setState = isControlled ? controlledSetter : setInnerState
  return [state, setState] as const
}
